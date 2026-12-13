+++
title = "目标跟踪：让检测结果拥有连续身份"
description = "目标跟踪知识板块：常用跟踪算法、关联模型与训练、算法实践、新跟踪算法学习和边缘部署。"
date = '2026-12-13'
draft = false
categories = ["目标跟踪"]
tags = ["目标跟踪", "bytetrack", "reid", "gmc", "学习笔记"]
weight = 20
slug = "tracking"
aliases = ["/topics/tracking.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

目标跟踪板块围绕“检测输入、运动预测、关联策略、轨迹管理与 ID 评价”建立工程路径。跟踪不能脱离检测质量独立评价，也不能把地面固定相机经验直接搬到无人机移动平台。

学习重点是让轨迹在遮挡、交叉、漏检、快速机动和画面边缘出入时保持合理连续，同时控制 CPU、内存和端到端延迟。

## 板块范围

| 范围 | 主要内容 | 输出标准 |
| --- | --- | --- |
| 常用跟踪算法 | SORT、DeepSORT、ByteTrack、BoT-SORT、OC-SORT | 说明状态、代价矩阵、关联顺序和生命周期 |
| 跟踪模型与训练 | ReID、端到端 MOT、难例挖掘、跨域泛化 | 固定检测基线、训练数据和 ID 指标 |
| 算法实践 | 卡尔曼预测、两阶段匹配、GMC、ID 管理 | 保留失败序列、调参记录和资源占用 |
| 新算法学习 | 在线 / 离线范式、Transformer、检测-跟踪联合 | 与 SORT / ByteTrack 统一基线和时延比较 |
| 无人机适配 | 平台运动、俯视尺度变化、小目标抖动 | 同序列对比 GMC、姿态辅助和纯 IoU 方案 |

## 学习系列

### 常用跟踪算法

- SORT 与卡尔曼滤波 + IoU 关联。
- DeepSORT 的外观特征与 ReID 关联。
- ByteTrack 的高分 / 低分两阶段匹配。
- BoT-SORT、OC-SORT 的运动、外观和观测中心改进。

### 跟踪模型与训练

- ReID 特征模型、样本构造和难例挖掘。
- 端到端 MOT 的检测与关联联合学习。
- 跨场景、跨镜头和跨平台的泛化评测。
- IDF1、HOTA、MOTA 与业务级 ID 稳定性指标。

### 算法实践

- 检测阈值、NMS 与跟踪阈值的联合调优。
- IoU、中心距、尺度差和外观代价的组合。
- GMC 与 IMU / 姿态辅助的移动平台补偿。
- 轨迹确认、丢失、恢复和最大轨迹数管理。

### 新跟踪算法学习

- 区分在线跟踪、离线关联和端到端时序模型。
- 检查新方法的检测依赖、训练数据和推理成本。
- 在无人机遮挡、交叉与快速机动片段上统一比较。
- 评估边缘算子支持、量化敏感度和部署复杂度。

## 博客

- **[检测 + 跟踪：ByteTrack 类算法部署要点]({{< ref "notes/mot-tracking.md" >}})**：两阶段关联、卡尔曼预测、GMC、ID 评价和边缘部署。
- **DeepSORT / BoT-SORT / ReID 专题**：后续补充外观模型训练、跨域评测和相机运动补偿实验记录。

## 时间轴

- **2026-12-06**：[检测 + 跟踪：ByteTrack 类算法部署要点]({{< ref "notes/mot-tracking.md" >}})

## 学习路径

- **固定检测基线**：先确认检测阈值、NMS、类别行为和输入时间戳稳定。
- **跑通 SORT**：掌握状态预测、代价矩阵、匈牙利匹配和轨迹生命周期。
- **升级到 ByteTrack**：比较高分 / 低分两阶段关联对遮挡和漏检的收益。
- **处理移动平台**：用同一条机动序列评估 GMC、IMU 辅助和纯图像运动模型。
- **建立 ID 评价闭环**：统计 IDF1、HOTA、单目标平均 ID 数和有效轨迹持续时长。

## 参考

- **ByteTrack GitHub**：https://github.com/ifzhang/ByteTrack
- **OC-SORT GitHub**：https://github.com/noahcao/OC_SORT
- **BoT-SORT GitHub**：https://github.com/NirAharon/BoT-SORT
