+++
title = "飞控与通信：让算法结果进入控制闭环"
description = "飞控与智控通信板块：PX4、MAVLink、MAVROS2、μXRCE-DDS、uORB、Offboard、遥测链路与失效保护。"
date = '2026-12-13'
draft = false
categories = ["飞控通信"]
tags = ["飞控通信", "px4", "mavlink", "mavros2", "uxrce-dds"]
weight = 50
slug = "flight-control"
aliases = ["/topics/flight-control.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

飞控与通信板块理解 PX4、MAVLink、MAVROS2、μXRCE-DDS、Offboard 和无人机通信链路，把感知与智控结果变成安全、可观测、可降级的控制输入。

控制正确不仅取决于算法，还取决于状态估计、模式状态机、通信延迟、坐标系统一和失效保护。任何控制链路都必须先明确唯一控制源。

## 板块范围

| 范围 | 主要内容 | 输出标准 |
| --- | --- | --- |
| 飞控内部 | uORB、Commander、EKF2、控制分配 | 说明消息、模式、估计器状态和控制输出 |
| 飞控与智控通信 | MAVLink、MAVROS2、μXRCE-DDS、串口、UDP、DDS | 记录版本、端口、频率、延迟和消息语义 |
| 智控与 Offboard | Heartbeat、Setpoint、位置速度姿态控制 | 写清模式进入、持续控制和退出条件 |
| 通信链路 | 数传、WiFi、4G / 5G、图传 | 记录带宽、抖动、丢包、重连和切换策略 |
| 安全降级 | 超时、低电、定位退化、遥控接管 | 在 SITL 与真机前分别验证失效保护 |

## 学习系列

### 飞控内部

- uORB 消息总线与发布 / 订阅模型。
- Commander 模式管理和解锁条件。
- EKF2 状态估计、健康检查与定位退化。
- 控制分配、执行器输出和失效保护。

### 飞控与智控通信

- MAVLink 消息与 MAVROS2 桥接。
- PX4 uXRCE-DDS Client、Agent 与 `px4_msgs`。
- 串口、UDP、DDS 和链路带宽。
- 版本匹配、坐标系、时间戳和 QoS。

### 智控与 Offboard

- Heartbeat 与 setpoint 持续发布。
- 位置、速度、姿态和轨迹控制接口。
- 模式切换、解锁、起飞和任务状态机。
- 超时退出、遥控接管和安全降级。

### 无人机通信链路

- 数传电台、WiFi、4G / 5G 与图传。
- 带宽、抖动、丢包和排队延迟。
- 远程 NAT、重连、认证与链路切换。
- 遥测、感知和控制消息的优先级。

## 博客

- **[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})**：两条通信路径、坐标系、QoS、Offboard 状态机和联调问题。
- **PX4 参数、EKF2 与失效保护专题**：后续补充模式状态机、估计器健康、链路超时、返航和降级实验。

## 时间轴

- **2026-12-02**：[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})

## 学习路径

- **理解飞控状态机**：先掌握模式、解锁、EKF2 健康和控制源概念。
- **建立唯一控制路径**：明确地面站、遥控器和 ROS2 节点谁可以下发控制。
- **先订阅后控制**：在 SITL 只读取状态，确认 topic、频率、版本和坐标系。
- **分步进入 Offboard**：持续 setpoint、切模式、解锁、起飞和轨迹逐项验证。
- **测试失效保护**：主动断链、丢包和降低频率，确认退出、接管与恢复行为。
- **迁移真机**：先悬停、再低速轨迹，保留 PX4 日志、rosbag 和链路延迟记录。

## 参考

- **PX4 用户指南**：https://docs.px4.io/
- **MAVLink 文档**：https://mavlink.io/
- **MAVROS 文档**：https://docs.ros.org/en/rolling/p/mavros/
- **Micro XRCE-DDS Agent**：https://github.com/eProsima/Micro-XRCE-DDS-Agent
