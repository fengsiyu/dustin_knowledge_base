+++
title = "模型边缘端部署"
description = "模型边缘端部署板块：Jetson、RK3588、华为昇腾 310P、310B 的模型转换、推理、性能与常见坑。"
date = "2026-12-14"
draft = false
navActive = "deployment"
footerVariant = "boards"
[search]
order = 6
title = "模型边缘端部署 / Edge Deployment"
category = "知识板块"
description = "Jetson、RK3588、昇腾 310P 与 310B 的部署经验和坑。"
tags = "Jetson TensorRT RK3588 RKNN Ascend 310P 310B"
date = "2026.12.11"
read = "BOARD 03"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 03 / EDGE DEPLOYMENT</p><h1>模型边缘端部署：<br/>让模型落在一块具体的板上。</h1><p>Jetson、RK3588、华为昇腾 310P 与 310B。记录模型转换、量化、运行时、媒体流水线、性能分析和那些只有上板才会遇到的问题。</p></div>
<div class="page-counter"><strong>03</strong>BOARD / 06<br/>3 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="模型边缘端部署代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="边缘部署代表图：模型转换量化后部署到 Jetson、RK3588 与昇腾 NPU" class="board-image board-image-dark" height="440" src="../assets/images/boards/deployment-dark.svg" width="1200"/>
<img alt="边缘部署代表图：模型转换量化后部署到 Jetson、RK3588 与昇腾 NPU" class="board-image board-image-light" height="440" src="../assets/images/boards/deployment-light.svg" width="1200"/>
<figcaption><span>边缘部署 · 转换、量化、芯片与性能拆解</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory">
<div class="shell">
<nav aria-label="模型边缘端部署内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>Jetson、RK3588 与昇腾平台的上板记录。</p></div><span class="board-lane-meta">3 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>四条硬件平台的转换、量化、推理与调优路线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看四套边缘平台的部署经验。</p></div><span class="board-lane-meta">3 篇 <b>↘</b></span></a>
</nav>
</div>
</section>

<section class="section" id="series">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>同一颗模型，四套部署契约。</h2><p>工具链、算子支持、内存布局、精度策略和性能瓶颈各不相同。</p></div></header>
<div class="page-grid">
<a class="panel panel-pad" href="../notes/jetson-tensorrt.html"><p class="eyebrow">NVIDIA / JETSON</p><h2>Jetson + TensorRT</h2><p>JetPack、CUDA、TensorRT、DLA、DeepStream，以及严重的版本耦合。</p><ul><li>ONNX → TensorRT Engine</li><li>FP16 / INT8 校准</li><li>GPU / DLA 混合执行</li><li>功耗模式与热稳定</li></ul><span class="text-link">查看部署笔记 <span>→</span></span></a>
<a class="panel panel-pad" href="../notes/rk3588-yolo-deploy.html"><p class="eyebrow">ROCKCHIP / RK3588</p><h2>RK3588 + RKNN</h2><p>RKNN Toolkit2、三核 NPU、RGA 预处理与 MPP 视频解码。</p><ul><li>静态 ONNX 与校准集</li><li>INT8 量化与多核调度</li><li>RGA / 零拷贝流水线</li><li>尾延迟与降频</li></ul><span class="text-link">查看部署笔记 <span>→</span></span></a>
<a class="panel panel-pad" href="../notes/ascend-yolo-deploy.html"><p class="eyebrow">HUAWEI / ASCEND 310P</p><h2>Ascend 310P + CANN</h2><p>更强调吞吐和并行能力的昇腾推理平台，重点在 ATC、AIPP、DVPP 与 ACL。</p><ul><li>ONNX → OM</li><li>模型编译与算子支持</li><li>AIPP / DVPP 预处理</li><li>批量吞吐与内存</li></ul><span class="text-link">查看部署笔记 <span>→</span></span></a>
<a class="panel panel-pad" href="../notes/ascend-yolo-deploy.html"><p class="eyebrow">HUAWEI / ASCEND 310B</p><h2>Ascend 310B + CANN</h2><p>更关注功耗、体积和内存预算的昇腾路径，不能只替换 soc_version。</p><ul><li>型号与 CANN 版本匹配</li><li>内存峰值控制</li><li>算子回退与图优化</li><li>低功耗场景长稳</li></ul><span class="text-link">查看部署笔记 <span>→</span></span></a>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">COMPARISON / 快速对照</p><h2>先确认工具链，再谈模型优化。</h2></div></header>
<table class="data-table">
<thead><tr><th>平台</th><th>转换 / 运行时</th><th>高优先级检查</th></tr></thead>
<tbody>
<tr><td>Jetson</td><td>ONNX → TensorRT Engine</td><td>JetPack / TensorRT / GPU 架构版本，Engine 可移植性</td></tr>
<tr><td>RK3588</td><td>ONNX → RKNN</td><td>RKNN Toolkit 与板端 runtime 匹配，RGA 预处理一致性</td></tr>
<tr><td>Ascend 310P</td><td>ONNX → OM（ATC）</td><td>soc_version、AIPP、算子支持、H2D/D2H</td></tr>
<tr><td>Ascend 310B</td><td>ONNX → OM（ATC）</td><td>型号字符串、CANN 版本、内存峰值与降频</td></tr>
</tbody>
</table>
</div>
</section>

