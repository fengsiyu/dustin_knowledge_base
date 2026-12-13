+++
title = "YOLO 训练：从数据集到可部署模型"
description = "面向无人机视觉的 YOLO 训练流程：数据划分、标注策略、训练配置、指标分析和边缘部署约束。"
date = '2026-12-08'
draft = false
tags = ["视觉", "学习笔记", "Python", "优化"]
categories = ["感知"]
weight = 10
slug = "yolo-training"
aliases = ["/notes/yolo-training.html"]
series = ["目标检测"]
externalLink = ""
toc = true
math = false
+++

## 介绍

训练目标不是把验证集 mAP 推到最高，而是得到一个在真实无人机视角、真实光照和真实硬件预算下仍然稳定的模型。数据划分、评价口径与部署约束，应该从第一天就共同设计。

无人机图像有其鲜明特点：目标尺度变化大、俯视和小目标多、平台运动造成模糊、光照与背景复杂，而且同一段视频的连续帧高度相关。如果沿用通用的随机切分，很容易得到过于乐观的验证指标。

## 先定义可部署目标

在训练前先回答三个问题：目标硬件是什么？输入分辨率与帧率预算是多少？最不能接受的错误是什么？这些问题会直接决定模型尺度和评价指标。

| 场景 | 更重要的指标 | 可能的选择 |
| --- | --- | --- |
| 远距离小目标巡检 | 小目标召回、低误检 | 更高输入分辨率、切片推理或专用小目标策略 |
| 实时跟踪/避障 | 尾延迟、连续帧稳定性 | 更小模型、轻量后处理、检测与跟踪解耦 |
| 机载长航时 | 功耗、热稳定、内存 | INT8、低功耗 NPU、降低输入尺寸 |

## 数据与划分

优先按**采集架次 / 视频序列 / 场景**划分训练、验证和测试集，而不是随机拆帧。同一段视频相邻帧如果同时进入训练和验证，模型会“见过答案”，指标失去意义。

```yaml
path: /datasets/uav_detection
train: images/train
val: images/val
test: images/test

names:
  0: person
  1: vehicle
  2: drone
  3: boat
```

- 标注框要贴紧真实目标边界，小目标不要为了“好看”扩大边框。
- 保持类别定义稳定；合并或改名必须有版本迁移记录。
- 统计每类目标数量、尺寸分布、每场景占比和负样本比例。
- 训练集要包含难负样本，验证集要包含完整业务时段，测试集只用于最终评估。

> **数据泄漏比模型更重要**
>
> 如果同一目标在同一场景、几乎同一时刻的帧同时出现在训练和验证中，mAP 会异常偏高。先解决数据切分，再讨论结构改进。

## 训练配置

以下以 Ultralytics YOLO 的常见命令为例。模型大小、分辨率和增强策略需要联合选择，不应只追求最大模型。

```bash
yolo detect train \
  model=yolov8s.pt \
  data=uav_detection.yaml \
  imgsz=960 \
  epochs=150 \
  batch=16 \
  workers=8 \
  patience=30 \
  project=runs/uav \
  name=yolov8s_960_v1
```

### 增强策略

- **几何增强：**随机缩放、平移、透视与旋转要符合无人机视角，但不要制造现实中不存在的方向关系。
- **光度增强：**HSV、亮度与对比度变化覆盖逆光、阴影与夜间，但保留类别可辨识性。
- **Mosaic / MixUp：**有助于提升小目标和上下文鲁棒性，但要评估是否让目标尺度分布失真。
- **模糊与压缩：**运动模糊、低码率、雨雾和传感器噪声值得加入，尤其是实时视频输入。

训练日志至少保存配置文件、数据版本、随机种子、GPU 型号、软件环境与指标曲线。这样同一结果才能被复盘，而不是只知道“某次训练效果不错”。

## 评测与误差分析

总体 mAP 只能说明一部分问题。建议把测试结果按目标尺寸、时间段、场景和距离分层统计，同时配合可视化逐帧检查。

```text
overall:
  mAP50-95 / precision / recall / F1

by_size:
  tiny  : area < 16²
  small : 16² ≤ area < 32²
  medium: 32² ≤ area < 96²
  large : area ≥ 96²

by_condition:
  day / dusk / night / backlight / blur

by_sequence:
  per-flight recall and false-positive count
```

尤其要看**误检发生在哪里**：云层、树冠、道路纹理、建筑物边缘还是水面反光。一个稳定的负样本库，往往比盲目增加同类正样本更有价值。

## 导出前的约束

训练阶段就要考虑部署：静态输入尺寸、导出算子、后处理位置、阈值方式和标签顺序。否则离线指标很好，板上却无法等价复现。

```python
from ultralytics import YOLO

model = YOLO("runs/uav/yolov8s_960_v1/weights/best.pt")
model.export(
    format="onnx",
    imgsz=960,
    opset=12,
    simplify=True,
    dynamic=False,
)
```

- 确认 sigmoid、DFL、NMS 是否保留在 ONNX 中，目标硬件能否支持。
- 固定预处理方式并同步给部署侧：letterbox 参数、颜色顺序、归一化。
- 保存一张确定性测试图及参考输出，作为后续转换的输入回归基线。
- 导出不是终点，量化后还要重新进行完整精度评测。

## 训练检查清单

- 数据按序列 / 场景划分，训练、验证、测试无泄漏。
- 目标硬件、输入尺寸和时延预算明确。
- 类别定义、标注规则和版本可追溯。
- 训练日志、环境与权重完整保留。
- 已做尺寸、光照、场景与序列级误差分析。
- 导出格式与目标硬件工具链兼容。
- ONNX、量化模型、板端模型均有同一组回归样例。

## 参考

- **Ultralytics 文档**：https://docs.ultralytics.com/
- **Ultralytics GitHub**：https://github.com/ultralytics/ultralytics
- **COCO 数据集**：https://cocodataset.org/
