+++
title = "大模型"
description = "大模型知识板块：视觉语言模型、Transformer、开放词汇检测、LoRA 微调、量化与 Jetson / RK3588 / 昇腾边缘推理。"
date = "2026-12-14"
draft = false
navActive = ""
footerVariant = "boards"
[search]
order = 9
title = "大模型 / Large Models"
category = "知识板块"
description = "Transformer、视觉语言模型、开放词汇感知、LoRA 与边缘推理。"
tags = "大模型 VLM Transformer Qwen2.5-VL LoRA 量化 边缘推理"
date = "2026.12.14"
read = "BOARD 06"
+++

{{< rawhtml >}}
<section class="page-hero"><div class="shell page-hero-grid">
<div><p class="eyebrow">BOARD 06 / LARGE MODELS</p><h1>大模型：<br/>让视觉感知理解开放世界。</h1><p>围绕 Transformer、视觉语言模型、开放词汇感知、LoRA 微调与边缘推理，建立从模型能力到机载系统的工程边界。</p></div>
<div class="page-counter"><strong>06</strong>BOARD / 06<br/>1 篇博客 · 4 个系列</div>
</div></section>

<section aria-label="大模型代表图" class="board-visual-section">
<div class="shell">
<figure class="board-visual">
<img alt="大模型代表图：视觉编码器、注意力层与结构化输出" class="board-image board-image-dark" height="440" src="../assets/images/boards/large-model-dark.svg" width="1200"/>
<img alt="大模型代表图：视觉编码器、注意力层与结构化输出" class="board-image board-image-light" height="440" src="../assets/images/boards/large-model-light.svg" width="1200"/>
<figcaption><span>大模型 · 视觉编码、Token 注意力与结构化输出</span><span>LIGHT / DARK ADAPTIVE</span></figcaption>
</figure>
</div>
</section>

<section class="section board-directory"><div class="shell">
<nav aria-label="大模型内容分类" class="board-lanes">
<a class="board-lane" href="#blog"><span class="board-lane-index">01 / BLOG</span><div><h2>博客</h2><p>VLM、开放词汇检索与边缘部署实践。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
<a class="board-lane" href="#series"><span class="board-lane-index">02 / SERIES</span><div><h2>学习系列</h2><p>基础架构、训练适配、视觉理解与边缘部署四条学习线。</p></div><span class="board-lane-meta">4 个系列 <b>↘</b></span></a>
<a class="board-lane" href="#timeline"><span class="board-lane-index">03 / TIMELINE</span><div><h2>时间轴</h2><p>按日期回看大模型与视觉语言模型的学习记录。</p></div><span class="board-lane-meta">1 篇 <b>↘</b></span></a>
</nav>
</div></section>

<section class="section" id="series"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">LEARNING SERIES / 学习系列</p><h2>先理解 token 与注意力，再谈机载能力。</h2><p>模型能力、提示词、数据、量化和系统调度共同决定 VLM 在无人机上是否可用。</p></div></header>
<div class="stack-grid">
<div class="stack-card"><span>01 / ARCHITECTURE</span><h3>基础与架构</h3><ul><li>Transformer 与注意力</li><li>Tokenizer 与上下文长度</li><li>ViT / CLIP / 视觉投影</li><li>Qwen2.5-VL 模型结构</li></ul></div>
<div class="stack-card"><span>02 / TRAINING</span><h3>训练与适配</h3><ul><li>SFT 与指令数据</li><li>LoRA / 参数高效微调</li><li>偏好对齐与拒答</li><li>结构化输出与评测</li></ul></div>
<div class="stack-card"><span>03 / UAV VISION</span><h3>无人机视觉理解</h3><ul><li>开放词汇检测与检索</li><li>目标关系与场景描述</li><li>关键帧与轨迹上下文</li><li>检测、跟踪、VLM 协同</li></ul></div>
<div class="stack-card"><span>04 / EDGE</span><h3>边缘推理与部署</h3><ul><li>INT8 / FP16 与混合精度</li><li>KV Cache 与首 token</li><li>Jetson / Ascend / RK3588</li><li>并发、降级与长稳</li></ul></div>
</div>
</div></section>

<section class="section section-tight" id="blog"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">BLOG / 板块博客</p><h2>从 VLM 能力边界开始。</h2><p>先建立可观测的输入、输出与资源约束，再把视觉语言模型接入无人机任务。</p></div><a class="text-link" href="../notes/index.html">全部博客 <span>→</span></a></header>
<div class="note-grid">
<article class="note-card"><div class="note-card-top"><span class="category">大模型 · VLM</span><span>10 MIN</span></div><h3><a href="../notes/llm-vlm-uav.html">Qwen2.5-VL：无人机视觉理解与边缘部署</a></h3><p>视觉 token、注意力、开放词汇检索、LoRA、量化与板端部署检查项。</p><footer><span class="tag">QWEN2.5-VL</span><span class="tag">LORA</span><span class="tag">EDGE</span><span class="card-arrow">→</span></footer></article>
<article class="note-card"><div class="note-card-top"><span class="category">持续补充</span><span>ROADMAP</span></div><h3>视觉语言模型的数据、评测与提示词专题</h3><p>后续补充开放词汇基准、JSON 输出、关键帧调度、量化误差和板端时延实验。</p><footer><span class="tag">VLM</span><span class="tag">PROMPT</span><span class="tag">EVALUATION</span><span class="card-arrow">·</span></footer></article>
</div>
</div></section>

<section class="section section-tight" id="timeline"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">TIMELINE / 板块时间轴</p><h2>大模型方向的内容时间线。</h2><p>围绕 Transformer、视觉语言模型、微调和边缘推理，按日期回看这一板块的实践记录。</p></div><a class="text-link" href="../archive/index.html">全站时间轴 <span>→</span></a></header>
<div class="archive-list board-archive"><section aria-labelledby="large-model-timeline-year" class="archive-year"><h2 id="large-model-timeline-year">2026</h2><div class="archive-rows"><a class="archive-row" href="../notes/llm-vlm-uav.html"><time datetime="2026-12-14">12.14</time><span>Qwen2.5-VL：无人机视觉理解与边缘部署</span><small>博客</small><i aria-hidden="true">→</i></a></div></section></div>
</div></section>

<section class="section section-tight"><div class="shell">
<header class="section-heading"><div><p class="eyebrow">SERIES CHECK / 系列检查</p><h2>先定义输出契约，再扩展模型能力。</h2></div></header>
<div class="panel panel-pad"><ul class="check-list"><li>检测与跟踪主链路不被 VLM 推理阻塞。</li><li>输入分辨率、最长上下文、输出 token 和并发数都有硬上限。</li><li>提示词、权重、量化配置和 JSON schema 已版本化。</li><li>开放词汇阈值来自独立验证集。</li><li>首 token、完整响应 P95、显存、温度和失败率可观测。</li><li>模型输出经过 schema 校验与白名单转换后才进入 ROS2 / 飞控链路。</li></ul></div>
</div></section>

<section class="section section-tight"><div class="shell"><div class="launch-grid"><a class="launch-card" href="flight-control.html"><span>PREVIOUS BOARD / 05</span><h3>飞控与通信：让算法结果进入控制闭环。</h3><p>PX4、MAVLink、MAVROS2、μXRCE-DDS 与安全边界。</p></a><a class="launch-card" href="../notes/llm-vlm-uav.html"><span>START READING</span><h3>从 Qwen2.5-VL 的能力边界与资源预算开始。</h3><p>先固定输入输出契约，再选择微调与边缘部署路径。</p></a></div></div></section>
{{< /rawhtml >}}
