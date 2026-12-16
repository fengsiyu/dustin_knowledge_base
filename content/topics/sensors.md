+++
title = "传感器"
description = "无人机传感器知识板块：单目与双目相机、双光与三光吊舱、激光雷达、面阵激光，以及标定、同步和目标定位。"
date = "2026-12-14"
draft = false
navActive = "sensors"
footerVariant = "boards"
[search]
order = 10
title = "传感器 / Sensors"
category = "知识板块"
description = "单目与双目相机、双光与三光吊舱、激光雷达、面阵激光，以及标定、同步和目标定位。"
tags = "传感器 相机 双目 吊舱 红外 激光雷达 面阵激光 标定 点云"
date = "2026.12.14"
read = "BOARD 07"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 07 / SENSORS</p><h1>传感器：<br/>让世界变成可计算的坐标。</h1><p>从单目与双目相机，到双光 / 三光吊舱、激光雷达与面阵激光，记录成像、测距、标定、同步和坐标变换的工程边界。</p></div>
<div class="page-counter"><strong>07</strong>BOARD / 07<br/>3 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="传感器代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="传感器代表图：双目相机、光电吊舱与激光雷达对无人机下方目标测距" class="board-image board-image-dark" height="440" src="../assets/images/boards/sensors-dark.svg" width="1200"/>
<img alt="传感器代表图：双目相机、光电吊舱与激光雷达对无人机下方目标测距" class="board-image board-image-light" height="440" src="../assets/images/boards/sensors-light.svg" width="1200"/>
<figcaption><span>传感器 · 相机、双目、光电吊舱与激光雷达</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory"><div class="shell">
<nav aria-label="传感器内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>相机深度、光电吊舱与激光点云的实践笔记。</p></div><span class="board-lane-meta">3 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>成像模型、多传感器几何、吊舱与点云四条学习线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看相机、吊舱与激光雷达的学习记录。</p></div><span class="board-lane-meta">3 篇 <b>↘</b></span></a>
</nav>
</div></section>

<section class="section" id="series"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>先理解物理量，再写坐标变换。</h2><p>分辨率、焦距、基线、量程、角分辨率和时间戳，是后续检测、跟踪与三维感知的共同输入。</p></div></header>
<div class="stack-grid">
<div class="stack-card"><span>01 / IMAGING</span><h3>成像与相机标定</h3><ul><li>针孔模型、内参与外参</li><li>径向与切向畸变</li><li>快门、曝光与动态范围</li><li>标定残差和 `CameraInfo`</li></ul></div>
<div class="stack-card"><span>02 / GEOMETRY</span><h3>多传感器几何</h3><ul><li>双目基线与视差深度</li><li>单应、极线校正与重投影</li><li>相机 / IMU / 激光外参</li><li>时间同步与坐标系约定</li></ul></div>
<div class="stack-card"><span>03 / EO-IR</span><h3>吊舱与光电通道</h3><ul><li>可见光、红外与激光职责</li><li>FOV、IFOV 与 NETD</li><li>光轴校准和云台稳定</li><li>目标测距与地理定位</li></ul></div>
<div class="stack-card"><span>04 / POINT CLOUD</span><h3>激光雷达与点云</h3><ul><li>ToF、点频与角分辨率</li><li>扫描式与面阵式差异</li><li>运动畸变、回波与滤波</li><li>`PointCloud2` 与三维感知</li></ul></div>
</div>
</div></section>

