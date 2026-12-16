+++
title = "博客"
description = "无人机视觉感知与边缘 AI 技术博客：相机与吊舱、激光雷达、YOLO 训练、目标跟踪、点云 3D、Jetson / RK3588 / 昇腾部署、ROS2 / PX4 与视觉语言模型实践。"
date = "2026-12-14"
draft = false
navActive = ""
footerVariant = "collection"
[search]
order = 2
title = "博客 / Technical Blog"
category = "内容合集"
description = "按七大板块整理的技术博客、上板记录、调参经验与失败复盘。"
tags = "博客 技术笔记 实践 复盘 YOLO RKNN Ascend ROS2 PX4 VLM 传感器 相机 激光雷达"
date = "2026.12.13"
read = "11 POSTS"
+++

{{< rawhtml >}}
<section class="page-hero">
<div class="shell page-hero-grid">
<div>
<p class="eyebrow">BLOG / 技术博客</p>
<h1>博客：<br/>从真实问题出发。</h1>
<p>按目标检测、目标跟踪、边缘部署、ROS2 中间件、飞控与通信、大模型与传感器七个方向，记录算法、训练、上板部署、感知输入与系统联调中的真实问题。</p>
</div>
<div class="page-counter"><strong>11</strong>篇技术博客<br/>07 个内容板块</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading">
<div>
<p class="eyebrow">SEVEN BOARDS / 七大板块</p>
<h2>按七个板块筛选博客。</h2>
<p>每个板块都包含博客文章、学习系列与独立时间轴，可从板块页顶部切换。</p>
</div>
<a class="text-link" href="../series/index.html">查看学习系列 <span>→</span></a>
</header>
<div class="matrix">
<a class="matrix-row" href="../topics/sensors.html"><span class="matrix-index">01</span><h3>传感器</h3><p>单目 / 双目相机、双光与三光吊舱、激光雷达、面阵激光、标定与同步。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/detection.html"><span class="matrix-index">02</span><h3>目标检测</h3><p>常用检测模型、模型训练、算法实践与新算法学习。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/tracking.html"><span class="matrix-index">03</span><h3>目标跟踪</h3><p>常用跟踪算法、跟踪模型与训练、算法实践与新算法学习。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/deployment.html"><span class="matrix-index">04</span><h3>模型边缘端部署</h3><p>Jetson、RK3588、华为昇腾 310P、310B 的经验和坑。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/ros2.html"><span class="matrix-index">05</span><h3>无人机中间件 ROS2</h3><p>节点通信、DDS、QoS、launch、传感器与机载系统集成。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/flight-control.html"><span class="matrix-index">06</span><h3>飞控与通信</h3><p>PX4、飞控与智控通信、MAVLink、MAVROS2、μXRCE-DDS 与无人机链路。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/large-model.html"><span class="matrix-index">07</span><h3>大模型</h3><p>Transformer、视觉语言模型、开放词汇感知、LoRA 与边缘推理。</p><span class="matrix-arrow">→</span></a>
</div>
</div>
</section>

