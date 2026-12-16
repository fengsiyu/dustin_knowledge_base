+++
title = "目标检测"
description = "目标检测知识板块：常用检测模型、YOLO 训练、算法实践、部署验证与新算法学习。"
date = "2026-12-14"
draft = false
navActive = "detection"
footerVariant = "boards"
[search]
order = 4
title = "目标检测 / Detection"
category = "知识板块"
description = "检测模型、训练方法、算法实践与新算法学习。"
tags = "目标检测 YOLO DETR 训练 新算法"
date = "2026.12.11"
read = "BOARD 01"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 01 / OBJECT DETECTION</p><h1>目标检测：<br/>从模型到真实场景。</h1><p>围绕检测模型、训练方法、算法实践与新算法学习，建立从论文理解到无人机场景落地的完整路径。</p></div>
<div class="page-counter"><strong>01</strong>BOARD / 06<br/>2 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="目标检测代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="目标检测代表图：航拍画面中的多尺度目标框与置信度输出" class="board-image board-image-dark" height="440" src="../assets/images/boards/detection-dark.svg" width="1200"/>
<img alt="目标检测代表图：航拍画面中的多尺度目标框与置信度输出" class="board-image board-image-light" height="440" src="../assets/images/boards/detection-light.svg" width="1200"/>
<figcaption><span>目标检测 · 从航拍图像到多尺度目标框</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory">
<div class="shell">
<nav aria-label="目标检测内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>YOLO 训练、点云三维检测与实践复盘。</p></div><span class="board-lane-meta">2 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>模型、训练、实践和前沿方法四条连续学习线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看检测与点云方向的实践记录。</p></div><span class="board-lane-meta">2 篇 <b>↘</b></span></a>
</nav>
</div>
</section>

<section class="section" id="series">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>检测不只是“选一个 YOLO”。</h2><p>模型结构、数据质量、训练策略和部署约束共同决定最终效果。</p></div></header>
<div class="stack-grid">
<div class="stack-card"><span>01 / MODELS</span><h3>常用检测模型</h3><ul><li>YOLO 系列单阶段检测</li><li>DETR / RT-DETR 端到端检测</li><li>FCOS / CenterNet 等无锚框路线</li><li>PointPillars / CenterPoint 三维检测</li></ul></div>
<div class="stack-card"><span>02 / TRAINING</span><h3>模型训练</h3><ul><li>数据划分与标注规范</li><li>增强、损失与正负样本分配</li><li>小目标与视角变化</li><li>mAP / Recall / 分层误差分析</li></ul></div>
<div class="stack-card"><span>03 / PRACTICE</span><h3>算法实践</h3><ul><li>解码、阈值与 NMS</li><li>模型导出与静态 shape</li><li>训练侧与板端结果对齐</li><li>真实视频与失败片段复盘</li></ul></div>
<div class="stack-card"><span>04 / FRONTIER</span><h3>新算法学习</h3><ul><li>论文问题与假设拆解</li><li>复现实验与基线对照</li><li>精度、速度、显存权衡</li><li>在无人机场景中的适用边界</li></ul></div>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">MODEL MAP / 模型地图</p><h2>先理解路线差异，再选择结构。</h2></div></header>
<table class="data-table">
<thead><tr><th>路线</th><th>代表方法</th><th>适合关注的问题</th></tr></thead>
<tbody>
<tr><td>实时单阶段</td><td>YOLO 系列</td><td>速度、部署生态、后处理与工程可复现性</td></tr>
<tr><td>端到端集合预测</td><td>DETR / RT-DETR</td><td>无需 NMS、查询机制、收敛速度与边缘支持</td></tr>
<tr><td>无锚框检测</td><td>FCOS / CenterNet</td><td>正负样本定义、中心点热力图与回归策略</td></tr>
<tr><td>点云三维检测</td><td>PointPillars / CenterPoint</td><td>体素化、BEV、3D 框与坐标系</td></tr>
</tbody>
</table>
</div>
</section>

<section class="section" id="blog">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 博客</p><h2>目标检测下的实践记录。</h2></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card"><div class="note-card-top"><span class="category">目标检测 · YOLO</span><span>8 MIN</span></div><h3><a href="../notes/yolo-training.html">YOLO 训练：从数据集到可部署模型</a></h3><p>从数据切分、训练配置开始，建立精度、速度和部署约束之间的共同评价标准。</p><footer><span class="tag">TRAINING</span><span class="tag">DATASET</span><span class="card-arrow">→</span></footer></article>
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">目标检测 · 3D</span><span>9 MIN</span></div><h3><a href="../notes/pointcloud-3d.html">点云三维目标识别：从体素到 BEV</a></h3><p>理解点云表示、PointPillars、CenterPoint、3D 框和边缘部署之间的连接。</p><footer><span class="tag">BEV</span><span class="tag">3D DET</span><span class="card-arrow">→</span></footer></article>
</div>
</div>
</section>

<section class="section section-tight" id="timeline">
<div class="shell">
<header class="section-heading">
<div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>目标检测的内容时间线。</h2><p>从训练方法到点云三维感知，按日期回看这一板块的实践记录。</p></div>
<a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a>
</header>
<div class="archive-list board-archive">
<section aria-labelledby="detection-timeline-year" class="archive-year">
<h2 id="detection-timeline-year">2026</h2>
<div class="archive-rows">
<a class="archive-row" href="../notes/yolo-training.html"><time datetime="2026-12-08">12.08</time><span>YOLO 训练：从数据集到可部署模型</span><small>博客</small><i aria-hidden="true">→</i></a>
<a class="archive-row" href="../notes/pointcloud-3d.html"><time datetime="2026-12-04">12.04</time><span>点云三维目标识别：从体素到 BEV</span><small>博客</small><i aria-hidden="true">→</i></a>
</div>
</section>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES PATH / 学习路径</p><h2>从理解基础到持续跟踪新方法。</h2></div></header>
<ol class="timeline">
<li><span class="timeline-year">01</span><div class="timeline-content"><h3>建立检测基础</h3><p>理解 IoU、precision / recall、anchor、正负样本、NMS 与 mAP。</p></div></li>
<li><span class="timeline-year">02</span><div class="timeline-content"><h3>完成一次完整训练</h3><p>从数据标注到训练、验证、错误分析和固定输入导出。</p></div></li>
<li><span class="timeline-year">03</span><div class="timeline-content"><h3>把模型送入真实链路</h3><p>在 Jetson / RK3588 / 昇腾上验证精度、时延与长稳。</p></div></li>
<li><span class="timeline-year">04</span><div class="timeline-content"><h3>持续学习新算法</h3><p>带着业务约束读论文，用统一基线和指标判断是否值得迁移。</p></div></li>
</ol>
</div>
</section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="tracking.html"><span>NEXT BOARD / 02</span><h3>目标跟踪：让检测结果拥有连续身份。</h3><p>常用算法、关联模型、工程实践与新跟踪算法。</p></a><a class="launch-card" href="deployment.html"><span>CROSS BOARD / 03</span><h3>模型边缘端部署：把检测模型带到设备上。</h3><p>Jetson、RK3588、昇腾 310P / 310B 的工具链与坑。</p></a></div></div></section>
{{< /rawhtml >}}
