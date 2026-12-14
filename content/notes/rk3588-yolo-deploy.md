+++
title = "RK3588 + RKNN：YOLO 端侧部署完整链路"
description = "RK3588 上使用 RKNN 部署 YOLO 的完整链路：ONNX 转换、INT8 量化、多核推理、RGA 预处理、端到端性能优化与排障。"
date = '2026-12-11'
draft = false
categories = ["边缘部署"]
tags = ["边缘部署", "rk3588", "rknn", "yolo", "模型推理"]
weight = 40
slug = "rk3588-yolo-deploy"
aliases = ["/notes/rk3588-yolo-deploy.html"]
series = ["边缘部署"]
externalLink = ""
toc = true
math = true
+++

## 介绍

RK3588 的部署优势不只是 NPU 算力，而是 CPU、GPU、NPU、RGA 和 VPU 组成的异构流水线。YOLO 在 NPU 上跑得快，不代表系统端到端时延低；如果每帧都经历“软解 → CPU resize → 拷贝进 NPU → 后处理 → 再拷贝”，大量时间会消耗在模型之外。

本文以固定输入尺寸的 YOLO ONNX 为例，建立从 RKNN Toolkit2 转换、INT8 量化、板端 Runtime 到视频链路性能定位的完整路径。目标不是仅让单张图推理成功，而是得到可长时间运行、时延可观测、结果可与训练侧对齐的部署方案。

## 问题边界

### 适用场景

- RK3588 板端运行 YOLO 系列目标检测模型，输入来自相机、RTSP 或本地视频。
- 需要 INT8 量化、多核 NPU 调度、RGA 预处理和端到端 P50 / P95 时延统计。
- 模型输出继续进入跟踪、坐标投影、ROS2 发布或其他业务节点。
- 需要与 Jetson、Ascend 310P / 310B 做同模型跨平台性能比较。
- 需要定位“单图结果正确但视频检测错误”或“能跑但长时间掉帧”的工程问题。

### 运行环境

| 项目 | 本文约定 |
| --- | --- |
| 目标硬件 | RK3588 / RK3588S 板卡，具备三核 NPU 与 RGA、MPP 媒体单元 |
| 转换环境 | x86 Linux 主机，RKNN Toolkit2；Python 版本按工具链要求锁定 |
| 板端运行时 | `librknnrt` 与板卡 SDK 配套版本；转换工具与 runtime 必须成对匹配 |
| 输入 | ONNX 静态输入，例如 `1 × 3 × 640 × 640`，颜色顺序和归一化固定 |
| 输出 | YOLO 检测头张量、类别置信度、DFL / 框解码结果与 NMS 后框 |
| 数据 | 独立校准集与验证集，覆盖白天、夜间、逆光、模糊、小目标和遮挡 |
| 评价指标 | 量化前后 mAP / recall、端到端 P50 / P95、NPU 利用率、CPU、内存、温度 |
| 关键约束 | 训练、ONNX、量化、板端 RGA 使用同一预处理参数 |
| 主要失败模式 | 检测框偏移、置信度漂移、多核争用、断流、降频、后处理成为瓶颈 |

## 技术方案

完整链路分为媒体解码、图像预处理、NPU 推理、检测后处理、跟踪与发布六段。性能优化必须先获得分段耗时，再决定改动位置。

```mermaid
flowchart TD
  A["Camera / RTSP"] --> B["MPP decode"]
  B --> C["RGA crop / resize / letterbox / color convert"]
  C --> D["RKNN NPU inference"]
  D --> E["DFL decode + threshold + NMS"]
  E --> F["Tracker / 3D projection"]
  F --> G["ROS2 / MAVLink / gRPC publish"]
```

### 模型转换

先把训练模型导出为固定输入尺寸的 ONNX，并在 x86 侧用固定测试图保存参考输出。RKNN Toolkit2 负责图优化、量化与板端模型导出；转换完成后仍需在板端验证张量布局和后处理语义。

