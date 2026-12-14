+++
title = "Jetson + TensorRT：YOLO 推理部署与性能调优"
description = "Jetson 上使用 TensorRT 部署 YOLO 的工程笔记：ONNX、Engine、FP16/INT8、DLA、DeepStream、功耗与热稳定。"
date = '2026-12-10'
draft = false
categories = ["边缘部署"]
tags = ["边缘部署", "jetson", "tensorrt", "yolo", "模型推理"]
weight = 30
slug = "jetson-tensorrt"
aliases = ["/notes/jetson-tensorrt.html"]
series = ["边缘部署"]
externalLink = ""
toc = true
math = true
+++

## 介绍

Jetson 的优势是完整的 CUDA、TensorRT 和视频编解码生态，代价是版本耦合更深、功耗与热约束更真实，而且 TensorRT Engine 通常不能跨 TensorRT 版本或 GPU 架构直接复制。

Jetson 部署可以分成三层：模型编译、媒体处理和业务运行。TensorRT 负责计算图优化与 GPU / DLA 执行，GStreamer 或 DeepStream 负责解码、缩放和零拷贝视频流水线，业务进程负责后处理、跟踪与 ROS2 发布。

## 问题边界

### 适用场景

- Jetson Xavier、Orin 等平台运行 YOLO 系列模型，输入来自相机、RTSP 或多路视频。
- 需要比较 FP32、FP16、INT8、GPU 与 DLA 的精度、时延和资源占用。
- 需要构建单流、多流和长时间运行的视频推理链路。
- 需要通过 DeepStream 或自研 C++ / Python 进程与 ROS2、MAVLink 或其他业务接口集成。
- 需要排查 Engine 版本、量化精度、视频软解和热降频问题。

### 运行环境

| 项目 | 本文约定 |
| --- | --- |
| 目标硬件 | NVIDIA Jetson Xavier 或 Orin 系列；具体 GPU、DLA 与功耗模式按机型确认 |
| 软件基线 | JetPack 对应 CUDA、cuDNN、TensorRT；Engine 必须使用目标 JetPack 版本构建 |
| 输入 | PyTorch 导出的固定 shape ONNX，例如 `1 × 3 × 640 × 640` |
| 输出 | TensorRT Engine、检测头输出、后处理框或 DeepStream 元数据 |
| 数据 | FP16 参考输出与独立 INT8 校准集，覆盖不同光照和目标尺度 |
| 评价指标 | 量化精度、端到端 P50 / P95、GPU / DLA 利用率、功耗、温度、掉帧率 |
| 关键约束 | Engine 与 GPU 架构、TensorRT 版本、插件 ABI 和 JetPack 版本绑定 |
| 主要失败模式 | Engine 加载失败、INT8 精度下降、DLA 回退、软解瓶颈、热降频和内存泄漏 |

## 技术方案

完整链路由视频解码、预处理、TensorRT 推理、后处理和业务发布组成。只在 `trtexec` 中测 Engine 延迟不足以判断实时性，必须把解码、内存搬运和 NMS 一并纳入。

```text
Camera / RTSP
      ↓
GStreamer / NVDEC decode
      ↓
nvvidconv / CUDA preprocess
      ↓
TensorRT Engine (GPU / DLA)
      ↓
decode + threshold + NMS
      ↓
tracker / ROS2 / MAVLink
```

### Engine 构建

先把 PyTorch 模型导出为固定输入 shape 的 ONNX，在与目标设备一致的 JetPack / TensorRT 环境构建 Engine。生产板可以加载预构建 Engine，但必须保证运行环境与构建环境匹配。

- TensorRT 版本随 JetPack 固定，升级 JetPack 后重新验证并重建 Engine。
- Engine 与 GPU 架构、TensorRT 版本和插件实现相关，不能默认从 x86 或另一代 Jetson 拷贝。
- 固定 shape 往往性能更好；动态 shape 需要设置 min / opt / max，并验证内存与重新规划成本。
- 自定义算子需要 TensorRT plugin，插件 ABI 必须与 TensorRT 版本匹配。

### FP16 与 INT8

FP16 通常是最先启用的路径，精度风险相对较小；INT8 需要代表性校准集和完整精度回归。YOLO 检测头与激活分布对量化较敏感，不能只看 Engine 是否构建成功。

对称 INT8 量化可为每个张量确定一个 scale，并把浮点值映射到 8 位范围：

$$
s=\frac{\max |x|}{127},
\qquad
q=\mathrm{clamp}\!\left(\mathrm{round}\!\left(\frac{x}{s}\right),-127,127\right),
\qquad
\hat{x}=sq
$$

| 符号 | 含义 | TensorRT 检查项 |
| --- | --- | --- |
| $s$ | 对称量化 scale | 校准集分布直接决定其是否合理 |
| $q$ | INT8 整数 | 确认算子使用的量化粒度 |
| $\hat{x}$ | 反量化结果 | 与 FP16 输出逐层对照 |
| $127$ | 对称正区间上限 | 异常激活会造成饱和或过大 scale |

```text
1. FP32 / FP16 输出作为参考
2. 准备独立校准集：白天、夜间、逆光、小目标、模糊
3. 构建 INT8 Engine 与 calibration cache
4. 比较逐输出张量统计量
5. 比较 mAP / Recall / 小目标召回 / 置信度分布
6. 再测端到端时延、功耗与温度
```

校准缓存能加快重复构建，但它依赖校准数据、模型和 TensorRT 版本。缓存失效时要重新生成，不要盲目复用旧文件。

### GPU、DLA 与视频链路

