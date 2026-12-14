+++
title = "学习系列"
description = "按七个技术板块组织 28 条连续学习线，覆盖检测、跟踪、边缘部署、ROS2、飞控通信、大模型与传感器。"
date = '2026-12-13'
draft = false
categories = ["其他"]
tags = ["学习笔记", "工具"]
weight = 1
slug = "series"
aliases = ["/series/index.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

学习系列把七个技术板块拆成 28 条连续学习线。每条路线都从问题和基础出发，经过训练、部署、传感器接入或系统联调，最后回到统一基线、工程评价和失败复盘。

博客用于记录具体问题、调参过程和上板经验；学习系列用于建立可重复执行的学习顺序。二者在同一个板块内互相补充。

## 正文主题

### 目标检测

从检测模型和评价基础进入训练、导出和部署约束，再建立持续吸收新方法的实验流程。

- 常用检测模型：YOLO、DETR / RT-DETR、无锚框路线与点云 3D 检测。
- 模型训练：数据划分、增强、损失、正负样本、小目标与误差分析。
- 算法实践：解码、阈值、NMS、静态导出与板端结果对齐。
- 新算法学习：论文假设拆解、基线复现、精度速度权衡与场景边界。

完整系列见[目标检测板块]({{< ref "topics/detection.md" >}})。

### 目标跟踪

让检测结果形成稳定轨迹，重点处理遮挡、交叉、漏检与无人机平台运动。

- 常用跟踪算法：SORT、DeepSORT、ByteTrack、BoT-SORT 与 OC-SORT。
- 跟踪模型与训练：ReID、端到端 MOT、难例挖掘与跨镜头泛化。
- 算法实践：状态预测、代价矩阵、匈牙利匹配、GMC 与轨迹管理。
- 新算法学习：在线 / 离线范式、Transformer 与检测-跟踪联合结构。

完整系列见[目标跟踪板块]({{< ref "topics/tracking.md" >}})。

### 边缘部署

围绕四套硬件契约学习模型转换、量化、运行时、媒体流水线与性能定位。

- Jetson + TensorRT：Engine、FP16 / INT8、DLA、DeepStream 与热稳定。
- RK3588 + RKNN：Toolkit2、INT8 校准、多核 NPU、RGA 与 MPP。
- Ascend 310P + CANN：ATC、OM、AIPP、DVPP 与 ACL Runtime。
- Ascend 310B + CANN：型号匹配、内存峰值、算子回退与低功耗长稳。

完整系列见[模型边缘端部署板块]({{< ref "topics/deployment.md" >}})。

### ROS2 中间件

从节点通信到 DDS QoS，再到相机、点云、推理节点与飞控集成。

- 通信模型：Node、Executor、Topic、Service、Action、参数与回调。
- 工程构建：colcon、workspace、package.xml、CMake 与 launch。
- QoS 与时间：Reliability、Durability、Depth、tf2 与时间同步。
- 机载集成：图像点云传输、rosbag、PX4 接口与故障降级。

完整系列见[ROS2 板块]({{< ref "topics/ros2.md" >}})。

### 飞控与通信

理解飞控内部、智控接口、Offboard 状态机与空中链路的安全边界。

- 飞控内部：uORB、Commander、EKF2、控制分配与失效保护。
- 飞控与智控通信：MAVLink、MAVROS2、μXRCE-DDS、串口、UDP 与 DDS。
- 智控与 Offboard：Heartbeat、Setpoint、位置速度姿态控制与接管降级。
- 无人机通信链路：数传、WiFi、4G / 5G、带宽、抖动与链路切换。

完整系列见[飞控与通信板块]({{< ref "topics/flight-control.md" >}})。

### 大模型

理解 Transformer、视觉语言模型、开放词汇感知与边缘推理的能力边界。

- 基础与架构：注意力、Tokenizer、ViT、CLIP、视觉投影与上下文长度。
- 训练与适配：SFT、LoRA、指令数据、JSON Schema、拒答与评测。
- 无人机视觉理解：开放词汇检索、场景描述、关键帧与多模型协同。
- 边缘推理与部署：量化、KV Cache、首 token、Jetson / RK3588 / Ascend 与降级。

完整系列见[大模型板块]({{< ref "topics/large-model.md" >}})。

### 传感器

从物理量、成像链路和多传感器几何出发，为检测、跟踪、三维感知和飞控集成建立可信输入。

- 成像与相机标定：针孔模型、焦距、视场、畸变、快门、内参与重投影误差。
- 多传感器几何：双目基线、视差、外参、NED / ENU、FRD / FLU 与时间同步。
- 吊舱与光电通道：可见光、红外、激光测距、NETD、光轴校准与云台稳定。
- 激光雷达与点云：扫描 / 面阵激光、点频、角分辨率、回波、运动补偿与 `PointCloud2`。

完整系列见[传感器板块]({{< ref "topics/sensors.md" >}})。

## 导航

- **七个板块**：[目标检测]({{< ref "topics/detection.md" >}})、[目标跟踪]({{< ref "topics/tracking.md" >}})、[边缘部署]({{< ref "topics/deployment.md" >}})、[ROS2]({{< ref "topics/ros2.md" >}})、[飞控与通信]({{< ref "topics/flight-control.md" >}})、[大模型]({{< ref "topics/large-model.md" >}})、[传感器]({{< ref "topics/sensors.md" >}})。
- **技术博客**：[进入博客索引](../notes/)。
- **全站时间轴**：[按日期查看全部文章](../archive/)。

## 参考

- **Hugo 文档**：https://gohugo.io/documentation/
- **PX4 用户指南**：https://docs.px4.io/
- **ROS2 文档**：https://docs.ros.org/
