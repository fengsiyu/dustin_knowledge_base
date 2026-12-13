+++
title = "目标检测：从模型训练到真实场景"
description = "目标检测知识板块：常用检测模型、YOLO 与点云训练、算法实践、部署验证和新算法学习。"
date = '2026-12-13'
draft = false
categories = ["目标检测"]
tags = ["目标检测", "yolo", "点云", "模型训练", "学习笔记"]
weight = 10
slug = "detection"
aliases = ["/topics/detection.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

目标检测板块围绕“模型、数据、训练、评测、导出与部署约束”建立完整路径。重点不是追逐单一 mAP，而是让检测结果在无人机视角、真实光照、连续视频和目标硬件预算下保持稳定。

板块同时覆盖 2D 图像检测与点云 3D 检测。二者共享数据划分、正负样本、误差分析和部署回归方法，但点云文章还要额外说明传感器标定、体素化、BEV 表示和 3D 框定义。

## 板块范围

| 范围 | 主要内容 | 输出标准 |
| --- | --- | --- |
| 常用检测模型 | YOLO、DETR / RT-DETR、FCOS / CenterNet、PointPillars / CenterPoint | 说明结构假设、输入输出和适用边界 |
| 模型训练 | 数据划分、标注、增强、损失、正负样本和小目标策略 | 固定数据版本、训练配置与统一基线 |
| 算法实践 | 解码、阈值、NMS、静态导出和板端结果对齐 | 提供可复现样例、指标和失败片段 |
| 新算法学习 | 论文问题拆解、基线复现、精度速度权衡 | 与现有模型使用同一数据和评价口径 |
| 点云 3D 检测 | 点云范围、体素、BEV、3D 框、标定与融合 | 说明坐标系、时间同步和部署预算 |

## 学习系列

### 常用检测模型

- YOLO 系列单阶段实时检测。
- DETR / RT-DETR 端到端集合预测。
- FCOS、CenterNet 等无锚框检测路线。
- PointPillars、CenterPoint 等点云 3D 检测模型。

### 模型训练

- 按采集架次、视频序列和场景划分数据。
- 标注规范、类别版本、难负样本和小目标采样。
- 增强、损失、正负样本分配与训练稳定性。
- mAP、Recall、按尺寸和场景分层的误差分析。

### 算法实践

- 输出张量、DFL、阈值和 NMS 后处理。
- PyTorch 到 ONNX 的静态 shape 导出。
- 训练侧、ONNX 侧与板端逐张量对齐。
- 真实视频、断流、模糊和小目标失败片段复盘。

### 新算法学习

- 先拆解论文解决的问题、假设和新增计算。
- 在统一数据集、输入分辨率与硬件上复现基线。
- 比较精度、P50 / P95 时延、内存和量化难度。
- 明确方法在无人机场景中的适用边界，而不是只比较论文表格。

## 博客

- **[YOLO 训练：从数据集到可部署模型]({{< ref "notes/yolo-training.md" >}})**：数据划分、训练配置、误差分析、ONNX 导出和部署契约。
- **[点云三维目标识别：从体素到 BEV]({{< ref "notes/pointcloud-3d.md" >}})**：PointPillars、CenterPoint、3D 框、坐标变换和边缘部署。

## 时间轴

- **2026-12-08**：[YOLO 训练：从数据集到可部署模型]({{< ref "notes/yolo-training.md" >}})
- **2026-12-04**：[点云三维目标识别：从体素到 BEV]({{< ref "notes/pointcloud-3d.md" >}})

## 学习路径

- **建立评价基础**：理解 IoU、precision、recall、anchor、正负样本、NMS 和 mAP。
- **完成一次可复现训练**：从数据划分和标注开始，保存配置、权重、环境与测试集结果。
- **做一次部署回归**：用固定样例比较 PyTorch、ONNX、量化模型和板端输出。
- **建立分层评测**：按距离、尺寸、光照、场景和视频序列分析漏检与误检。
- **持续吸收新方法**：先在统一基线上复现，再判断是否值得引入新结构或后处理。

## 参考

- **Ultralytics 文档**：https://docs.ultralytics.com/
- **MMDetection GitHub**：https://github.com/open-mmlab/mmdetection
- **OpenPCDet GitHub**：https://github.com/open-mmlab/OpenPCDet
