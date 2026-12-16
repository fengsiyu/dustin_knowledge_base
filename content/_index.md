+++
title = "AERIAL PERCEPTION"
seoTitle = "AERIAL PERCEPTION / 无人机感知知识库"
description = "面向无人机视觉感知与边缘 AI 部署的个人知识库，记录相机与光电吊舱、激光雷达、YOLO 训练、RK3588 / 昇腾部署、目标跟踪、点云 3D 感知与 ROS2 / PX4 系统工程。"
date = "2026-12-14"
draft = false
navActive = "home"
footerVariant = "home"
+++

{{< rawhtml >}}
<section class="section">
<div class="shell">
<header class="section-heading" data-reveal="">
<div>
<p class="eyebrow">RECENT BLOG / 最近博客</p>
<h2>部署现场，往往比论文多一步。</h2>
<p>把模型、算子、内存、时延和坐标系放回真实系统里理解。</p>
</div>
<a class="text-link" href="notes/index.html">全部 11 篇博客 <span>→</span></a>
</header>
<div class="note-grid">
<article class="note-card" data-accent="cool" data-reveal="">
<div class="note-card-top"><span class="category">大模型 · VLM</span><span>10 MIN</span></div>
<h3><a href="notes/llm-vlm-uav.html">Qwen2.5-VL：无人机视觉理解与边缘部署</a></h3>
<p>视觉 token、开放词汇检索、LoRA、量化与 Jetson / RK3588 / 昇腾部署边界。</p>
<footer><span class="tag">VLM</span><span class="tag">QWEN2.5-VL</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-reveal="">
<div class="note-card-top"><span class="category">边缘部署 · RK3588</span><span>09 MIN</span></div>
<h3><a href="notes/rk3588-yolo-deploy.html">RK3588 + RKNN：YOLO 端侧部署完整链路</a></h3>
<p>从 ONNX 导出、INT8 量化校准到 RKNN Runtime 多核推理，定位真正的端到端瓶颈。</p>
<footer><span class="tag">RK3588</span><span class="tag">RKNN</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-reveal="">
<div class="note-card-top"><span class="category">边缘部署 · ASCEND</span><span>10 MIN</span></div>
<h3><a href="notes/ascend-yolo-deploy.html">昇腾 310P / 310B：YOLO 模型转换与推理</a></h3>
<p>ATC、OM、AIPP、DVPP 与 ACL Runtime：整理 Ascend 部署链路和常见排障顺序。</p>
<footer><span class="tag">310P</span><span class="tag">310B</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-reveal="">
<div class="note-card-top"><span class="category">目标检测 · YOLO</span><span>08 MIN</span></div>
<h3><a href="notes/yolo-training.html">YOLO 训练：从数据集到可部署模型</a></h3>
<p>数据划分、训练配置、指标分析与边缘导出约束，避免“训练很好、部署失效”。</p>
<footer><span class="tag">YOLO</span><span class="tag">DATASET</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-reveal="">
<div class="note-card-top"><span class="category">目标跟踪 · MOT</span><span>07 MIN</span></div>
<h3><a href="notes/mot-tracking.html">检测 + 跟踪：ByteTrack 类算法部署要点</a></h3>
<p>置信度分流、卡尔曼预测、IoU 关联与 ID 稳定性，以及无人机视角下的工程调参。</p>
<footer><span class="tag">MOT</span><span class="tag">BYTETRACK</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-reveal="">
<div class="note-card-top"><span class="category">边缘部署 · JETSON</span><span>09 MIN</span></div>
<h3><a href="notes/jetson-tensorrt.html">Jetson + TensorRT：YOLO 推理部署与性能调优</a></h3>
<p>Engine 构建、FP16 / INT8、DLA、DeepStream 与 Jetson 功耗热稳定问题。</p>
<footer><span class="tag">TENSORRT</span><span class="tag">DLA</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-accent="cool" data-reveal="">
<div class="note-card-top"><span class="category">飞控通信 · ROS2</span><span>08 MIN</span></div>
<h3><a href="notes/ros2-px4.html">ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选</a></h3>
<p>梳理 PX4、ROS2、MAVLink、DDS 与伴飞机的连接方式，以及坐标和 QoS 常见问题。</p>
<footer><span class="tag">ROS2</span><span class="tag">PX4</span><span class="card-arrow">→</span></footer>
</article>
<article class="note-card" data-reveal="">
<div class="note-card-top"><span class="category">传感器 · 相机</span><span>09 MIN</span></div>
<h3><a href="notes/camera-depth-calibration.html">单目与双目相机：成像模型、标定与深度计算</a></h3>
<p>从针孔投影、畸变和基线出发，理解单目尺度缺失与双目深度误差传播。</p>
<footer><span class="tag">CAMERA</span><span class="tag">STEREO</span><span class="card-arrow">→</span></footer>
</article>
</div>
</div>
</section>

