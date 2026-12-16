+++
title = "目标跟踪"
description = "目标跟踪知识板块：常用跟踪算法、跟踪模型与训练、算法实践、新跟踪算法学习和边缘部署。"
date = "2026-12-14"
draft = false
navActive = "tracking"
footerVariant = "boards"
[search]
order = 5
title = "目标跟踪 / Tracking"
category = "知识板块"
description = "跟踪算法、关联模型、工程实践与新的多目标跟踪方法。"
tags = "目标跟踪 SORT ByteTrack BoT-SORT ReID"
date = "2026.12.11"
read = "BOARD 02"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 02 / OBJECT TRACKING</p><h1>目标跟踪：<br/>让检测结果拥有连续身份。</h1><p>围绕常用跟踪算法、关联模型与训练、工程实践和新算法学习，解决遮挡、机动、漏检与平台运动下的 ID 稳定性问题。</p></div>
<div class="page-counter"><strong>02</strong>BOARD / 06<br/>1 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="目标跟踪代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="目标跟踪代表图：多目标连续轨迹、预测框与数据关联矩阵" class="board-image board-image-dark" height="440" src="../assets/images/boards/tracking-dark.svg" width="1200"/>
<img alt="目标跟踪代表图：多目标连续轨迹、预测框与数据关联矩阵" class="board-image board-image-light" height="440" src="../assets/images/boards/tracking-light.svg" width="1200"/>
<figcaption><span>目标跟踪 · 连续轨迹、预测框与数据关联</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory">
<div class="shell">
<nav aria-label="目标跟踪内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>ByteTrack 部署、ID 稳定性与调参实践。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>跟踪算法、关联模型、工程实践与前沿路线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看跟踪部署与 ID 稳定性实践。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
</nav>
</div>
</section>

<section class="section" id="series">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>跟踪的核心，是时间上的一致性。</h2><p>检测器提供当前状态，关联器和运动模型负责把状态连成轨迹。</p></div></header>
<div class="stack-grid">
<div class="stack-card"><span>01 / ALGORITHMS</span><h3>常用跟踪算法</h3><ul><li>SORT / Kalman + IoU</li><li>DeepSORT 外观特征关联</li><li>ByteTrack 两阶段匹配</li><li>BoT-SORT / OC-SORT</li></ul></div>
<div class="stack-card"><span>02 / MODELS</span><h3>跟踪模型与训练</h3><ul><li>ReID 特征模型</li><li>端到端 MOT 结构</li><li>样本构造与难例挖掘</li><li>ID 指标与跨镜头泛化</li></ul></div>
<div class="stack-card"><span>03 / PRACTICE</span><h3>算法实践</h3><ul><li>检测框质量与阈值</li><li>IoU / 距离 / 外观代价</li><li>相机运动补偿 GMC</li><li>边缘端时延与轨迹管理</li></ul></div>
<div class="stack-card"><span>04 / FRONTIER</span><h3>新跟踪算法学习</h3><ul><li>在线与离线范式</li><li>Transformer 跟踪器</li><li>端到端检测-跟踪联合</li><li>新方法的部署可行性</li></ul></div>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">ALGORITHM MAP / 算法地图</p><h2>从“运动 + IoU”到“外观 + 端到端”。</h2></div></header>
<table class="data-table">
<thead><tr><th>方法</th><th>核心信息</th><th>工程关注点</th></tr></thead>
<tbody>
<tr><td>SORT</td><td>Kalman 预测 + IoU 关联</td><td>简单快速，但遮挡和漏检时容易断轨</td></tr>
<tr><td>DeepSORT</td><td>SORT + ReID 外观特征</td><td>外观模型成本、样本域差异与 ID 切换</td></tr>
<tr><td>ByteTrack</td><td>高分 / 低分检测两阶段关联</td><td>低分框阈值、误检传播与丢失池管理</td></tr>
<tr><td>BoT-SORT</td><td>外观、运动与相机运动补偿</td><td>移动平台、ReID 开销与多特征融合</td></tr>
<tr><td>端到端 MOT</td><td>检测与关联联合学习</td><td>边缘算子支持、训练数据与在线部署复杂度</td></tr>
</tbody>
</table>
</div>
</section>

<section class="section" id="blog">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 博客</p><h2>目标跟踪下的实践记录。</h2></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">目标跟踪 · MOT</span><span>7 MIN</span></div><h3><a href="../notes/mot-tracking.html">检测 + 跟踪：ByteTrack 类算法部署要点</a></h3><p>两阶段关联、卡尔曼预测、GMC 与无人机视角下的 ID 稳定性调参。</p><footer><span class="tag">BYTETRACK</span><span class="tag">KALMAN</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">持续补充</span><span>ROADMAP</span></div><h3>DeepSORT / BoT-SORT / ReID 训练专题</h3><p>后续将补充外观模型训练、跨域评测、相机运动补偿和端到端跟踪器实验。</p><footer><span class="tag">REID</span><span class="tag">BOT-SORT</span><span class="card-arrow">·</span></footer></article>
</div>
</div>
</section>

<section class="section section-tight" id="timeline">
<div class="shell">
<header class="section-heading">
<div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>目标跟踪的内容时间线。</h2><p>围绕检测关联、卡尔曼预测与 ID 稳定性，按日期回看这一板块的实践记录。</p></div>
<a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a>
</header>
<div class="archive-list board-archive">
<section aria-labelledby="tracking-timeline-year" class="archive-year">
<h2 id="tracking-timeline-year">2026</h2>
<div class="archive-rows">
<a class="archive-row" href="../notes/mot-tracking.html"><time datetime="2026-12-06">12.06</time><span>检测 + 跟踪：ByteTrack 类算法部署要点</span><small>博客</small><i aria-hidden="true">→</i></a>
</div>
</section>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES PATH / 学习路径</p><h2>先稳住检测，再处理时间。</h2></div></header>
<ol class="timeline">
<li><span class="timeline-year">01</span><div class="timeline-content"><h3>固定检测基线</h3><p>先确认检测阈值、NMS 和类别行为稳定，否则跟踪调参无法解释。</p></div></li>
<li><span class="timeline-year">02</span><div class="timeline-content"><h3>理解 SORT / ByteTrack</h3><p>掌握状态预测、代价矩阵、匈牙利匹配和轨迹生命周期。</p></div></li>
<li><span class="timeline-year">03</span><div class="timeline-content"><h3>引入外观或运动补偿</h3><p>针对遮挡、交叉和无人机平台运动，评估 ReID 与 GMC 的收益。</p></div></li>
<li><span class="timeline-year">04</span><div class="timeline-content"><h3>建立 ID 评价闭环</h3><p>用 IDF1、HOTA、单目标平均 ID 数和失败片段复盘验证改进。</p></div></li>
</ol>
</div>
</section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="detection.html"><span>PREVIOUS BOARD / 01</span><h3>目标检测：跟踪的上游输入。</h3><p>模型、训练、实践与新算法学习。</p></a><a class="launch-card" href="deployment.html"><span>CROSS BOARD / 03</span><h3>边缘部署：跟踪器也要进入实时链路。</h3><p>Jetson、RK3588、昇腾平台的时延与资源约束。</p></a></div></div></section>
{{< /rawhtml >}}