部分 Xavier 与 Orin 平台提供 DLA。把模型放到 DLA 可以释放 GPU 给其他任务，但并非所有算子都能在 DLA 执行，超出支持范围时会回退到 GPU。

- 分别测试 GPU、DLA、GPU + DLA 三种方案的时延与资源占用。
- DeepStream 可以用 `nvinfer` 加载 Engine，适合多路视频、解码和显示流水线。
- 自研进程要管理 CUDA 上下文、显存分配和异步 stream 生命周期。
- ROS2 场景应避免“检测结果转 CPU、复制、再序列化”的重复开销。

## 关键配置

### 版本与运行环境

| 项目 | 示例或要求 | 说明 |
| --- | --- | --- |
| `JetPack` | 5.x 或 6.x | 按目标机型支持范围选择，整套环境锁定 |
| `TensorRT` | 由 JetPack 提供 | 不使用与 JetPack 不匹配的独立 wheel |
| `CUDA / cuDNN` | 由 JetPack 提供 | 与 PyTorch、插件和 DeepStream 配套 |
| `power_mode` | `nvpmodel -q` 记录 | 时延和功耗测试必须写清当前模式 |
| `clock_mode` | `jetson_clocks --show` 记录 | 不允许在未知频率下比较性能 |
| `temperature` | `tegrastats` 持续记录 | 观察降频、风扇和热稳定 |

### Engine 构建参数

| 参数 | 示例值 | 说明 |
| --- | --- | --- |
| `onnx` | `yolov8n.onnx` | 固定 shape 的中间模型 |
| `saveEngine` | `yolov8n_fp16.engine` | 文件名中包含精度与目标平台 |
| `fp16` | `true` | 首先验证 FP16 路径 |
| `shapes` | `images:1x3x640x640` | 与训练和板端预处理一致 |
| `workspace` | `2048MiB` | 按平台显存和模型规模设定 |
| `useDLACore` | `0` | 仅在目标平台支持且模型可分段时启用 |
| `allowGPUFallback` | `true` | DLA 不支持层回退到 GPU，需监控收益 |

```bash
trtexec \
  --onnx=yolov8n.onnx \
  --saveEngine=yolov8n_fp16.engine \
  --fp16 \
  --shapes=images:1x3x640x640 \
  --memPoolSize=workspace:2048MiB
```

### DLA 构建参数

```bash
trtexec \
  --onnx=yolov8n.onnx \
  --saveEngine=yolov8n_dla.engine \
  --fp16 \
  --useDLACore=0 \
  --allowGPUFallback
```

## 实施步骤

- **步骤一：冻结 ONNX**：确认输入输出、opset、后处理位置和固定 shape，保存参考图片与参考张量。
- **步骤二：建立 FP16 基线**：用 `trtexec` 构建 Engine，先验证单图数值和检测框。
- **步骤三：建立视频基线**：接入真实 RTSP 或相机，记录解码、预处理、推理、后处理和发布耗时。
- **步骤四：验证 INT8**：准备独立校准集，构建 Engine，比较逐张量统计和完整测试集指标。
- **步骤五：评估 DLA**：只在支持平台启用，比较多方案时延、GPU 释放收益和算子回退。
- **步骤六：做多流与长稳测试**：运行 10 至 30 分钟以上，观察 P95、功耗、温度和掉帧。
- **步骤七：固化交付包**：Engine、ONNX、标签、阈值、插件、JetPack 版本和构建脚本一起归档。

## 验证与排障

| 现象 | 优先检查 | 处理方式 |
| --- | --- | --- |
| Engine 加载失败 | TensorRT 版本、GPU 架构、插件 ABI | 在目标 JetPack 环境重建 Engine |
| INT8 精度大幅下降 | 校准集分布、预处理、敏感层 | 退回 FP16 定位，再调整校准与量化范围 |
| DLA 比 GPU 更慢 | 算子回退、层切分、数据搬运 | 查看 profile，比较纯 GPU 与混合执行 |
| 视频端到端延迟高 | 软解、CPU resize、多次拷贝、队列堆积 | 启用 NVDEC / GStreamer 零拷贝并降低队列 |
| 运行一段时间掉帧 | 温度降频、功耗模式、风扇、内存泄漏 | 记录 `tegrastats`，固定功耗模式并做长稳 |
| Python 环境混乱 | JetPack wheel、CUDA、cuDNN、TensorRT | 使用官方兼容版本，避免混装 pip 包 |
| 多流吞吐高但延迟差 | batch、队列、线程与显存竞争 | 分开测吞吐和实时性，限制排队深度 |

性能测试必须记录 `nvpmodel`、时钟、温度、风扇策略和供电方式。缺少这些上下文时，同一模型在不同 Jetson 或不同运行状态下得到的数字没有可比性。

## 结论

Jetson 部署的核心是版本绑定和链路拆分。先把 ONNX、Engine、插件、JetPack 和视频解码环境固定，再讨论 FP16、INT8 与 DLA 的收益。Engine 构建成功不等于业务可用，必须完成单图、单流、多流和长稳四层验证。

量化与 DLA 优化都应建立在统一基线上：相同输入、相同预处理、相同后处理和相同测试集。最终交付应包含可重建的 Engine 和明确的环境锁，避免生产板现场升级后无法恢复。

## 参考

- **TensorRT 文档**：https://docs.nvidia.com/deeplearning/tensorrt/
- **DeepStream 文档**：https://docs.nvidia.com/metropolis/deepstream/dev-guide/
- **Jetson Linux 文档**：https://docs.nvidia.com/jetson/
