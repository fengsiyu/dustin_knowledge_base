+++
title = "关于"
description = "关于这个无人机感知与边缘 AI 知识库：传感器、目标检测、目标跟踪、Jetson / RK3588 / 昇腾边缘部署、ROS2 与 PX4 飞控通信。"
date = "2026-12-14"
draft = false
navActive = "about"
footerVariant = "article"
+++

{{< rawhtml >}}
<section class="page-hero">
<div class="shell page-hero-grid">
<div>
<p class="eyebrow">ABOUT / 关于</p>
<h1>记录那些<br/>“终于跑通”的瞬间。</h1>
<p>这是一名从事无人机感知与边缘 AI 部署的工程师的个人知识库。这里沉淀的不只是结论，还有从算法到设备、从单帧到系统、从现象到原因的工程路径。</p>
</div>
<div class="page-counter"><strong>01</strong>个长期主题<br/>无人机视觉感知</div>
</div>
</section>

<section class="section">
<div class="shell page-grid">
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">THE QUESTION</p>
<h2>为什么做这个知识库？</h2>
<p>算法资料很多，但真正落到 RK3588、昇腾 310P / 310B 上，问题往往变成另一套：模型为什么掉点？时延究竟花在哪里？跟踪 ID 为什么跳？坐标系到底转了几次？</p>
<p>这里尝试把“论文里的方法”和“设备上的结果”放在一起，保留中间那些容易被省略的约束、失败和检查项。</p>
</article>
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">THE PRINCIPLE</p>
<h2>三条写作原则。</h2>
<ul class="check-list">
<li>先界定问题与系统边界，再讲模型和工具。</li>
<li>能验证的地方给出链路、指标或最小复现步骤。</li>
<li>不确定的版本、参数与硬件差异明确标注，不伪造结论。</li>
</ul>
</article>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading" data-reveal=""><div><p class="eyebrow">FOCUS / 关注方向</p><h2>围绕无人机感知的七个长期板块。</h2></div></header>
<div class="matrix" data-reveal="">
<a class="matrix-row" href="../topics/sensors.html"><span class="matrix-index">01</span><h3>传感器</h3><p>单目 / 双目相机、双光与三光吊舱、激光雷达、面阵激光、标定与同步。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/detection.html"><span class="matrix-index">02</span><h3>目标检测</h3><p>常用检测模型、模型训练、算法实践与新算法学习。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/tracking.html"><span class="matrix-index">03</span><h3>目标跟踪</h3><p>常用跟踪算法、跟踪模型与训练、实践与新方法。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/deployment.html"><span class="matrix-index">04</span><h3>模型边缘端部署</h3><p>Jetson、RK3588、昇腾 310P 与 310B 的工具链和坑。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/ros2.html"><span class="matrix-index">05</span><h3>无人机中间件 ROS2</h3><p>节点、DDS、QoS、launch 与机载系统集成。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/flight-control.html"><span class="matrix-index">06</span><h3>飞控与通信</h3><p>PX4、飞控与智控通信、MAVLink、μXRCE-DDS 与无人机链路。</p><span class="matrix-arrow">→</span></a>
<a class="matrix-row" href="../topics/large-model.html"><span class="matrix-index">07</span><h3>大模型</h3><p>Transformer、视觉语言模型、开放词汇感知、LoRA 与边缘推理。</p><span class="matrix-arrow">→</span></a>
</div>
</div>
</section>

<section class="section">
<div class="shell">
<div class="launch-grid">
<a class="launch-card" data-reveal="" href="../notes/index.html">
<span>READ / KNOWLEDGE BASE</span>
<h3>从具体问题开始，浏览当前全部专题。</h3>
<p>搜索相机、吊舱、激光雷达、检测、跟踪、Jetson、RKNN、Ascend、ROS2 或 PX4。</p>
</a>
<a class="launch-card" data-reveal="" href="../map/index.html">
<span>EXPLORE / TECHNOLOGY MAP</span>
<h3>沿着系统链路，理解知识之间的连接。</h3>
<p>从传感器输入到飞控控制，建立一张完整的工程地图。</p>
</a>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<div class="panel panel-pad" data-reveal="">
<p class="eyebrow">NOW / 当前状态</p>
<h2>正在构建：可复现的部署实验。</h2>
<p>下一阶段会补充模型转换脚本、最小推理 Demo、性能对照表、ROS2 launch 与实验日志。知识库会保持纯静态结构，便于长期维护和直接部署到 GitHub Pages。</p>
</div>
</div>
</section>
{{< /rawhtml >}}
