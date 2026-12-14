+++
title = "ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选"
description = "ROS2 与 PX4 通信架构笔记：MAVROS2、MAVLink、μXRCE-DDS、Agent、坐标系、QoS、Offboard 安全与排障。"
date = '2026-12-02'
draft = false
categories = ["飞控通信"]
tags = ["飞控通信", "ros2", "px4", "mavros2", "uxrce-dds"]
weight = 70
slug = "ros2-px4"
aliases = ["/notes/ros2-px4.html"]
series = ["飞控通信"]
externalLink = ""
toc = true
math = true
+++

## 介绍

感知程序在伴飞机上运行，飞控在独立 MCU 上运行，中间需要一条可靠、可观测、时间语义明确的通信链路。选择 MAVROS2 还是 μXRCE-DDS，取决于需要通用 MAVLink 生态，还是更原生的 PX4 消息接口。

PX4 原生使用 uORB 管理内部话题；ROS2 使用 DDS 作为中间件。MAVROS 与 μXRCE-DDS 都在解决“PX4 世界与 ROS2 世界如何交换数据”的问题，但走的是两套不同协议与语义层。

## 问题边界

### 适用场景

- ROS2 感知或任务节点需要读取 PX4 状态并发送 Offboard 控制。
- 需要在 MAVROS2、MAVLink 和 μXRCE-DDS 之间选择主通信路径。
- 伴飞机通过串口、UDP 或 DDS 与 SITL / 真机 PX4 连接。
- 需要排查 QoS 不匹配、NED / ENU 坐标转换、时间戳和消息版本问题。
- 需要设计唯一控制源、Heartbeat、Setpoint 超时和失效保护。

### 运行环境

| 项目 | 本文约定 |
| --- | --- |
| 目标硬件 | 伴飞机与 PX4 飞控；通过 TELEM 串口或网络链路连接 |
| 软件基线 | ROS2 Humble 或更高发行版、PX4 SITL / 真机固件、Micro XRCE-DDS Agent |
| MAVROS2 | `mavros` ROS2 包；launch 文件名按发行版确认，如 `px4.launch.py` |
| μXRCE-DDS | PX4 uXRCE-DDS Client、Micro XRCE-DDS Agent、`px4_msgs` |
| 输入 | PX4 状态、里程计、电池、估计器状态；ROS2 setpoint 或轨迹指令 |
| 输出 | `/mavros/*` 或 `/fmu/out/*`、`/fmu/in/*` topic 与控制模式状态 |
| 数据 | SITL 日志、ROS2 bag、PX4 飞控日志、topic 频率与延迟记录 |
| 评价指标 | topic 频率、丢包率、端到端延迟、坐标误差、Offboard 退出次数和失效保护结果 |
| 关键约束 | `px4_msgs` 与 PX4 固件匹配；坐标系、时间基准和唯一控制源必须固定 |
| 主要失败模式 | QoS 不匹配、消息字段不一致、坐标轴反了、Offboard 超时、串口带宽不足 |

## 技术方案

### 两条通信路径

```text
方案 A：MAVROS2
PX4 ── MAVLink ── 伴飞机 / MAVROS2 ── ROS2 DDS ── Perception
主题：/mavros/state, /mavros/local_position/odom, ...

方案 B：μXRCE-DDS
PX4 uXRCE-DDS Client ── DDS ── Micro XRCE-DDS Agent ── ROS2
主题：/fmu/out/vehicle_odometry, /fmu/in/trajectory_setpoint, ...
消息：px4_msgs
```

| 维度 | MAVROS2 | μXRCE-DDS |
| --- | --- | --- |
| 协议 | MAVLink → ROS2 | uORB 消息 → DDS → ROS2 |
| 优势 | 生态成熟、地面站兼容、MAVLink 工具丰富 | 低开销、PX4 原生话题、链路更直接 |
| 消息 | MAVROS 定义的 ROS 消息 | `px4_msgs`，与 PX4 版本耦合更紧 |
| 适用 | Offboard、任务控制、需要 MAVLink 系统 | 高频状态订阅、感知与 PX4 紧耦合 |
| 主要风险 | 桥接层语义转换、MAVLink 带宽 | 固件与消息包版本不匹配、DDS 配置复杂 |

实际系统也可以同时保留两条路径：μXRCE-DDS 负责高频感知和状态，MAVLink 保留给地面站、遥控链路或调试工具。但两条链路不能对同一控制量同时下发，必须定义唯一控制源。

### 如何选择

