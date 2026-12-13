+++
title = "学习系列"
description = "按五个技术板块组织 20 条连续学习线，覆盖检测、跟踪、边缘部署、ROS2 与飞控通信。"
date = '2026-12-13'
draft = false
tags = ["视觉", "学习笔记", "嵌入式", "工具"]
categories = ["其他"]
weight = 1
slug = "series"
aliases = ["/series/index.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

学习系列把五个技术板块拆成 20 条连续学习线。每条路线都从问题和基础出发，经过训练、部署或系统联调，最后回到统一基线与工程评价。

博客用于记录具体问题、调参过程和失败复盘；学习系列用于建立可重复执行的学习顺序。两者在同一个板块内互相补充。

## 目标检测

从检测模型与评价基础进入训练和部署，再建立持续吸收新方法的实验流程。

- **常用检测模型**：YOLO、DETR / RT-DETR、无锚框路线与点云 3D 检测。
- **模型训练**：数据划分、增强、损失、正负样本、小目标与误差分析。
- **算法实践**：解码、阈值、NMS、静态导出与训练侧 / 板端结果对齐。
- **新算法学习**：论文假设拆解、基线复现、精度速度权衡与场景边界。

完整系列见[目标检测学习系列]({{< ref "topics/detection.md" >}})。

## 目标跟踪

让检测结果形成稳定轨迹，重点处理遮挡、交叉、漏检与无人机平台运动。

- **常用跟踪算法**：SORT、DeepSORT、ByteTrack、BoT-SORT 与 OC-SORT。
- **跟踪模型与训练**：ReID、端到端 MOT、难例挖掘与跨镜头泛化。
- **算法实践**：状态预测、代价矩阵、匈牙利匹配、GMC 与轨迹管理。
- **新跟踪算法学习**：在线 / 离线范式、Transformer 与检测-跟踪联合结构。

完整系列见[目标跟踪学习系列]({{< ref "topics/tracking.md" >}})。

## 边缘部署

围绕四套硬件契约学习模型转换、量化、运行时、媒体流水线与性能定位。

- **Jetson + TensorRT**：Engine、FP16 / INT8、DLA、DeepStream 与热稳定。
- **RK3588 + RKNN**：RKNN Toolkit2、INT8 校准、多核 NPU 与 RGA。
- **Ascend 310P + CANN**：ATC、OM、AIPP、DVPP 与 ACL Runtime。
- **Ascend 310B + CANN**：型号匹配、内存峰值、算子回退与低功耗长稳。

完整系列见[模型边缘端部署学习系列]({{< ref "topics/deployment.md" >}})。

## ROS2 中间件

从节点通信到 DDS QoS，再到相机、点云、推理节点与飞控集成。

- **通信模型**：Node、Executor、Topic、Service、Action、参数与回调。
- **工程与构建**：colcon、workspace、package.xml、CMake 与 launch。
- **QoS 与时间**：Reliability、Durability、Depth、tf2 与时间同步。
- **机载系统集成**：图像点云传输、rosbag、PX4 接口与故障降级。

完整系列见[ROS2 学习系列]({{< ref "topics/ros2.md" >}})。

## 飞控与通信

理解飞控内部、智控接口、Offboard 状态机与空中链路的安全边界。

- **飞控内部**：uORB、Commander、EKF2、控制分配与失效保护。
- **飞控与智控通信**：MAVLink、MAVROS2、μXRCE-DDS、串口、UDP 与 DDS。
- **智控与 Offboard**：Heartbeat、Setpoint、位置速度姿态控制与接管降级。
- **无人机通信链路**：数传、WiFi、4G / 5G、带宽、抖动与链路切换。

完整系列见[飞控与通信学习系列]({{< ref "topics/flight-control.md" >}})。

## 参考

- **Hugo 文档**：https://gohugo.io/documentation/
- **PX4 用户指南**：https://docs.px4.io/
- **ROS2 文档**：https://docs.ros.org/
