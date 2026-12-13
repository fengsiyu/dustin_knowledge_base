+++
title = "目标跟踪：让检测结果拥有连续身份"
description = "目标跟踪知识板块：常用跟踪算法、跟踪模型与训练、算法实践、新跟踪算法学习和边缘部署。"
date = '2026-12-13'
draft = false
tags = ["视觉", "学习笔记", "优化"]
categories = ["感知"]
weight = 20
slug = "tracking"
aliases = ["/topics/tracking.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

围绕常用跟踪算法、关联模型与训练、工程实践和新算法学习，解决遮挡、机动、漏检与平台运动下的 ID 稳定性问题。

## 内容分类

- **[博客](#博客)**：ByteTrack 部署、ID 稳定性与调参实践。
- **[学习系列](#学习系列)**：跟踪算法、关联模型、工程实践与前沿路线。
- **[时间轴](#时间轴)**：按日期回看跟踪部署与 ID 稳定性实践。

## 学习系列

检测器提供当前状态，关联器和运动模型负责把状态连成轨迹。

### 常用跟踪算法

- SORT / Kalman + IoU
- DeepSORT 外观特征关联
- ByteTrack 两阶段匹配
- BoT-SORT / OC-SORT

### 跟踪模型与训练

- ReID 特征模型
- 端到端 MOT 结构
- 样本构造与难例挖掘
- ID 指标与跨镜头泛化

### 算法实践

- 检测框质量与阈值
- IoU / 距离 / 外观代价
- 相机运动补偿 GMC
- 边缘端时延与轨迹管理

### 新跟踪算法学习

- 在线与离线范式
- Transformer 跟踪器
- 端到端检测-跟踪联合
- 新方法的部署可行性

## 从“运动 + IoU”到“外观 + 端到端”

| 方法 | 核心信息 | 工程关注点 |
| --- | --- | --- |
| SORT | Kalman 预测 + IoU 关联 | 简单快速，但遮挡和漏检时容易断轨 |
| DeepSORT | SORT + ReID 外观特征 | 外观模型成本、样本域差异与 ID 切换 |
| ByteTrack | 高分 / 低分检测两阶段关联 | 低分框阈值、误检传播与丢失池管理 |
| BoT-SORT | 外观、运动与相机运动补偿 | 移动平台、ReID 开销与多特征融合 |
| 端到端 MOT | 检测与关联联合学习 | 边缘算子支持、训练数据与在线部署复杂度 |

## 博客

- **[检测 + 跟踪：ByteTrack 类算法部署要点]({{< ref "notes/mot-tracking.md" >}})**：两阶段关联、卡尔曼预测、GMC 与无人机视角下的 ID 稳定性调参。
- **DeepSORT / BoT-SORT / ReID 训练专题**：后续将补充外观模型训练、跨域评测、相机运动补偿和端到端跟踪器实验。

## 时间轴

- **2026-12-06**：[检测 + 跟踪：ByteTrack 类算法部署要点]({{< ref "notes/mot-tracking.md" >}})

## 学习路径

- **固定检测基线**：先确认检测阈值、NMS 和类别行为稳定，否则跟踪调参无法解释。
- **理解 SORT / ByteTrack**：掌握状态预测、代价矩阵、匈牙利匹配和轨迹生命周期。
- **引入外观或运动补偿**：针对遮挡、交叉和无人机平台运动，评估 ReID 与 GMC 的收益。
- **建立 ID 评价闭环**：用 IDF1、HOTA、单目标平均 ID 数和失败片段复盘验证改进。

## 参考

- **ByteTrack GitHub**：https://github.com/ifzhang/ByteTrack
- **OC-SORT GitHub**：https://github.com/noahcao/OC_SORT
- **BoT-SORT GitHub**：https://github.com/NirAharon/BoT-SORT