<section class="section" id="blog">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 博客</p><h2>边缘部署下的平台笔记。</h2></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card"><div class="note-card-top"><span class="category">部署 · JETSON</span><span>9 MIN</span></div><h3><a href="../notes/jetson-tensorrt.html">Jetson + TensorRT：YOLO 推理部署与性能调优</a></h3><p>Engine 构建、FP16 / INT8、DLA、DeepStream、功耗模式与常见坑。</p><footer><span class="tag">TENSORRT</span><span class="tag">DLA</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">部署 · RK3588</span><span>9 MIN</span></div><h3><a href="../notes/rk3588-yolo-deploy.html">RK3588 + RKNN：YOLO 端侧部署完整链路</a></h3><p>模型转换、INT8 校准、多核 NPU、RGA 预处理与端到端性能定位。</p><footer><span class="tag">RKNN</span><span class="tag">RGA</span><span class="card-arrow">→</span></footer></article>
<article class="note-card" data-accent="cool"><div class="note-card-top"><span class="category">部署 · ASCEND</span><span>10 MIN</span></div><h3><a href="../notes/ascend-yolo-deploy.html">昇腾 310P / 310B：YOLO 模型转换与推理</a></h3><p>ATC、OM、AIPP、DVPP、ACL Runtime 与平台迁移注意事项。</p><footer><span class="tag">CANN</span><span class="tag">ATC</span><span class="card-arrow">→</span></footer></article>
</div>
</div>
</section>

<section class="section section-tight" id="timeline">
<div class="shell">
<header class="section-heading">
<div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>边缘部署的内容时间线。</h2><p>从 RK3588 与 Jetson 到昇腾 310P / 310B，按日期回看四套平台的部署经验。</p></div>
<a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a>
</header>
<div class="archive-list board-archive">
<section aria-labelledby="deployment-timeline-year" class="archive-year">
<h2 id="deployment-timeline-year">2026</h2>
<div class="archive-rows">
<a class="archive-row" href="../notes/rk3588-yolo-deploy.html"><time datetime="2026-12-11">12.11</time><span>RK3588 + RKNN：YOLO 端侧部署完整链路</span><small>博客</small><i aria-hidden="true">→</i></a>
<a class="archive-row" href="../notes/jetson-tensorrt.html"><time datetime="2026-12-10">12.10</time><span>Jetson + TensorRT：YOLO 推理部署与性能调优</span><small>博客</small><i aria-hidden="true">→</i></a>
<a class="archive-row" href="../notes/ascend-yolo-deploy.html"><time datetime="2026-12-09">12.09</time><span>昇腾 310P / 310B：YOLO 模型转换与推理</span><small>博客</small><i aria-hidden="true">→</i></a>
</div>
</section>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES CHECKLIST / 系列检查</p><h2>所有平台都值得先问的七个问题。</h2></div></header>
<div class="panel panel-pad">
<ul class="check-list"><li>转换工具、板端 runtime、驱动和固件版本已经成对锁定。</li><li>训练侧、ONNX 侧和板端预处理完全一致。</li><li>量化校准集独立于验证集和测试集。</li><li>纯模型时延与端到端时延分别测量。</li><li>P95、温度和功耗已经纳入长稳测试。</li><li>模型文件、标签、阈值与前后处理都有版本记录。</li><li>失败场景、断流、重启和降频有明确降级策略。</li></ul>
</div>
</div>
</section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="ros2.html"><span>NEXT BOARD / 04</span><h3>无人机中间件 ROS2：把推理节点接进系统。</h3><p>节点、Topic、DDS、QoS 与机载系统集成。</p></a><a class="launch-card" href="flight-control.html"><span>CROSS BOARD / 05</span><h3>飞控与通信：让感知结果进入控制闭环。</h3><p>PX4、MAVLink、MAVROS2 与 μXRCE-DDS。</p></a></div></div></section>
{{< /rawhtml >}}