<section class="section">
<div class="shell">
<header class="section-heading" data-reveal="">
<div>
<p class="eyebrow">SEVEN BOARDS / 七大板块</p>
<h2>按方向进入，沿系统连接。</h2>
</div>
<a class="text-link" href="map/index.html">展开技术地图 <span>→</span></a>
</header>
<div class="matrix" data-reveal="">
<a class="matrix-row" href="topics/sensors.html">
<span class="matrix-index">01</span>
<h3>传感器</h3>
<p>单目 / 双目相机、双光与三光吊舱、激光雷达、面阵激光、标定与同步。</p>
<span class="matrix-arrow">→</span>
</a>
<a class="matrix-row" href="topics/detection.html">
<span class="matrix-index">02</span>
<h3>目标检测</h3>
<p>常用检测模型、模型训练、算法实践与新算法学习。</p>
<span class="matrix-arrow">→</span>
</a>
<a class="matrix-row" href="topics/tracking.html">
<span class="matrix-index">03</span>
<h3>目标跟踪</h3>
<p>常用跟踪算法、跟踪模型与训练、算法实践与新算法学习。</p>
<span class="matrix-arrow">→</span>
</a>
<a class="matrix-row" href="topics/deployment.html">
<span class="matrix-index">04</span>
<h3>模型边缘端部署</h3>
<p>Jetson、RK3588、华为昇腾 310P、310B 的经验和坑。</p>
<span class="matrix-arrow">→</span>
</a>
<a class="matrix-row" href="topics/ros2.html">
<span class="matrix-index">05</span>
<h3>无人机中间件 ROS2</h3>
<p>节点通信、DDS、QoS、launch、传感器与机载系统集成。</p>
<span class="matrix-arrow">→</span>
</a>
<a class="matrix-row" href="topics/flight-control.html">
<span class="matrix-index">06</span>
<h3>飞控与通信</h3>
<p>PX4、飞控与智控通信、MAVLink、MAVROS2、μXRCE-DDS 与无人机链路。</p>
<span class="matrix-arrow">→</span>
</a>
<a class="matrix-row" href="topics/large-model.html">
<span class="matrix-index">07</span>
<h3>大模型</h3>
<p>Transformer、视觉语言模型、开放词汇感知、LoRA 与边缘推理。</p>
<span class="matrix-arrow">→</span>
</a>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading" data-reveal="">
<div>
<p class="eyebrow">DEPLOYMENT PIPELINE / 部署链路</p>
<h2>模型不是终点，系统才是。</h2>
</div>
</header>
<ol class="pipeline" data-reveal="">
<li><small>01</small><strong>DATA</strong><span>采集、清洗、标注与难例闭环</span></li>
<li><small>02</small><strong>TRAIN</strong><span>训练、验证与精度回归</span></li>
<li><small>03</small><strong>EXPORT</strong><span>ONNX / 静态 Shape / 算子检查</span></li>
<li><small>04</small><strong>QUANT</strong><span>校准集、INT8 与精度对比</span></li>
<li><small>05</small><strong>RUNTIME</strong><span>RKNN / ACL / TensorRT</span></li>
<li><small>06</small><strong>PIPELINE</strong><span>RGA / DVPP / 零拷贝 / 异步</span></li>
<li><small>07</small><strong>SYSTEM</strong><span>ROS2 / PX4 / 跟踪 / 飞控</span></li>
</ol>
</div>
</section>

<section class="section">
<div class="shell">
<header class="section-heading" data-reveal="">
<div>
<p class="eyebrow">EXPLORE / 继续深入</p>
<h2>按问题找答案，也按路径补基础。</h2>
</div>
</header>
<div class="launch-grid launch-grid-three">
<a class="launch-card" data-reveal="" href="notes/index.html">
<span>BLOG / 01</span>
<h3>按七大板块浏览全部技术博客与实践记录。</h3>
<p>支持关键词搜索与分类筛选：检测、跟踪、边缘部署、ROS2、飞控通信、大模型、传感器。</p>
</a>
<a class="launch-card" data-reveal="" href="series/index.html">
<span>LEARNING SERIES / 02</span>
<h3>沿七条学习路径补齐算法、部署、感知与系统基础。</h3>
<p>每个板块拆成四个连续系列，从基础、实践走到新方法学习。</p>
</a>
<a class="launch-card" data-reveal="" href="archive/index.html">
<span>TIMELINE / 03</span>
<h3>按时间回看全部实践与七个板块的成长轨迹。</h3>
<p>全站总时间轴记录所有博客，每个板块内也有一条独立的内容时间线。</p>
</a>
</div>
</div>
</section>
{{< /rawhtml >}}
