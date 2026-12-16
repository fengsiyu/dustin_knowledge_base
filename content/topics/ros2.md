+++
title = "无人机中间件 ROS2"
description = "ROS2 学习板块：节点、Topic、Service、Action、colcon、launch、DDS、QoS、tf2 与无人机系统集成。"
date = "2026-12-14"
draft = false
navActive = "ros2"
footerVariant = "boards"
[search]
order = 7
title = "无人机中间件 ROS2 / ROS2"
category = "知识板块"
description = "ROS2 通信、节点、DDS、QoS、launch 与无人机系统集成。"
tags = "ROS2 DDS QoS UAV 中间件"
date = "2026.12.11"
read = "BOARD 04"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 04 / ROS2 MIDDLEWARE</p><h1>无人机中间件 ROS2：<br/>让感知、控制与时间连成系统。</h1><p>从节点通信到 DDS QoS，从 colcon 工作空间到传感器与飞控集成，建立一套可调试、可部署的机载 ROS2 工程能力。</p></div>
<div class="page-counter"><strong>04</strong>BOARD / 06<br/>1 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="ROS2 代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="ROS2 代表图：节点、话题与 DDS 数据总线" class="board-image board-image-dark" height="440" src="../assets/images/boards/ros2-dark.svg" width="1200"/>
<img alt="ROS2 代表图：节点、话题与 DDS 数据总线" class="board-image board-image-light" height="440" src="../assets/images/boards/ros2-light.svg" width="1200"/>
<figcaption><span>ROS2 · 节点、话题与 DDS 数据总线</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory">
<div class="shell">
<nav aria-label="ROS2 内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>ROS2、MAVROS2 与 μXRCE-DDS 的联调实践。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>通信模型、工程构建、QoS 与机载集成的学习路线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看 ROS2 与机载系统联调记录。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
</nav>
</div>
</section>

<section class="section" id="series">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>ROS2 学习不是背 API，而是理解通信契约。</h2><p>每个节点都在定义消息、频率、时间语义、QoS 和失效行为。</p></div></header>
<div class="stack-grid">
<div class="stack-card"><span>01 / CORE</span><h3>通信模型</h3><ul><li>Node 与 Executor</li><li>Topic / Service / Action</li><li>Parameter 与 Callback</li><li>消息类型与接口定义</li></ul></div>
<div class="stack-card"><span>02 / ENGINEERING</span><h3>工程与构建</h3><ul><li>colcon 与 workspace</li><li>package.xml / CMakeLists</li><li>launch / parameter 文件</li><li>Python / C++ 节点</li></ul></div>
<div class="stack-card"><span>03 / DDS</span><h3>QoS 与时间</h3><ul><li>Reliability / Durability</li><li>Depth / History / Deadline</li><li>tf2 坐标系管理</li><li>时间同步与时间戳</li></ul></div>
<div class="stack-card"><span>04 / UAV</span><h3>机载系统集成</h3><ul><li>图像与点云传输</li><li>rosbag 与可观测性</li><li>PX4 / MAVROS2 / uXRCE</li><li>Offboard 与安全降级</li></ul></div>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">QOS / 先理解再配置</p><h2>同一个 Topic，为什么另一个节点收不到？</h2></div></header>
<table class="data-table">
<thead><tr><th>数据</th><th>常见选择</th><th>风险</th></tr></thead>
<tbody>
<tr><td>相机 / 点云 / IMU</td><td>BEST_EFFORT，小 depth</td><td>重传造成延迟或队列堆积</td></tr>
<tr><td>状态与事件</td><td>RELIABLE，适度 depth</td><td>链路抖动导致发布端阻塞</td></tr>
<tr><td>静态地图 / 配置</td><td>TRANSIENT_LOCAL</td><td>晚加入节点收不到历史状态</td></tr>
<tr><td>控制指令</td><td>由超时和失效保护共同决定</td><td>只追求可靠，而忽略链路已过期</td></tr>
</tbody>
</table>
</div>
</section>

<section class="section" id="blog">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 博客</p><h2>ROS2 与机载系统实践。</h2></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">ROS2 · PX4</span><span>8 MIN</span></div><h3><a href="../notes/ros2-px4.html">ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选</a></h3><p>通信路径、坐标系、时间戳、QoS 和 Offboard 安全约束。</p><footer><span class="tag">DDS</span><span class="tag">QOS</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">持续补充</span><span>ROADMAP</span></div><h3>ROS2 最小机载工程模板</h3><p>后续将补充工作空间、launch、组合节点、图像传输与 rosbag 记录的最小示例。</p><footer><span class="tag">COLCON</span><span class="tag">LAUNCH</span><span class="card-arrow">·</span></footer></article>
</div>
</div>
</section>

<section class="section section-tight" id="timeline">
<div class="shell">
<header class="section-heading">
<div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>ROS2 的内容时间线。</h2><p>从节点通信到 DDS QoS，再到与 PX4 的机载系统联调，按日期回看这一板块的实践记录。</p></div>
<a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a>
</header>
<div class="archive-list board-archive">
<section aria-labelledby="ros2-timeline-year" class="archive-year">
<h2 id="ros2-timeline-year">2026</h2>
<div class="archive-rows">
<a class="archive-row" href="../notes/ros2-px4.html"><time datetime="2026-12-02">12.02</time><span>ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选</span><small>博客</small><i aria-hidden="true">→</i></a>
</div>
</section>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES PATH / 学习路径</p><h2>从能跑到能维护。</h2></div></header>
<ol class="timeline">
<li><span class="timeline-year">01</span><div class="timeline-content"><h3>跑通通信基础</h3><p>写发布者和订阅者，理解 Topic、Service、Action 与回调模型。</p></div></li>
<li><span class="timeline-year">02</span><div class="timeline-content"><h3>搭一个可维护的工作空间</h3><p>掌握 colcon、包依赖、launch、参数和 Python / C++ 混合节点。</p></div></li>
<li><span class="timeline-year">03</span><div class="timeline-content"><h3>处理 QoS 与时间</h3><p>为传感器、状态和控制流分别定义通信契约，管理 tf2 与时间同步。</p></div></li>
<li><span class="timeline-year">04</span><div class="timeline-content"><h3>接入无人机系统</h3><p>连接相机、点云、推理节点与 PX4；记录 rosbag 并设计故障降级。</p></div></li>
</ol>
</div>
</section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="deployment.html"><span>PREVIOUS BOARD / 03</span><h3>边缘部署：ROS2 节点最终要跑在机载算力上。</h3><p>Jetson、RK3588、昇腾平台的运行时与性能。</p></a><a class="launch-card" href="flight-control.html"><span>NEXT BOARD / 05</span><h3>飞控与通信：ROS2 如何连接 PX4 与无人机链路。</h3><p>MAVLink、MAVROS2、μXRCE-DDS 与 Offboard。</p></a></div></div></section>
{{< /rawhtml >}}
