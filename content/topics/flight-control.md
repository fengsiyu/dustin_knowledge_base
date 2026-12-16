+++
title = "飞控与通信"
description = "飞控与智控通信板块：PX4、MAVLink、MAVROS2、μXRCE-DDS、uORB、Offboard、遥测链路与失效保护。"
date = "2026-12-14"
draft = false
navActive = "flight-control"
footerVariant = "boards"
[search]
order = 8
title = "飞控与通信 / Flight Control & Link"
category = "知识板块"
description = "PX4、MAVLink、MAVROS2、μXRCE-DDS、智控与无人机链路。"
tags = "PX4 MAVLink MAVROS2 μXRCE-DDS 飞控 通信 Offboard"
date = "2026.12.11"
read = "BOARD 05"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 05 / FLIGHT CONTROL &amp; LINK</p><h1>飞控与通信：<br/>让算法结果进入控制闭环。</h1><p>理解 PX4、MAVLink、MAVROS2、μXRCE-DDS、Offboard 与无人机通信链路，把感知和智控结果变成安全、可观测的控制输入。</p></div>
<div class="page-counter"><strong>05</strong>BOARD / 06<br/>1 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="飞控与通信代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="飞控与通信代表图：地面站、无人机、MAVROS2 与 PX4 控制链路" class="board-image board-image-dark" height="440" src="../assets/images/boards/flight-control-dark.svg" width="1200"/>
<img alt="飞控与通信代表图：地面站、无人机、MAVROS2 与 PX4 控制链路" class="board-image board-image-light" height="440" src="../assets/images/boards/flight-control-light.svg" width="1200"/>
<figcaption><span>飞控与通信 · 地面站、无人机与 PX4 控制链路</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory">
<div class="shell">
<nav aria-label="飞控与通信内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>MAVROS2、μXRCE-DDS 与 Offboard 联调记录。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>飞控内部、通信、智控与链路四条学习线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看飞控接口、通信链路与 Offboard 实践。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
</nav>
</div>
</section>

<section class="section" id="series">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>从飞控内部到空中链路。</h2><p>“控制正确”不仅取决于算法，还取决于状态估计、模式状态机、通信延迟和失效保护。</p></div></header>
<div class="stack-grid">
<div class="stack-card"><span>01 / PX4</span><h3>飞控内部</h3><ul><li>uORB 消息总线</li><li>Commander 与模式管理</li><li>EKF2 状态估计</li><li>控制分配与失效保护</li></ul></div>
<div class="stack-card"><span>02 / PROTOCOL</span><h3>飞控与智控通信</h3><ul><li>MAVLink / MAVROS2</li><li>μXRCE-DDS / px4_msgs</li><li>串口 / UDP / DDS</li><li>消息版本与 QoS</li></ul></div>
<div class="stack-card"><span>03 / AUTONOMY</span><h3>智控与 Offboard</h3><ul><li>Heartbeat 与 Setpoint</li><li>位置 / 速度 / 姿态控制</li><li>轨迹与任务状态机</li><li>超时、接管与降级</li></ul></div>
<div class="stack-card"><span>04 / RADIO</span><h3>无人机通信链路</h3><ul><li>数传电台 / WiFi</li><li>4G / 5G 与公网链路</li><li>带宽、抖动与丢包</li><li>遥测、图传与链路切换</li></ul></div>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">PROTOCOLS / 通信选择</p><h2>先明确谁是控制源，再选协议。</h2></div></header>
<table class="data-table">
<thead><tr><th>路径</th><th>适合场景</th><th>重点检查</th></tr></thead>
<tbody>
<tr><td>MAVLink / MAVROS2</td><td>Offboard、任务管理、地面站生态</td><td>消息语义、坐标系、控制源与模式状态机</td></tr>
<tr><td>μXRCE-DDS</td><td>PX4 原生状态订阅、ROS2 紧耦合</td><td>Agent 连接、px4_msgs 版本、QoS 与时间戳</td></tr>
<tr><td>串口遥测</td><td>飞控与伴飞机近距离直连</td><td>波特率、带宽、线缆与权限</td></tr>
<tr><td>网络链路</td><td>远程图传、云边协同、多机任务</td><td>NAT、抖动、重连、认证与链路失效保护</td></tr>
</tbody>
</table>
</div>
</section>

<section class="section" id="blog">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 博客</p><h2>飞控通信下的实践记录。</h2></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">飞控通信 · ROS2</span><span>8 MIN</span></div><h3><a href="../notes/ros2-px4.html">ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选</a></h3><p>两条通信路径、坐标系、QoS、Offboard 状态机与常见联调问题。</p><footer><span class="tag">PX4</span><span class="tag">MAVLINK</span><span class="tag">uXRCE-DDS</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">持续补充</span><span>ROADMAP</span></div><h3>PX4 参数、EKF2 与失效保护专题</h3><p>后续将补充模式状态机、EKF 健康检查、链路超时、返航与安全降级的实验记录。</p><footer><span class="tag">EKF2</span><span class="tag">FAILSAFE</span><span class="card-arrow">·</span></footer></article>
</div>
</div>
</section>

<section class="section section-tight" id="timeline">
<div class="shell">
<header class="section-heading">
<div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>飞控与通信的内容时间线。</h2><p>围绕 PX4、MAVLink、MAVROS2、μXRCE-DDS 与 Offboard，按日期回看这一板块的实践记录。</p></div>
<a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a>
</header>
<div class="archive-list board-archive">
<section aria-labelledby="flight-timeline-year" class="archive-year">
<h2 id="flight-timeline-year">2026</h2>
<div class="archive-rows">
<a class="archive-row" href="../notes/ros2-px4.html"><time datetime="2026-12-02">12.02</time><span>ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选</span><small>博客</small><i aria-hidden="true">→</i></a>
</div>
</section>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES CHECK / 系列检查</p><h2>算法可以迭代，安全边界必须先定义。</h2></div></header>
<div class="panel panel-pad">
<ul class="check-list"><li>控制源唯一，地面站、ROS2 节点和遥控器不会同时下发冲突指令。</li><li>Offboard 进入前已满足 heartbeat、setpoint 与模式条件。</li><li>链路超时、估计器异常、低电量和定位退化都有明确失效保护。</li><li>坐标系、时间戳、单位与消息版本已经逐项核对。</li><li>先 SITL，再实机；先悬停，再轨迹；先低速，再扩展包线。</li><li>每次飞行保留 PX4 日志、ROS2 bag 和关键链路指标。</li></ul>
</div>
</div>
</section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="ros2.html"><span>PREVIOUS BOARD / 04</span><h3>无人机中间件 ROS2：通信链路的机载一侧。</h3><p>节点、DDS、QoS、tf2 与传感器集成。</p></a><a class="launch-card" href="../notes/ros2-px4.html"><span>START READING</span><h3>从 MAVROS2 与 μXRCE-DDS 的选择开始。</h3><p>先理解两条路径，再设计控制闭环和失效保护。</p></a></div></div></section>
{{< /rawhtml >}}
