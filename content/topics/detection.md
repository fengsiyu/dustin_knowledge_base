+++
title = "目标检测：从模型到真实场景"
description = "目标检测知识板块：常用检测模型、YOLO 训练、算法实践、部署验证与新算法学习。"
date = '2026-12-13'
draft = false
tags = ["视觉", "学习笔记", "优化"]
categories = ["感知"]
weight = 10
slug = "detection"
aliases = ["/topics/detection.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

围绕检测模型、训练方法、算法实践与新算法学习，建立从论文理解到无人机场景落地的完整路径。

## 内容分类

- **[博客](#博客)**：YOLO 训练、点云三维检测与真实场景实践记录。
- **[学习系列](#学习系列)**：模型、训练、实践和前沿方法四条连续学习线。
- **[时间轴](#时间轴)**：按日期回看检测、训练与点云方向的实践记录。

## 学习系列

模型结构、数据质量、训练策略和部署约束共同决定最终效果。

### 常用检测模型

- YOLO 系列单阶段检测
- DETR / RT-DETR 端到端检测
- FCOS / CenterNet 等无锚框路线
- PointPillars / CenterPoint 三维检测

### 模型训练

- 数据划分与标注规范
- 增强、损失与正负样本分配
- 小目标与视角变化
- mAP / Recall / 分层误差分析

### 算法实践

- 解码、阈值与 NMS
- 模型导出与静态 shape
- 训练侧与板端结果对齐
- 真实视频与失败片段复盘

### 新算法学习

- 论文问题与假设拆解
- 复现实验与基线对照
- 精度、速度、显存权衡
- 在无人机场景中的适用边界

## 先理解路线差异，再选择结构

| 路线 | 代表方法 | 适合关注的问题 |
| --- | --- | --- |
| 实时单阶段 | YOLO 系列 | 速度、部署生态、后处理与工程可复现性 |
| 端到端集合预测 | DETR / RT-DETR | 无需 NMS、查询机制、收敛速度与边缘支持 |
| 无锚框检测 | FCOS / CenterNet | 正负样本定义、中心点热力图与回归策略 |
| 点云三维检测 | PointPillars / CenterPoint | 体素化、BEV、3D 框与坐标系 |

## 博客

- **[YOLO 训练：从数据集到可部署模型]({{< ref "notes/yolo-training.md" >}})**：从数据切分、训练配置开始，建立精度、速度和部署约束之间的共同评价标准。
- **[点云三维目标识别：从体素到 BEV]({{< ref "notes/pointcloud-3d.md" >}})**：理解点云表示、PointPillars、CenterPoint、3D 框和边缘部署之间的连接。

## 时间轴

- **2026-12-08**：[YOLO 训练：从数据集到可部署模型]({{< ref "notes/yolo-training.md" >}})
- **2026-12-04**：[点云三维目标识别：从体素到 BEV]({{< ref "notes/pointcloud-3d.md" >}})

## 学习路径

- **建立检测基础**：理解 IoU、precision / recall、anchor、正负样本、NMS 与 mAP。
- **完成一次完整训练**：从数据标注到训练、验证、错误分析和固定输入导出。
- **把模型送入真实链路**：在 Jetson / RK3588 / 昇腾上验证精度、时延与长稳。
- **持续学习新算法**：带着业务约束读论文，用统一基线和指标判断是否值得迁移。

## 参考

- **Ultralytics 文档**：https://docs.ultralytics.com/
- **MMDetection GitHub**：https://github.com/open-mmlab/mmdetection
- **OpenPCDet GitHub**：https://github.com/open-mmlab/OpenPCDet