<section class="section" id="blog"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 技术博客</p><h2>从像素、热目标到三维点云。</h2><p>三篇文章分别回答相机如何测深、吊舱如何定位、激光雷达如何形成可信点云。</p></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">传感器 · CAMERA</span><time datetime="2026-12-14">2026.12.14</time></div><h3><a href="../notes/camera-depth-calibration.html">单目与双目相机：成像模型、标定与深度计算</a></h3><p>从针孔投影、畸变和硬件同步，到双目基线、视差深度与误差传播。</p><footer><span class="tag">12 MIN</span><span class="tag">STEREO</span><span class="tag">CALIBRATION</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">传感器 · EO / IR</span><time datetime="2026-12-13">2026.12.13</time></div><h3><a href="../notes/eo-ir-laser-pod.html">双光与三光吊舱：可见光、红外与激光测距</a></h3><p>理解多波段成像、NETD、激光斜距、光轴校准、云台稳定与目标定位。</p><footer><span class="tag">11 MIN</span><span class="tag">INFRARED</span><span class="tag">LASER</span><span class="card-arrow">→</span></footer></article>
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">传感器 · LIDAR</span><time datetime="2026-12-12">2026.12.12</time></div><h3><a href="../notes/lidar-area-array.html">激光雷达与面阵激光：从点到面的三维感知</a></h3><p>扫描式与 Flash 面阵激光的量程、点频、角分辨率、运动畸变和 ROS2 接入。</p><footer><span class="tag">12 MIN</span><span class="tag">LIDAR</span><span class="tag">POINT CLOUD</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">持续补充</span><span>ROADMAP</span></div><h3>多传感器标定与时间同步专题</h3><p>后续补充相机—IMU—激光外参、PPS / PTP 实测、ROS2 tf2 链和标定误差预算。</p><footer><span class="tag">CALIBRATION</span><span class="tag">SYNC</span><span class="tag">TF2</span><span class="card-arrow">·</span></footer></article>
</div>
</div></section>

<section class="section section-tight" id="timeline"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>传感器方向的内容时间线。</h2><p>从相机深度、光电吊舱到激光点云，按日期回看这一板块的实践记录。</p></div><a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a></header>
<div class="archive-list board-archive"><section aria-labelledby="sensors-timeline-year" class="archive-year"><h2 id="sensors-timeline-year">2026</h2><div class="archive-rows">
<a class="archive-row" href="../notes/camera-depth-calibration.html"><time datetime="2026-12-14">12.14</time><span>单目与双目相机：成像模型、标定与深度计算</span><small>博客</small><i aria-hidden="true">→</i></a>
<a class="archive-row" href="../notes/eo-ir-laser-pod.html"><time datetime="2026-12-13">12.13</time><span>双光与三光吊舱：可见光、红外与激光测距</span><small>博客</small><i aria-hidden="true">→</i></a>
<a class="archive-row" href="../notes/lidar-area-array.html"><time datetime="2026-12-12">12.12</time><span>激光雷达与面阵激光：从点到面的三维感知</span><small>博客</small><i aria-hidden="true">→</i></a>
</div></section></div>
</div></section>

<section class="section section-tight"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES PATH / 学习路径</p><h2>从成像、标定到多传感器融合。</h2></div></header>
<ol class="timeline">
<li><span class="timeline-year">01</span><div class="timeline-content"><h3>建立成像基础</h3><p>理解焦距、像元、视场、快门、曝光和图像坐标系。</p></div></li>
<li><span class="timeline-year">02</span><div class="timeline-content"><h3>完成标定闭环</h3><p>验证内参、畸变、双目外参和相机—IMU—激光时间同步。</p></div></li>
<li><span class="timeline-year">03</span><div class="timeline-content"><h3>把传感器接入系统</h3><p>统一 ROS2 消息、frame_id、QoS、时间戳和异常降级。</p></div></li>
<li><span class="timeline-year">04</span><div class="timeline-content"><h3>用任务检验参数</h3><p>在实际距离、天气、角速度和目标尺度下测量误差与可用性。</p></div></li>
</ol>
</div></section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="large-model.html"><span>PREVIOUS BOARD / 06</span><h3>大模型：让视觉感知理解开放世界。</h3><p>Transformer、视觉语言模型、LoRA 与边缘推理。</p></a><a class="launch-card" href="../notes/camera-depth-calibration.html"><span>START READING</span><h3>从单目与双目相机的成像模型与标定开始。</h3><p>先固定分辨率、曝光、同步和坐标系，再讨论检测与定位精度。</p></a></div></div></section>
{{< /rawhtml >}}