如果主要需求是“用 ROS2 节点做 Offboard 控制和任务管理”，MAVROS2 的资料、示例和地面站工具更完整。如果希望直接使用 PX4 原生话题、降低协议转换开销，或需要更细粒度飞控状态，μXRCE-DDS 更自然。

> **关键约束**
>
> μXRCE-DDS 的 `px4_msgs` 与 PX4 固件版本需要匹配。升级 PX4 后重新编译消息包，不要直接复用旧工作空间。

### 坐标与时间

PX4 常用 NED（North-East-Down，北东地）与 FRD（Forward-Right-Down，前右下）机体坐标系；ROS / REP-103 常用 ENU（East-North-Up，东北天）与 FLU（Forward-Left-Up，前左上）。MAVROS 提供了一些转换，但不同 topic 的 `frame_id` 和语义仍需逐一确认。

若只交换水平轴并翻转竖直轴，位置从 NED 到 ENU 的映射为：

$$
p_{\mathrm{ENU}}=
\begin{bmatrix}
0 & 1 & 0\\
1 & 0 & 0\\
0 & 0 & -1
\end{bmatrix}
p_{\mathrm{NED}}
$$

| 符号 | 含义 | 核对方式 |
| --- | --- | --- |
| $p_{\mathrm{NED}}$ | 北东地位置 | 确认 z 向下为正 |
| $p_{\mathrm{ENU}}$ | 东北天位置 | 确认 x 向东、y 向北、z 向上 |
| 旋转矩阵 | NED→ENU 的轴交换 | 左右手方向与 topic 约定必须一致 |

方位角同样不能只改符号，还要考虑参考零方向。若两侧零方向分别沿北轴与东轴，可按下面的关系核对：

$$
\psi_{\mathrm{ENU}}=\frac{\pi}{2}-\psi_{\mathrm{NED}}
$$

| 符号 | 含义 | 常见错误 |
| --- | --- | --- |
| $\psi_{\mathrm{NED}}$ | NED 下的 yaw | 顺时针为正 |
| $\psi_{\mathrm{ENU}}$ | ENU 下的 yaw | 逆时针为正 |
| $\pi/2$ | 北轴到东轴的基准差 | 忽略后会稳定偏转 90° |

| 对象 | 典型约定 | 易错点 |
| --- | --- | --- |
| PX4 局部位姿 | NED | z 向下为正 |
| ROS 局部位姿 | ENU | z 向上为正 |
| 机体轴 | PX4 FRD / ROS FLU | y、z 方向同时变化 |
| 方位角 | NED yaw 顺时针 / ENU yaw 逆时针 | 角度符号与 wrap-around |
| 时间戳 | PX4 常见微秒级 boot time | 不能直接与 ROS2 时间相减 |

时间戳不能直接混用。跨系统对齐需要明确时钟源、同步机制和消息时间语义，不能简单把两个数字相减。

## 关键配置

### 通信接口

| 项目 | MAVROS2 | μXRCE-DDS |
| --- | --- | --- |
| 传输 | UDP、串口、TCP | 串口或 UDP |
| 示例端口 | `udp://:14540@127.0.0.1:14557` | `udp4 -p 8888` |
| 关键包 | `mavros`、`mavros_msgs` | `px4_msgs`、Micro XRCE-DDS Agent |
| 状态查看 | `ros2 topic echo /mavros/state` | `ros2 topic list | grep fmu` |
| 版本重点 | MAVROS 与 ROS2 发行版 | `px4_msgs` 与 PX4 固件 |

### QoS 与 topic

| 数据对象 | 典型 QoS | 说明 |
| --- | --- | --- |
| 高频传感器或状态 | `BEST_EFFORT`、小 `depth` | 避免重传造成延迟和队列堆积 |
| 关键状态与事件 | `RELIABLE`、适度 `depth` | 兼顾可靠性和发布端阻塞风险 |
| 静态配置或地图 | `TRANSIENT_LOCAL` | 支持晚加入节点接收缓存 |
| Offboard setpoint | 由超时与实时性决定 | 控制流的有效性依赖持续发布与超时管理 |

```python
from rclpy.qos import (
    QoSProfile,
    ReliabilityPolicy,
    HistoryPolicy,
    DurabilityPolicy,
)

sensor_qos = QoSProfile(
    depth=10,
    history=HistoryPolicy.KEEP_LAST,
    reliability=ReliabilityPolicy.BEST_EFFORT,
    durability=DurabilityPolicy.VOLATILE,
)
```