- 固定 batch 与输入尺寸，单路视频通常不需要动态 batch。
- 导出前完成必要简化，但保留输出语义，避免后处理依赖训练框架算子。
- 检查 Sigmoid、DFL、NMS 是否在模型内；不支持时把相应计算移到应用层。
- 同时保留 FP16 与 INT8 模型，用于区分量化掉点和部署链路错误。
- 记录 ONNX opset、RKNN Toolkit2 版本、runtime 版本和导出模型哈希。

### INT8 量化

量化把浮点激活映射到有限整数范围。设浮点输入为 $x$、量化 scale 为 $s$、zero point 为 $z$，则量化与反量化可写成：

$$
q=\mathrm{clamp}\!\left(\mathrm{round}\!\left(\frac{x}{s}\right)+z,q_{\min},q_{\max}\right),
\qquad
\hat{x}=s(q-z)
$$

| 符号 | 含义 | RKNN 检查项 |
| --- | --- | --- |
| $s$ | 量化 scale | 由校准统计得到，逐层或逐通道不同 |
| $z$ | zero point | 影响非对称量化映射 |
| $q$ | 量化整数 | 数据类型与目标 NPU 支持有关 |
| $\hat{x}$ | 反量化结果 | 与浮点输出逐层比较误差 |
| $q_{\min},q_{\max}$ | 整数范围 | 发生大量饱和时检查校准集与异常激活 |

量化误差通常来自校准集与真实分布不一致。校准图片应覆盖白天、逆光、夜间、运动模糊、小目标、遮挡和不同场景尺度；不要从训练集随机抽几百张相似帧，更不能混入测试集。

| 检查项 | 建议 | 失败表现 |
| --- | --- | --- |
| 校准集规模 | 100 至 300 张有效场景图，覆盖多个时段 | 置信度整体漂移 |
| 数据预处理 | 与板端 RGA 完全一致 | 框位置偏移、背景误检 |
| 校准集划分 | 独立于验证集和测试集 | 指标虚高，无法解释 |
| 小目标占比 | 保留真实小目标帧 | 远处目标漏检明显 |
| 量化方法 | 从 `normal` 起步，对比逐通道量化 | 某些通道误差集中放大 |

### 板端推理

Python 接口适合验证，持续运行优先使用 C++ 与 C API。多路视频要明确 NPU core 分配：单路高性能可以尝试多核协同，多路并发通常把任务分散到不同 core，避免核心争用。

后处理必须与导出模型严格对齐，包括输入坐标系、letterbox padding、输出张量布局、类别顺序、是否包含 objectness 和 DFL 解码方式。建议用同一张图分别在训练框架、x86 ONNX 和板端运行，再逐层比较张量统计。

## 关键配置

### 模型转换参数

| 参数 | 示例值 | 说明 |
| --- | --- | --- |
| `target_platform` | `rk3588` | 必须与板卡平台一致 |
| `mean_values` | `[[0, 0, 0]]` | 与训练归一化共同决定，不能重复减均值 |
| `std_values` | `[[255, 255, 255]]` | 若训练侧已除以 255，需要明确归一化边界 |
| `quantized_algorithm` | `normal` | 先建立基线，再按精度结果尝试其他算法 |
| `quantized_method` | `channel` | 逐通道量化通常更稳，但仍需完整回归 |
| `optimization_level` | `3` | 使用工具链优化，同时复核输出节点 |
| `do_quantization` | `true` | 生产模型通常启用 INT8，保留 FP16 作为对照 |

```python
from rknn.api import RKNN

rknn = RKNN(verbose=True)
rknn.config(
    target_platform="rk3588",
    mean_values=[[0, 0, 0]],
    std_values=[[255, 255, 255]],
    quantized_algorithm="normal",
    quantized_method="channel",
    optimization_level=3,
)
rknn.load_onnx(model="yolov8n_static.onnx")
rknn.build(do_quantization=True, dataset="calib.txt")
rknn.export_rknn("yolov8n_rk3588_int8.rknn")
rknn.release()
```

### 板端 Runtime 参数

