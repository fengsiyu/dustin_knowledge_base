+++
title = "ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选"
description = "ROS2 与 PX4 通信架构笔记：MAVROS2、MAVLink、uXRCE-DDS、micro-XRCE-DDS Agent、坐标系、QoS 与 Offboard 安全。"
date = "2026-12-02"
draft = false
navActive = "flight-control"
footerVariant = "article"
eyebrow = "ROBOTICS SYSTEM / ROS2 + PX4"
heroTitle = "ROS2 × PX4：<br>MAVROS2 与 uXRCE-DDS 怎么选"
lead = "感知程序在伴飞机上运行，飞控在另一颗 MCU 上运行，中间需要一条可靠、可观测、时间语义明确的通信链路。选择 MAVROS2 还是 μXRCE-DDS，取决于你需要的是通用 MAVLink 生态，还是更原生的 PX4 消息接口。"
read = "8 MIN READ"
heroTags = ["ROS2", "PX4", "uXRCE-DDS"]
crumbLabel = "飞控通信"
crumbURL = "topics/flight-control.html"
crumbCurrent = "ROS2 × PX4"
prevURL = "notes/pointcloud-3d.html"
prevKicker = "← PREVIOUS / 3D"
prevTitle = "点云三维目标识别"
nextURL = "notes/index.html"
nextKicker = "BACK / INDEX"
nextTitle = "返回知识库 →"
footerLead = "一句话总结："
footerNote = "通信方案只是入口，真正决定可靠性的，是坐标系、时间、QoS、控制源唯一性和失效保护。"
footerTags = ["ROS2", "PX4", "MAVROS2", "uXRCE-DDS"]
order = 11
archiveOrder = 11
archiveCategory = "飞控通信"
cardCategory = "飞控通信 · ROS2"
cardDescription = "从通信路径、坐标系和 QoS 入手，建立感知节点与飞控系统之间的可靠接口。"
cardRead = "8 MIN"
cardTags = ["PX4", "uXRCE-DDS"]
filterCategories = "ros2 flight"
cardAccent = "cool"
showToc = true
math = true
[[articleToc]]
id = "two-paths"
label = "两条通信路径"
[[articleToc]]
id = "choose"
label = "如何选择"
[[articleToc]]
id = "xrce"
label = "uXRCE-DDS 链路"
[[articleToc]]
id = "frames"
label = "坐标系与时间"
[[articleToc]]
id = "qos"
label = "QoS 与 Offboard"
[[articleToc]]
id = "pitfalls"
label = "常见问题"
[search]
order = 21
title = "ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选"
category = "飞控通信 · ROS2"
description = "梳理 PX4、ROS2、MAVLink、DDS 与伴飞机的连接方式，以及坐标系和 QoS 的常见问题。"
tags = "ROS2 PX4 MAVROS2 uXRCE-DDS"
date = "2026.12.02"
read = "8 MIN"
+++

PX4 原生使用 uORB 管理内部话题；ROS2 使用 DDS 作为中间件。MAVROS 与 μXRCE-DDS 都在解决“PX4 世界与 ROS2 世界如何交换数据”的问题，但走的是两套不同协议与语义层。

## 两条通信路径 {#two-paths}

```plain {label="ARCHITECTURE / 两种典型方案"}
方案 A：MAVROS2
PX4 ── MAVLink ── Companion / MAVROS2 ── ROS2 DDS ── Perception
主题：/mavros/state, /mavros/local_position/odom, ...

方案 B：μXRCE-DDS
PX4 uXRCE-DDS Client ── DDS ── micro-XRCE-DDS Agent ── ROS2
主题：/fmu/out/vehicle_odometry, /fmu/in/trajectory_setpoint, ...
消息：px4_msgs
```

| 维度 | MAVROS2 | μXRCE-DDS |
| --- | --- | --- |
| 协议 | MAVLink → ROS2 | uORB 消息 → DDS → ROS2 |
| 优势 | 生态成熟、地面站兼容、MAVLink 工具丰富 | 低开销、PX4 原生话题、链路更直接 |
| 消息 | MAVROS 定义的 ROS 消息 | `px4_msgs` 与 PX4 版本耦合更紧 |
| 适用 | Offboard、任务控制、需要 MAVLink 系统 | 高频状态订阅、感知与 PX4 紧耦合 |
{.data-table}

实际系统也可以同时保留两条路径：μXRCE-DDS 负责高频感知/状态，MAVLink 保留给地面站、遥控链路或调试工具。但两条链路不能对同一控制量同时下发，必须定义唯一控制源。

## 如何选择 {#choose}

如果你的主要需求是“用 ROS2 节点做 Offboard 控制和任务管理”，MAVROS2 的资料、示例和工具更完整。如果你希望直接使用 PX4 原生话题、降低协议转换开销，或需要更细粒度的飞控状态，μXRCE-DDS 更自然。

{{< callout label="关键约束" >}}
μXRCE-DDS 的 `px4_msgs` 与 PX4 固件版本需要匹配。升级 PX4 后重新编译消息包，不要直接复用旧工作空间。
{{< /callout >}}

## uXRCE-DDS 链路 {#xrce}

