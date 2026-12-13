+++
title = "RK3588 + RKNN：YOLO 端侧部署完整链路"
description = "RK3588 上使用 RKNN 部署 YOLO 的完整链路：ONNX 转换、INT8 量化、多核推理、预处理与端到端性能优化。"
date = '2026-12-11'
draft = false
tags = ["嵌入式", "linux", "视觉", "优化"]
categories = ["linux"]
weight = 40
slug = "rk3588-yolo-deploy"
aliases = ["/notes/rk3588-yolo-deploy.html"]
series = ["边缘部署"]
externalLink = ""
toc = true
math = false
+++

## 介绍

从 ONNX 到 RKNN，从单张图推理到可持续运行的视频流水线。真正的目标不是“模型能跑”，而是把预处理、NPU、后处理、跟踪和发布放进同一条可观测的时延链路。

RK3588 的部署优势不只是 NPU 算力，而是 CPU、GPU、NPU、RGA、VPU 组成的异构流水线。YOLO 跑得快不等于系统延时低：如果每一帧都经历“解码 → CPU resize → 拷贝进 NPU → 后处理 → 再拷贝”，大量时间会消耗在模型之外。

> **先建立正确目标**
>
> 不要只记录 `rknn.inference()` 的耗时。至少拆成采集、解码、预处理、推理、后处理、跟踪、发布七段，再看端到端 P50 / P95 时延。

## 系统链路

一个实用的无人机视觉链路可以抽象为下面的结构。RK3588 侧优先使用硬件单元完成图像转换，再把 NPU 前后的 CPU 工作压缩到最低。

```text
Camera / RTSP
    ↓
MPP decode ──→ RGA resize / letterbox / color convert
                       ↓
                 RKNN NPU inference
                       ↓
          DFL decode + threshold + NMS
                       ↓
              Tracker / 3D projection
                       ↓
             ROS2 / MAVLink / gRPC publish
```

如果输入是 YUV，尽量让 RGA 直接完成裁剪、缩放和格式转换；如果输入是 NV12 且模型需要 RGB，确认 RGA 与模型输入格式之间不会发生额外的 CPU 转换。每一步“看起来很小”的 copy，在 30~60 FPS 下都会变成固定成本。

## 模型转换

推荐先把训练框架导出为固定输入尺寸的 ONNX，再交给 RKNN Toolkit2。版本要成对管理：转换工具、板端 `librknnrt` 与驱动版本需要按 Rockchip 发布说明匹配，不要只用“最新”作为选择依据。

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

- 固定 batch 与输入尺寸，优先避免动态 shape；无人机单路视频通常不需要动态 batch。
- 导出前完成算子融合与简化，但保留模型输出语义，避免后处理仍依赖训练框架。
- 若检测头包含自定义算子，提前查询 RKNN 支持列表，必要时把 Sigmoid、DFL 或 NMS 移到后处理。
- 同时保留 FP16 / INT8 两版模型，用于区分“量化掉点”和“部署链路错误”。

## INT8 量化

量化误差通常来自校准集与真实分布不一致。校准图片应覆盖白天、逆光、夜间、运动模糊、小目标、遮挡和不同场景尺度；不要从训练集中随手抽几百张相似帧，更不能混入测试集。

| 检查项 | 建议 | 失败表现 |
| --- | --- | --- |
| 校准集规模 | 100~300 张有效场景图，覆盖多个时段 | 置信度整体漂移 |
| 数据预处理 | 与板端 RGA 完全一致 | 框位置偏移、背景误检 |
| 校准集划分 | 独立于验证集和测试集 | 指标虚高，无法解释 |
| 小目标占比 | 至少保留一部分真实小目标帧 | 远处目标漏检明显 |

量化前后的评测不要只看 mAP。对无人机场景，建议额外记录召回率、误检率、小目标召回、连续帧 ID 稳定性，以及不同置信度阈值下的表现。

## 板端推理

Python 接口适合验证，持续运行优先考虑 C++ 与 C API。面向多路视频时，需要明确 NPU core 的分配策略：单路高性能可以尝试多核协同，多路并发则通常把任务分散到不同 core，避免核心争用。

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

后处理需要与导出模型严格对齐：输入坐标系、letterbox padding、输出张量布局、类别顺序、是否包含 objectness、DFL 解码方式都必须一致。建议用同一张图分别在训练框架和板端跑通，然后逐层比对张量统计量。

> **多核不是自动加速**
>
> 三核 NPU 的峰值算力并不等同于三倍帧率。问题规模、内存带宽、任务调度与前后处理都会限制扩展性。必须用目标模型和目标分辨率实测。

## 性能定位

先做单段耗时表，再做优化决策。常见瓶颈排序往往是：解码与 resize、NMS、内存拷贝、低效 Python 后处理，最后才是 NPU 本身。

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

- **吞吐与实时性分开测。**批处理、队列长度和丢帧策略会改变两者。
- **固定频率与温度。**记录 CPU / GPU / NPU 频率、温度和降频情况。
- **关注 P95。**平均 20 ms 但偶尔 80 ms 的系统，不适合作为飞控闭环输入。
- **把跟踪器算进链路。**检测帧率与跟踪输出频率可以解耦，但时间戳必须一致。

## 上线检查

- ONNX、RKNN、runtime 和驱动版本已固定并写入部署文档。
- 训练、验证、量化、测试数据严格分离。
- 板端预处理与量化校准预处理完全一致。
- 单图结果、视频结果、长稳结果三层验证均通过。
- 已记录端到端 P50 / P95，而非只有 NPU 推理时间。
- 异常帧、空帧、断流、设备重启与温度降频有明确策略。
- 模型文件、标签文件、阈值配置均可追溯版本。

## 参考

- **RKNN Toolkit2 GitHub**：https://github.com/airockchip/rknn-toolkit2
- **RKNN Model Zoo**：https://github.com/airockchip/rknn_model_zoo
- **Rockchip Linux 文档**：https://opensource.rock-chips.com/
