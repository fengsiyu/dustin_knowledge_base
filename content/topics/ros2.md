+++
title = "无人机中间件 ROS2：让感知、控制与时间连成系统"
description = "ROS2 学习板块：节点、Topic、Service、Action、colcon、launch、DDS、QoS、tf2 与无人机系统集成。"
date = '2026-12-13'
draft = false
tags = ["嵌入式", "linux", "工具", "学习笔记"]
categories = ["ROS"]
weight = 40
slug = "ros2"
aliases = ["/topics/ros2.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

从节点通信到 DDS QoS，从 colcon 工作空间到传感器与飞控集成，建立一套可调试、可部署的机载 ROS2 工程能力。

## 内容分类

- **[博客](#博客)**：ROS2、MAVROS2 与 μXRCE-DDS 的联调实践。
- **[学习系列](#学习系列)**：通信模型、工程构建、QoS 与机载集成的学习路线。
- **[时间轴](#时间轴)**：按日期回看 ROS2 与机载系统联调记录。

## 学习系列

每个节点都在定义消息、频率、时间语义、QoS 和失效行为。

### 通信模型

- Node 与 Executor
- Topic / Service / Action
- Parameter 与 Callback
- 消息类型与接口定义

### 工程与构建

- colcon 与 workspace
- package.xml / CMakeLists
- launch / parameter 文件
- Python / C++ 节点

### QoS 与时间

- Reliability / Durability
- Depth / History / Deadline
- tf2 坐标系管理
- 时间同步与时间戳

### 机载系统集成

- 图像与点云传输
- rosbag 与可观测性
- PX4 / MAVROS2 / uXRCE
- Offboard 与安全降级

## 同一个 Topic，为什么另一个节点收不到？

| 数据 | 常见选择 | 风险 |
| --- | --- | --- |
| 相机 / 点云 / IMU | BEST_EFFORT，小 depth | 重传造成延迟或队列堆积 |
| 状态与事件 | RELIABLE，适度 depth | 链路抖动导致发布端阻塞 |
| 静态地图 / 配置 | TRANSIENT_LOCAL | 晚加入节点收不到历史状态 |
| 控制指令 | 由超时和失效保护共同决定 | 只追求可靠，而忽略链路已过期 |

## 博客

- **[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})**：通信路径、坐标系、时间戳、QoS 和 Offboard 安全约束。
- **ROS2 最小机载工程模板**：后续将补充工作空间、launch、组合节点、图像传输与 rosbag 记录的最小示例。

## 时间轴

- **2026-12-02**：[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})

## 学习路径

- **跑通通信基础**：写发布者和订阅者，理解 Topic、Service、Action 与回调模型。
- **搭一个可维护的工作空间**：掌握 colcon、包依赖、launch、参数和 Python / C++ 混合节点。
- **处理 QoS 与时间**：为传感器、状态和控制流分别定义通信契约，管理 tf2 与时间同步。
- **接入无人机系统**：连接相机、点云、推理节点与 PX4；记录 rosbag 并设计故障降级。

## 参考

- **ROS2 文档**：https://docs.ros.org/
- **PX4 ROS2 指南**：https://docs.px4.io/main/en/ros2/user_guide.html
- **Micro XRCE-DDS Agent**：https://github.com/eProsima/Micro-XRCE-DDS-Agent