| 参数 | 示例值 | 说明 |
| --- | --- | --- |
| `core_mask` | `RKNNLite.NPU_CORE_0_1_2` | 单路尝试多核；多路应拆分核心 |
| `data_format` | `nhwc` | 必须与输入内存布局一致 |
| `model_path` | `yolov8n_rk3588_int8.rknn` | 与 runtime 版本一起锁定 |
| `max_tracks` | `256` | 后处理与跟踪侧限制轨迹数 |
| `frame_queue` | `1` 至 `2` | 实时链路优先低排队延迟，不无限堆积 |
| `confidence` | `0.25` | 从训练侧固定阈值开始回归 |
| `nms_iou` | `0.45` | 类别内 NMS，按业务重叠目标调整 |

```python
from rknnlite.api import RKNNLite

rknn = RKNNLite()
rknn.load_rknn("yolov8n_rk3588_int8.rknn")
rknn.init_runtime(core_mask=RKNNLite.NPU_CORE_0_1_2)

outputs = rknn.inference(
    inputs=[img],
    data_format="nhwc",
)
```

## 实施步骤

- **步骤一：冻结模型契约**：记录 ONNX 输入输出、opset、模型哈希和训练侧参考输出。
- **步骤二：在 x86 验证 ONNX**：用固定图片比较 PyTorch 与 ONNX 的逐输出误差，先排除导出问题。
- **步骤三：准备独立校准集**：按场景、时段和难例分层抽取，不混用验证集和测试集。
- **步骤四：转换与量化**：同时导出 FP16、INT8 模型，分别记录转换日志和不支持算子。
- **步骤五：板端单图对齐**：固定同一张图，比较 RKNN 输出、后处理框和训练侧结果。
- **步骤六：接入真实视频链路**：启用 MPP 与 RGA，分段记录解码、预处理、推理、后处理和发布耗时。
- **步骤七：多核与并发评估**：对比单核、三核协同和多路拆分，观察 NPU、CPU、内存与温度。
- **步骤八：长稳测试**：运行 10 至 30 分钟以上，检查 P95、掉帧、内存泄漏、断流和降频。

## 验证与排障

| 现象 | 优先检查 | 处理方式 |
| --- | --- | --- |
| 模型加载失败 | Toolkit2、`librknnrt`、驱动版本 | 按 SDK 发布说明成套升级并重建模型 |
| 单图结果整体偏移 | letterbox、RGA 输出 stride、输入布局 | 对比预处理后图像和模型输入张量 |
| 类别置信度整体异常 | 归一化、颜色顺序、量化校准集 | 用 FP16 模型排除量化问题后逐项修正 |
| 多核比单核更慢 | 模型规模、内存带宽、任务调度 | 实测不同 core mask，不按峰值算力推断 |
| 视频端到端延迟高 | 软解、CPU resize、拷贝、队列堆积 | 启用 MPP / RGA，降低队列深度并分段计时 |
| 运行一段时间掉帧 | 温度、频率、内存泄漏、线程阻塞 | 记录降频曲线和资源峰值，加入限流与恢复策略 |
| 小目标量化后漏检 | 校准集小目标比例、检测头敏感层 | 增加难例校准，必要时保留敏感层高精度 |

### 分段性能记录

```text
timestamp_ms:
  capture:      0.0
  decode:       1.8
  rga_pre:      2.4
  npu_infer:   11.9
  postprocess:  3.7
  track:        1.1
  publish:      0.4
  total:       21.3   # P50；同时记录 P95 / max
```

吞吐与实时性必须分开测。批处理、队列长度和丢帧策略可以提高吞吐，却会增加实时链路排队延迟。飞控闭环更关心 P95 和最大延迟，而不是平均吞吐。

## 结论

RK3588 部署的优先级是：先固定训练、ONNX、量化和 RGA 的预处理契约，再建立 NPU 推理基线，最后优化媒体流水线与多核调度。仅记录 `rknn.inference()` 耗时无法解释真实系统瓶颈。

INT8 模型必须用独立校准集和完整测试集回归，同时保留 FP16 对照。上线前应把模型、runtime、驱动、标签、阈值和预处理参数一起版本化，并为断流、温度降频和设备重启准备恢复策略。

## 参考

- **RKNN Toolkit2 GitHub**：https://github.com/airockchip/rknn-toolkit2
- **RKNN Model Zoo**：https://github.com/airockchip/rknn_model_zoo
- **Rockchip Linux 文档**：https://opensource.rock-chips.com/
