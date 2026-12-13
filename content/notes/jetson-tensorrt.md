+++
title = "Jetson + TensorRT：YOLO 推理部署与性能调优"
description = "Jetson 上使用 TensorRT 部署 YOLO 的工程笔记：ONNX、Engine、FP16/INT8、DLA、DeepStream、功耗与热稳定。"
date = '2026-12-10'
draft = false
tags = ["嵌入式", "linux", "视觉", "优化"]
categories = ["linux"]
weight = 30
slug = "jetson-tensorrt"
aliases = ["/notes/jetson-tensorrt.html"]
series = ["边缘部署"]
externalLink = ""
toc = true
math = false
+++

## 介绍

Jetson 的优势是完整的 CUDA / TensorRT / 视频编解码生态，代价是版本耦合更深、功耗热约束更真实，而且 Engine 通常不能跨 TensorRT 版本和设备架构直接复制。

Jetson 部署可以先分成三层：模型编译、媒体处理和业务运行。TensorRT 负责计算图优化与 GPU / DLA 执行，GStreamer / DeepStream 负责解码、缩放和零拷贝视频流水线，业务进程负责后处理、跟踪与 ROS2 发布。

## 部署链路

```text
Camera / RTSP
    ↓
GStreamer / NVDEC decode
    ↓
nvvidconv / CUDA preprocess
    ↓
TensorRT Engine
    ↓
decode + threshold + NMS
    ↓
tracker / ROS2 / MAVLink
```

Jetson 上常见的误区是只测 TensorRT Engine 的宏观耗时。完整视频链路还包括解码、颜色转换、resize、H2D / D2H、后处理、NMS 和跨进程传输。先把这些阶段拆开，后续优化才有依据。

## ONNX → Engine

先把 PyTorch 模型导出为固定输入 shape 的 ONNX，再在与目标设备一致的 JetPack / TensorRT 环境中构建 Engine。不要在生产板上现场转换，除非你已经接受启动时间与内存开销。

```bash
trtexec \
  --onnx=yolov8n.onnx \
  --saveEngine=yolov8n_fp16.engine \
  --fp16 \
  --shapes=images:1x3x640x640 \
  --memPoolSize=workspace:2048MiB
```

- TensorRT 版本与 JetPack 绑定，升级 JetPack 后应重新验证并重建 Engine。
- Engine 与 GPU 架构、TensorRT 版本、插件实现相关，不能默认从 x86 或另一代 Jetson 直接拷贝。
- 固定 shape 往往性能更好；动态 shape 需要设置 min / opt / max，并验证内存和重新规划成本。
- 自定义算子需要 TensorRT plugin，插件 ABI 与 TensorRT 版本也必须匹配。

## FP16 与 INT8

FP16 通常是最先启用的路径，精度风险相对小；INT8 需要代表性校准集和完整的精度回归。YOLO 的检测头与激活分布对量化较敏感，不能只看 Engine 能否构建成功。

```text
1. FP32 / FP16 输出作为参考
2. 准备独立校准集：白天、夜间、逆光、小目标、模糊
3. 构建 INT8 Engine 与 calibration cache
4. 比较逐输出张量统计量
5. 比较 mAP / Recall / 小目标召回 / 置信度分布
6. 再测端到端时延与功耗
```

校准缓存能加快重复构建，但它依赖校准数据、模型和 TensorRT 版本。缓存失效时要重新生成，不要盲目复用旧文件。

## GPU / DLA 与视频链路

部分 Xavier 与 Orin 平台提供 DLA 加速器。把模型放到 DLA 可以释放 GPU 给其他任务，但并非所有算子都能在 DLA 执行，超出支持范围时会回退到 GPU。

```bash
trtexec \
  --onnx=yolov8n.onnx \
  --saveEngine=yolov8n_dla.engine \
  --fp16 \
  --useDLACore=0 \
  --allowGPUFallback
```

使用 DLA 前先确认模型层面的支持情况，并分别测试 GPU、DLA、GPU + DLA 三种方案的时延与资源占用。单纯把 layers 指到 DLA 不一定更快。

- DeepStream 可以用 `nvinfer` 配置加载 Engine，适合多路视频、解码和显示流水线。
- 自研 C++ / Python 进程要注意 CUDA 上下文、显存分配与异步 stream 的生命周期。
- ROS2 场景应避免“检测结果先转 CPU、再复制、再序列化”造成多余延迟。

## 性能与热稳定

Jetson 的算力与功耗模式强相关。测试必须记录当前 `nvpmodel` 模式、时钟、温度、风扇策略与供电方式，否则同一份数据没有可比性。

```bash
nvpmodel -q
tegrastats
jetson_clocks --show

# 建议记录：GPU / DLA 利用率、温度、功耗、内存、P50 / P95 时延
```

- 优先跑 10~30 分钟持续负载，观察降频、掉帧和温度曲线。
- 对比 batch=1 与 batch>1：后者可能提高吞吐，但会增加实时链路排队延迟。
- 用真实视频源测试解码，而不是只喂预处理好的张量。
- 确认已启用 GStreamer / OpenCV 的硬件解码能力，避免 CPU 软解成为瓶颈。

## 常见坑

| 现象 | 优先检查 |
| --- | --- |
| Engine 加载失败 | TensorRT 版本、GPU 架构、插件版本 |
| INT8 精度大幅下降 | 校准集分布、预处理一致性、量化层范围 |
| DLA 比 GPU 更慢 | 算子回退、数据搬运、层切分与并发策略 |
| 视频端到端延迟高 | 软解、CPU resize、多次内存拷贝、队列堆积 |
| 运行一段时间掉帧 | 温度降频、功耗模式、风扇、内存泄漏 |
| Python 环境混乱 | JetPack 对应 wheel、CUDA / cuDNN / TensorRT 版本 |

> **部署建议**
>
> 把 Jetson 部署拆成“Engine 基线、单流视频、多流并发、长稳测试”四个关卡。任何一个阶段都不通过，都不要继续叠加业务复杂度。

## 参考

- **TensorRT 文档**：https://docs.nvidia.com/deeplearning/tensorrt/
- **DeepStream 文档**：https://docs.nvidia.com/metropolis/deepstream/dev-guide/
- **Jetson Linux 文档**：https://docs.nvidia.com/jetson/
