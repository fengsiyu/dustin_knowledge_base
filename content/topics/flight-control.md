+++
title = "飞控与通信：让算法结果进入控制闭环"
description = "飞控与智控通信板块：PX4、MAVLink、MAVROS2、μXRCE-DDS、uORB、Offboard、遥测链路与失效保护。"
date = '2026-12-13'
draft = false
tags = ["嵌入式", "工具", "学习笔记"]
categories = ["其他"]
weight = 50
slug = "flight-control"
aliases = ["/topics/flight-control.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

理解 PX4、MAVLink、MAVROS2、μXRCE-DDS、Offboard 与无人机通信链路，把感知和智控结果变成安全、可观测的控制输入。

## 内容分类

- **[博客](#博客)**：MAVROS2、μXRCE-DDS 与 Offboard 联调记录。
- **[学习系列](#学习系列)**：飞控内部、通信、智控与链路四条学习线。
- **[时间轴](#时间轴)**：按日期回看飞控接口、通信链路与 Offboard 实践。

## 学习系列

“控制正确”不仅取决于算法，还取决于状态估计、模式状态机、通信延迟和失效保护。

### 飞控内部

- uORB 消息总线
- Commander 与模式管理
- EKF2 状态估计
- 控制分配与失效保护

### 飞控与智控通信

- MAVLink / MAVROS2
- μXRCE-DDS / px4_msgs
- 串口 / UDP / DDS
- 消息版本与 QoS

### 智控与 Offboard

- Heartbeat 与 Setpoint
- 位置 / 速度 / 姿态控制
- 轨迹与任务状态机
- 超时、接管与降级

### 无人机通信链路

- 数传电台 / WiFi
- 4G / 5G 与公网链路
- 带宽、抖动与丢包
- 遥测、图传与链路切换

## 先明确谁是控制源，再选协议

| 路径 | 适合场景 | 重点检查 |
| --- | --- | --- |
| MAVLink / MAVROS2 | Offboard、任务管理、地面站生态 | 消息语义、坐标系、控制源与模式状态机 |
| μXRCE-DDS | PX4 原生状态订阅、ROS2 紧耦合 | Agent 连接、px4_msgs 版本、QoS 与时间戳 |
| 串口遥测 | 飞控与伴飞机近距离直连 | 波特率、带宽、线缆与权限 |
| 网络链路 | 远程图传、云边协同、多机任务 | NAT、抖动、重连、认证与链路失效保护 |

## 博客

- **[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})**：两条通信路径、坐标系、QoS、Offboard 状态机与常见联调问题。
- **PX4 参数、EKF2 与失效保护专题**：后续将补充模式状态机、EKF 健康检查、链路超时、返航与安全降级的实验记录。

## 时间轴

- **2026-12-02**：[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})

## 系列检查

- 控制源唯一，地面站、ROS2 节点和遥控器不会同时下发冲突指令。
- Offboard 进入前已满足 heartbeat、setpoint 与模式条件。
- 链路超时、估计器异常、低电量和定位退化都有明确失效保护。
- 坐标系、时间戳、单位与消息版本已经逐项核对。
- 先 SITL，再实机；先悬停，再轨迹；先低速，再扩展包线。
- 每次飞行保留 PX4 日志、ROS2 bag 和关键链路指标。

## 参考

- **PX4 用户指南**：https://docs.px4.io/
- **MAVLink 文档**：https://mavlink.io/
- **MAVROS 文档**：https://docs.ros.org/en/rolling/p/mavros/
- **Micro XRCE-DDS Agent**：https://github.com/eProsima/Micro-XRCE-DDS-Agent