<section class="shell" style="padding-bottom:60px">
<header class="section-heading" style="margin-bottom:0"><div><p class="eyebrow">ALL BLOG POSTS / 全部博客</p><h2>按主题筛选实践记录。</h2></div></header>
<div class="toolbar">
<ul aria-label="按方向筛选" class="filter-list">
<li><button aria-pressed="true" class="filter-button is-active" data-filter="all" type="button">全部</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="detection" type="button">目标检测</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="tracking" type="button">目标跟踪</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="deployment" type="button">边缘部署</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="ros2" type="button">ROS2</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="flight" type="button">飞控通信</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="llm" type="button">大模型</button></li>
<li><button aria-pressed="false" class="filter-button" data-filter="sensors" type="button">传感器</button></li>
</ul>
<label class="inline-search">
<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.8" viewbox="0 0 24 24"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
<input autocomplete="off" id="noteSearch" placeholder="在当前博客中搜索…" type="search"/>
</label>
</div>
<div class="note-grid">
<article class="note-card" data-accent="cool" data-categories="llm" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">大模型 · VLM</span><time datetime="2026-12-14">2026.12.14</time></div>
<h3><a href="llm-vlm-uav.html">Qwen2.5-VL：无人机视觉理解与边缘部署</a></h3>
<p>从视觉 token、开放词汇检索和 LoRA 微调出发，建立 VLM 的量化、时延与系统集成边界。</p>
<footer><span class="tag">10 MIN</span><span class="tag">QWEN2.5-VL</span><span class="tag">LORA</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-categories="sensors" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">传感器 · 相机</span><time datetime="2026-12-14">2026.12.14</time></div>
<h3><a href="camera-depth-calibration.html">单目与双目相机：成像模型、标定与深度计算</a></h3>
<p>从针孔投影、内参畸变和双目基线出发，理解尺度缺失、视差深度与误差传播。</p>
<footer><span class="tag">9 MIN</span><span class="tag">CAMERA</span><span class="tag">STEREO</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-categories="sensors" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">传感器 · 吊舱</span><time datetime="2026-12-13">2026.12.13</time></div>
<h3><a href="eo-ir-laser-pod.html">双光与三光吊舱：可见光、红外与激光测距</a></h3>
<p>梳理光电通道、NETD、激光斜距、光轴校准、云台稳定与目标地理定位链路。</p>
<footer><span class="tag">8 MIN</span><span class="tag">EO / IR</span><span class="tag">LASER</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-categories="sensors" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">传感器 · 激光雷达</span><time datetime="2026-12-12">2026.12.12</time></div>
<h3><a href="lidar-area-array.html">激光雷达与面阵激光：从点到面的三维感知</a></h3>
<p>对比扫描式与 Flash 面阵激光，拆解点频、角分辨率、运动畸变和多回波约束。</p>
<footer><span class="tag">10 MIN</span><span class="tag">LIDAR</span><span class="tag">FLASH</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-categories="deployment" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">边缘部署 · RK3588</span><time datetime="2026-12-11">2026.12.11</time></div>
<h3><a href="rk3588-yolo-deploy.html">RK3588 + RKNN：YOLO 端侧部署完整链路</a></h3>
<p>从 PyTorch / ONNX 到 RKNN，覆盖 INT8 校准、多核 NPU、RGA 预处理与端到端时延分析。</p>
<footer><span class="tag">9 MIN</span><span class="tag">RKNN</span><span class="tag">YOLO</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-categories="deployment" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">边缘部署 · ASCEND</span><time datetime="2026-12-09">2026.12.09</time></div>
<h3><a href="ascend-yolo-deploy.html">昇腾 310P / 310B：YOLO 模型转换与推理</a></h3>
<p>用一条可验证的链路理解 ATC、OM、AIPP、DVPP 与 ACL Runtime，并整理排障顺序。</p>
<footer><span class="tag">10 MIN</span><span class="tag">CANN</span><span class="tag">310P / 310B</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-categories="deployment" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">边缘部署 · JETSON</span><time datetime="2026-12-10">2026.12.10</time></div>
<h3><a href="jetson-tensorrt.html">Jetson + TensorRT：YOLO 推理部署与性能调优</a></h3>
<p>Engine 构建、FP16 / INT8、DLA、DeepStream、功耗模式与 Jetson 部署常见坑。</p>
<footer><span class="tag">9 MIN</span><span class="tag">TENSORRT</span><span class="tag">DLA</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-categories="detection" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">目标检测 · YOLO</span><time datetime="2026-12-08">2026.12.08</time></div>
<h3><a href="yolo-training.html">YOLO 训练：从数据集到可部署模型</a></h3>
<p>从数据划分和训练配置开始，建立精度、速度与部署约束之间的共同评价标准。</p>
<footer><span class="tag">8 MIN</span><span class="tag">DATASET</span><span class="tag">TRAINING</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-categories="tracking" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">目标跟踪 · MOT</span><time datetime="2026-12-06">2026.12.06</time></div>
<h3><a href="mot-tracking.html">检测 + 跟踪：ByteTrack 类算法部署要点</a></h3>
<p>围绕检测质量、关联稳定性、卡尔曼预测与 ID 生命周期，拆解跟踪算法落板时的关键问题。</p>
<footer><span class="tag">7 MIN</span><span class="tag">BYTETRACK</span><span class="tag">KALMAN</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-categories="detection" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">目标检测 · 3D</span><time datetime="2026-12-04">2026.12.04</time></div>
<h3><a href="pointcloud-3d.html">点云三维目标识别：从体素到 BEV</a></h3>
<p>从点云表示、体素化、BEV 特征到 3D 框回归，整理算法理解与边缘部署之间的连接点。</p>
<footer><span class="tag">9 MIN</span><span class="tag">BEV</span><span class="tag">POINTPILLARS</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-categories="ros2 flight" data-note-card="" data-reveal="">
<div class="note-card-top"><span class="category">飞控通信 · ROS2</span><time datetime="2026-12-02">2026.12.02</time></div>
<h3><a href="ros2-px4.html">ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选</a></h3>
<p>从通信路径、坐标系和 QoS 入手，建立感知节点与飞控系统之间的可靠接口。</p>
<footer><span class="tag">8 MIN</span><span class="tag">PX4</span><span class="tag">uXRCE-DDS</span><span class="card-arrow">→</span></footer>
</article>
</div>
<div class="empty-state" id="notesEmpty">
<strong>没有匹配的条目</strong>
<p>换一个关键词，或点击“全部”查看当前所有内容。</p>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading">
<div>
<p class="eyebrow">HOW THIS BASE GROWS</p>
<h2>每一篇，都从真实问题出发。</h2>
<p>后续会继续补充可运行示例、性能数据、踩坑记录与项目复盘。</p>
</div>
<a class="text-link" href="../map/index.html">看知识结构 <span>→</span></a>
</header>
</div>
</section>
{{< /rawhtml >}}