### μXRCE-DDS 启动

```bash
MicroXRCEAgent udp4 -p 8888

source /opt/ros/humble/setup.bash
source ~/px4_ros_ws/install/setup.bash
ros2 topic list | grep fmu
ros2 topic echo /fmu/out/vehicle_odometry px4_msgs/msg/VehicleOdometry
```

PX4 侧需要配置 μXRCE-DDS 的串口或网络参数，具体参数名与默认值以所用 PX4 版本为准。初始化顺序是：先确认 Agent 运行，再确认 PX4 Client 已连接，最后检查 ROS2 topic 是否出现。

### MAVROS2 启动

```bash
source /opt/ros/humble/setup.bash
ros2 launch mavros px4.launch.py \
  fcu_url:=udp://:14540@127.0.0.1:14557

ros2 topic echo /mavros/state
ros2 topic echo /mavros/local_position/odom
```

连接方式要区分 SITL、真实飞控串口和网络链路。仿真环境的 UDP 端口与真机 TELEM 串口的设备名、波特率和权限完全不同。

## 实施步骤

- **步骤一：明确控制源**：确定 MAVROS2、μXRCE-DDS 或遥控器谁是唯一控制入口，避免同时下发冲突指令。
- **步骤二：锁定版本**：记录 ROS2、PX4、MAVROS2、`px4_msgs` 和 Agent 版本，建立兼容矩阵。
- **步骤三：在 SITL 建立链路**：先只订阅状态，确认 topic、频率、QoS 和消息字段。
- **步骤四：验证坐标系**：用静止、平移、偏航和爬升动作检查 NED / ENU、FRD / FLU 与 yaw 符号。
- **步骤五：验证时间戳**：记录消息时间与接收时间，确认 boot time、ROS 时间和同步策略。
- **步骤六：分步进入 Offboard**：先持续发送 setpoint，再切换模式，最后解锁与起飞，每步单独确认。
- **步骤七：测试链路降级**：主动断链、丢包、降低频率，检查超时、退出 Offboard 与失效保护。
- **步骤八：迁移真机**：先悬停，再做低速轨迹，记录 PX4 日志、ROS2 bag 和关键 topic 延迟。

## 验证与排障

| 现象 | 优先检查 | 处理方式 |
| --- | --- | --- |
| topic 有名字但无数据 | QoS、消息类型、命名空间、PX4 是否发布 | 对齐 QoS，使用 `ros2 topic info --verbose` 检查 |
| 位姿方向反了 | NED / ENU、FRD / FLU、yaw 符号 | 用单轴运动逐项验证，不先改控制器参数 |
| 能看状态但不能 Offboard | Heartbeat、setpoint 流、模式、解锁条件 | 分步检查控制流和飞控状态机 |
| 消息字段对不上 | PX4、`px4_msgs`、ROS2 发行版版本 | 重新编译匹配消息包，清理旧 install |
| 仿真能跑真机不稳 | 串口带宽、网络抖动、时间同步、供电 | 降低频率、改用可靠链路并记录延迟 |
| 链路中断后飞控不退出 | 失效保护、超时、遥控接管配置 | 在 SITL 和真机前分别验证 fallback |
| CPU 占用过高 | topic 频率、rosbag、序列化和日志 | 降低不必要频率，限制队列和日志级别 |

Offboard 控制必须满足飞控状态机要求：持续发送 setpoint 或 heartbeat，在进入模式前建立控制流，并定义链路丢失后的 fallback。不要用一条命令同时完成“解锁、切模式、开始控制”。

## 结论

MAVROS2 与 μXRCE-DDS 不是简单的“谁替代谁”。MAVROS2 适合需要通用 MAVLink 生态和成熟 Offboard 工具的系统；μXRCE-DDS 适合需要 PX4 原生消息和更低协议转换成本的系统。

无论选择哪条路径，都要先固定版本、坐标系、时间基准、QoS 和唯一控制源，再进入 SITL 与真机验证。能收到 topic 只是通信成功的第一步，能安全退出、接管和恢复才代表链路可用于真实飞行。

## 参考

- **PX4 ROS2 指南**：https://docs.px4.io/main/en/ros2/user_guide.html
- **Micro XRCE-DDS Agent**：https://github.com/eProsima/Micro-XRCE-DDS-Agent
- **MAVROS 文档**：https://docs.ros.org/en/rolling/p/mavros/
- **ROS2 文档**：https://docs.ros.org/