典型链路由 PX4 内部的 uXRCE-DDS Client、伴飞机上的 Agent 和 ROS2 应用组成。Agent 负责在串口或 UDP 上与 Client 建立会话，再把消息映射成 ROS2 DDS topic。

```bash {label="SHELL / BASIC CHECKS"}
# 伴飞机：启动 Agent（UDP 示例）
MicroXRCEAgent udp4 -p 8888

# PX4 侧需要配置 uXRCE-DDS 的串口 / 网络参数
# 具体参数名与默认值以所用 PX4 版本为准

# ROS2 侧
source /opt/ros/humble/setup.bash
source ~/px4_ros_ws/install/setup.bash
ros2 topic list | grep fmu
ros2 topic echo /fmu/out/vehicle_odometry px4_msgs/msg/VehicleOdometry
```

初始化顺序很重要：先确认 Agent 运行，再确认 PX4 Client 已连接，最后检查 ROS2 topic 是否出现。如果只 test Agent，很容易把问题误判为“消息定义错误”。

### MAVROS2 快速链路

```bash {label="SHELL / MAVROS2"}
source /opt/ros/humble/setup.bash
ros2 launch mavros px4.launch \
  fcu_url:=udp://:14540@127.0.0.1:14557

# 部分安装包提供 px4.launch.py，按实际 launch 文件名调整
ros2 topic echo /mavros/state
ros2 topic echo /mavros/local_position/odom
```

连接方式要区分 SITL、真实飞控串口和网络链路。仿真环境里的 UDP 端口与真机 TELEM 串口的波特率、设备名和权限完全不同。

## 坐标系与时间 {#frames}

PX4 常用 NED（北东地）与 FRD（前右下）机体坐标系；ROS / REP-103 常用 ENU（东北天）与 FLU（前左上）。MAVROS 提供了一些坐标转换，但不同 topic 的 frame_id 和语义仍需逐一确认。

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
{.data-table .math-symbols}

方位角同样不能只改符号，还要考虑参考零方向。若两侧零方向分别沿北轴与东轴，可按下面的关系核对：

$$
        \psi_{\mathrm{ENU}}=\frac{\pi}{2}-\psi_{\mathrm{NED}}
        $$

| 符号 | 含义 | 常见错误 |
| --- | --- | --- |
| $\psi_{\mathrm{NED}}$ | NED 下的 yaw | 顺时针为正 |
| $\psi_{\mathrm{ENU}}$ | ENU 下的 yaw | 逆时针为正 |
| $\pi/2$ | 北轴到东轴的基准差 | 忽略后会稳定偏转 90° |
{.data-table .math-symbols}

| 对象 | 典型约定 | 易错点 |
| --- | --- | --- |
| PX4 局部位姿 | NED | z 向下为正 |
| ROS 局部位姿 | ENU | z 向上为正 |
| 机体轴 | PX4 FRD / ROS FLU | y、z 方向同时变化 |
| 方位角 | NED yaw 顺时针 / ENU yaw 逆时针 | 角度符号与 wrap-around |
{.data-table}

时间戳也不能直接混用：PX4 常使用微秒级 boot time，ROS2 期待消息中明确的时钟语义。跨系统对齐要依赖时间同步机制或统一转换，而不是简单把两个数字相减。

## QoS 与 Offboard {#qos}

ROS2 的 QoS 不匹配是“topic 存在但收不到消息”的常见原因。高频传感器数据通常使用 BEST_EFFORT，关键控制指令是否可靠要结合丢失代价、实时性与飞控侧超时策略决定。

```python {label="PYTHON / QoS 示例"}
from rclpy.qos import (
    QoSProfile, ReliabilityPolicy, HistoryPolicy, DurabilityPolicy
)

sensor_qos = QoSProfile(
    depth=10,
    history=HistoryPolicy.KEEP_LAST,
    reliability=ReliabilityPolicy.BEST_EFFORT,
    durability=DurabilityPolicy.VOLATILE,
)
```

Offboard 控制必须满足飞控的状态机要求：持续发送 setpoint / heartbeat、在进入 Offboard 前建立控制流、定义链路丢失后的 fallback。不要在一条命令里同时完成“解锁、切模式、开始控制”，应分步验证。

- 控制频率与超时时间要大于链路抖动，但不要用过低频率掩盖问题。
- 起飞前检查 EKF、估计器状态、电池、GPS / 光流、遥控链路和失效保护。
- 先 SITL，再接真机；先悬停，再做轨迹；先低速，再扩展包线。
- 记录飞控日志、ROS2 bag 和关键话题时间戳，便于复盘。

## 常见问题 {#pitfalls}

1. <strong>topic 有名字但无数据：</strong>检查 QoS、消息类型、命名空间和 PX4 是否真实发布。
2. <strong>位姿方向反了：</strong>检查 NED / ENU、FRD / FLU 与 yaw 符号，而不是先改控制器参数。
3. <strong>能看状态但不能 Offboard：</strong>检查 heartbeat、setpoint 流、模式切换、解锁条件和失效保护。
4. <strong>消息字段对不上：</strong>检查 PX4 固件、`px4_msgs` 和 ROS2 发行版的版本组合。
5. <strong>仿真能跑真机不稳：</strong>检查串口带宽、网络抖动、时间同步、供电和 CPU 负载。
