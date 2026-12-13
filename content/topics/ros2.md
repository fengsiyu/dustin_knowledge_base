+++
title = "无人机中间件 ROS2：让感知、控制与时间连成系统"
description = "ROS2 学习板块：节点、Topic、Service、Action、colcon、launch、DDS、QoS、tf2 与无人机系统集成。"
date = '2026-12-13'
draft = false
categories = ["ros2"]
tags = ["ros2", "dds", "qos", "launch", "学习笔记"]
weight = 40
slug = "ros2"
aliases = ["/topics/ros2.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

ROS2 板块从节点通信、DDS QoS、工作空间和 launch 出发，逐步进入相机、点云、推理节点与 PX4 的机载集成。目标是建立一套可调试、可部署、可观测的无人机软件系统。

每个节点都要定义消息类型、发布频率、时间戳、QoS、资源预算，以及节点异常时由谁接管或降级。

## 板块范围

| 范围 | 主要内容 | 输出标准 |
| --- | --- | --- |
| 通信模型 | Node、Executor、Topic、Service、Action、Parameter | 说明消息类型、频率、回调和线程模型 |
| 工程构建 | colcon、workspace、package.xml、CMake、launch | 提供最小可复现构建与启动路径 |
| DDS 与 QoS | Reliability、Durability、History、Depth | 为传感器、状态和控制流分别定义契约 |
| 时间与坐标 | 时间戳、tf2、frame_id、NED / ENU | 写清坐标链、时间源和转换方向 |
| 机载集成 | 图像点云、推理、rosbag、PX4 与降级 | 记录带宽、CPU、内存和故障策略 |

## 学习系列

### 通信模型

- Node、Executor 与回调组。
- Topic、Service、Action 和参数服务。
- 消息接口、命名空间和包依赖。
- 多线程、队列与背压策略。

### 工程与构建

- colcon workspace 与 overlay 顺序。
- `package.xml`、CMake 和 Python 包结构。
- launch、parameter 文件和环境变量。
- 版本锁定、安装空间清理和可复现构建。

### QoS 与时间

- Reliability、Durability、History 和 Depth。
- 传感器高频流的 BEST_EFFORT 策略。
- tf2 坐标系树与 `frame_id` 管理。
- 采集时间、系统时间和消息时间戳。

### 机载系统集成

- 相机、点云、推理与跟踪节点。
- 图像和点云序列化、带宽与零拷贝。
- rosbag 记录、回放和故障复现。
- MAVROS2、μXRCE-DDS、Offboard 与降级。

## 博客

- **[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})**：通信路径、坐标系、时间戳、QoS 和 Offboard 安全约束。
- **ROS2 最小机载工程模板**：后续补充工作空间、launch、组合节点、图像传输与 rosbag 记录示例。

## 时间轴

- **2026-12-02**：[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})

## 学习路径

- **跑通通信基础**：写发布者和订阅者，理解 Topic、Service、Action 与回调模型。
- **建立工作空间**：掌握 colcon、包依赖、launch、参数和 Python / C++ 混合节点。
- **定义 QoS 契约**：为传感器、状态与控制流分别设置可靠性、深度和队列策略。
- **管理时间与坐标**：建立 tf2 链、统一时间源，并验证 NED / ENU 转换。
- **接入无人机系统**：连接相机、点云、推理节点与 PX4，记录 rosbag 并设计故障降级。

## 参考

- **ROS2 文档**：https://docs.ros.org/
- **PX4 ROS2 指南**：https://docs.px4.io/main/en/ros2/user_guide.html
- **Micro XRCE-DDS Agent**：https://github.com/eProsima/Micro-XRCE-DDS-Agent
