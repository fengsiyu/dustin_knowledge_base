+++
title = "Qwen2.5-VL：无人机视觉理解与边缘部署"
description = "面向无人机视觉的大模型工程笔记：Qwen2.5-VL 的视觉 token、注意力、开放词汇检索、LoRA 微调、量化与 RK3588 / Ascend 边缘部署检查项。"
date = "2026-12-14"
draft = false
navActive = ""
footerVariant = "article"
eyebrow = "LARGE MODEL / VISION LANGUAGE"
heroTitle = "Qwen2.5-VL：<br>无人机视觉理解与边缘部署"
lead = "大模型不是替代 YOLO，而是补上“看得懂、能追问、可开放词汇描述”的能力。真正困难的仍是把视觉 token、提示词、量化误差和尾延迟放进一条可观测的机载链路。"
read = "10 MIN READ"
heroTags = ["VLM", "Qwen2.5-VL", "Edge"]
crumbLabel = "大模型"
crumbURL = "topics/large-model.html"
crumbCurrent = "VLM / EDGE"
prevURL = "notes/ros2-px4.html"
prevKicker = "← PREVIOUS / ROS2 × PX4"
prevTitle = "飞控通信链路"
nextURL = "topics/large-model.html"
nextKicker = "NEXT / LARGE MODEL BOARD"
nextTitle = "进入大模型板块 →"
footerLead = "一句话总结："
footerNote = "把 VLM 当作受控的语义服务，而不是实时控制器的替代品；先固定输入、输出和资源上限，再谈能力扩展。"
footerTags = ["VLM", "QWEN2.5-VL", "LORA", "QUANTIZATION"]
order = 1
archiveOrder = 2
archiveCategory = "大模型"
cardCategory = "大模型 · VLM"
cardDescription = "从视觉 token、开放词汇检索和 LoRA 微调出发，建立 VLM 的量化、时延与系统集成边界。"
cardRead = "10 MIN"
cardTags = ["QWEN2.5-VL", "LORA"]
filterCategories = "llm"
cardAccent = "cool"
showToc = true
math = true
[[articleToc]]
id = "boundary"
label = "问题边界"
[[articleToc]]
id = "architecture"
label = "视觉 token 与注意力"
[[articleToc]]
id = "divide"
label = "检测、跟踪与 VLM 分工"
[[articleToc]]
id = "tuning"
label = "LoRA 微调与输出约束"
[[articleToc]]
id = "deploy"
label = "边缘量化与部署"
[[articleToc]]
id = "config"
label = "关键配置"
[[articleToc]]
id = "workflow"
label = "实施步骤"
[[articleToc]]
id = "evaluation"
label = "评测与排障"
[[articleToc]]
id = "checklist"
label = "上线检查"
[search]
order = 11
title = "Qwen2.5-VL：无人机视觉理解与边缘部署"
category = "大模型 · VLM"
description = "视觉 token、开放词汇检索、LoRA 微调、量化与 Jetson / RK3588 / 昇腾部署边界。"
tags = "Qwen2.5-VL VLM LoRA Transformer 量化 边缘推理"
date = "2026.12.14"
read = "10 MIN"
+++

在无人机任务里，检测器回答“目标在哪里”，跟踪器回答“它是不是上一帧的同一个目标”，视觉语言模型更适合回答“画面里发生了什么、目标与周围环境是什么关系、能否按自然语言给出结构化结果”。三者是互补关系，不应只用一个模型承担全部职责。

## 问题边界 {#boundary}

### 适用场景

- 无人机关键帧复核、开放词汇目标检索、场景描述与自然语言查询。
- 检测与跟踪链路已经稳定，需要补充语义理解和结构化输出。
- 允许秒级或百毫秒级响应，不要求 VLM 逐帧进入 30 FPS 控制闭环。

### 运行环境

- x86 GPU 用于浮点基线、提示词与微调实验。
- Jetson、RK3588、Ascend 310P / 310B 分别建立板端运行矩阵。
- 检测器、跟踪器、ROS2 和 VLM 服务的时间戳、图像尺寸与输出 schema 必须版本化。

| 项目 | 本文约定 |
| --- | --- |
| 任务 | 无人机图像理解、开放词汇目标检索、场景描述与结构化输出 |
| 候选模型 | Qwen2.5-VL 系列；实际尺寸与精度以本地权重和许可证为准 |
| 部署平台 | x86 GPU 基线；Jetson、RK3588、Ascend 310P / 310B 需分别验证算子与内存 |
| 输入 | 固定分辨率图像或视频关键帧、提示词、可选检测框或历史轨迹 |
| 输出 | JSON、标签、区域描述、告警文本或供下游规则消费的结构化字段 |
| 评价指标 | 任务准确率、JSON 合法率、开放词汇召回、首 token 时延、完整响应 P95、显存峰值 |
{.data-table}

VLM 的响应并非天然实时。若业务要求 30 FPS 的框级结果，仍应让轻量检测器承担主链路，把 VLM 放在关键帧复核、语义检索或人机交互层。

## 视觉 token 与注意力 {#architecture}

视觉编码器把图像切成 patch，再通过投影层映射到语言模型可接收的 token 空间。语言侧与视觉 token 共用注意力计算，因此图像分辨率、patch 数和上下文长度会直接决定计算量与显存占用。

$$
        \mathrm{Attention}(Q,K,V)
        =\mathrm{softmax}\!\left(\frac{QK^{\top}}{\sqrt{d_k}}\right)V
        $$

| 符号 | 含义 | 部署影响 |
| --- | --- | --- |
| $Q,K,V$ | 查询、键、值矩阵 | 序列越长，注意力矩阵越大 |
| $d_k$ | 键向量维度 | 缩放项影响数值稳定性 |
| $L$ | 视觉与文本 token 总长度 | 决定 KV Cache 与首 token 时延 |
{.data-table .math-symbols}

设视觉 token 数为 $N_v$、文本 token 数为 $N_t$，则总序列长度约为 $L=N_v+N_t$。提高输入分辨率能改善小目标识别，但 token 数并非总是线性增长，实际切块策略必须按模型处理器核对。

## 检测、跟踪与 VLM 分工 {#divide}

开放词汇能力可以通过视觉嵌入相似度理解。将文本提示和图像区域分别编码，再比较余弦相似度：

$$
        s_i=\frac{\langle f_I(\mathrm{ROI}_i),f_T(t)\rangle}
        {\|f_I(\mathrm{ROI}_i)\|_2\|f_T(t)\|_2}
        $$

| 符号 | 含义 | 工程说明 |
| --- | --- | --- |
| $f_I$ | 图像区域编码器 | ROI 裁切必须与检测框坐标一致 |
| $f_T$ | 文本编码器 | 同义词与提示模板会影响排序 |
| $s_i$ | 区域与文本的相似度 | 阈值必须在独立验证集上标定 |
{.data-table .math-symbols}

- <strong>YOLO：</strong>固定类别、低延迟、逐帧输出，作为定位与跟踪主链路。
- <strong>跟踪器：</strong>维护 ID、轨迹状态与时间连续性，不依赖大模型逐帧推理。
- <strong>VLM：</strong>处理开放词汇、关系判断、关键帧复核和自然语言交互。
- <strong>调度器：</strong>按事件触发 VLM，例如新目标出现、跟踪置信度下降或人工提问。

不要让 VLM 的自由文本直接进入飞控。应经过 JSON Schema 校验、白名单映射和业务规则，再转成 ROS2 消息或控制建议。

## LoRA 微调与输出约束 {#tuning}

机载场景常需要补充新型目标、任务术语和固定 JSON 格式。参数高效微调只更新低秩增量，而不是复制整套权重：

$$
        W'=W+\frac{\alpha}{r}BA,\qquad
        A\in\mathbb{R}^{r\times d},\quad B\in\mathbb{R}^{k\times r}
        $$

| 符号 | 含义 | 调参提示 |
| --- | --- | --- |
| $W$ | 原始线性层权重 | 保持冻结，便于回滚 |
| $A,B$ | 低秩适配矩阵 | 秩 $r$ 越大表达能力越强、成本越高 |
| $\alpha$ | 缩放系数 | 与学习率联合验证 |
{.data-table .math-symbols}

训练样本应覆盖真实航拍视角、天气、尺度变化和目标—背景关系。输出格式用固定 schema、拒答模板和合法字段枚举约束；评测时同时记录语义正确率和 JSON 解析成功率。

## 边缘量化与部署 {#deploy}

大模型边缘部署的量化链路与检测模型相同，但语言模型对异常值、激活分布与 KV Cache 更敏感。对称量化可写成：

$$
        s=\frac{\max |x|}{127},\qquad
        q=\mathrm{clamp}\!\left(\mathrm{round}\!\left(\frac{x}{s}\right),-127,127\right),
        \qquad \hat{x}=sq
        $$

| 符号 | 含义 | 误差来源 |
| --- | --- | --- |
| $s$ | 量化 scale | 校准集分布偏移会放大误差 |
| $q$ | INT8 整数 | 饱和截断与舍入 |
| $\hat{x}$ | 反量化结果 | 与原始浮点结果逐层对照 |
{.data-table .math-symbols}

- <strong>Jetson：</strong>先测视觉编码器、语言模型和 KV Cache 的显存峰值，再决定 TensorRT / 框架内推理的切分。
- <strong>RK3588：</strong>优先确认视觉主干与关键算子的支持情况；语言模型可考虑多次小块推理或外置算力。
- <strong>Ascend 310P / 310B：</strong>核对 CANN、OM 与动态 shape 支持，分别测量首 token 与后续 token 时延。
- <strong>通用：</strong>固定最长输入、图像分辨率与输出 token 上限，避免极端请求拖垮实时链路。

## 关键配置 {#config}

### 任务与输出契约

| 参数 | 示例 | 说明 |
| --- | --- | --- |
| `image_size` | `1024 × 1024` | 固定关键帧输入，避免运行时重规划 |
| `max_context_tokens` | `8192` | 视觉 token、提示词和历史上下文的总上限 |
| `max_output_tokens` | `512` | 限制长回复与 KV Cache 增长 |
| `concurrency` | `1` 至 `2` | 按尾延迟和显存峰值设置 |
| `output_schema` | `detection_summary_v1` | 所有输出必须通过 schema 校验 |
{.data-table}

### 调度与降级

| 策略 | 触发条件 | 降级行为 |
| --- | --- | --- |
| 关键帧触发 | 固定间隔或场景切换 | 仅处理最新帧，丢弃积压 |
| 事件触发 | 新目标、跟踪置信度下降 | 限制同一事件重复请求 |
| 超时降级 | 首 token 或完整响应超时 | 返回检测器结果与错误状态 |
| 资源降级 | 显存或温度超过阈值 | 降低分辨率、输出长度或并发 |
{.data-table}

## 实施步骤 {#workflow}

1. <strong>建立浮点基线：</strong>固定图像、提示词、输出长度和任务评测集，先确认语义结果与 JSON 合法率。
2. <strong>接入关键帧调度：</strong>只把最新关键帧送入 VLM，避免队列无限堆积。
3. <strong>完成任务适配：</strong>用 LoRA、提示模板和 schema 约束补充领域术语与固定字段。
4. <strong>执行量化回归：</strong>比较浮点、量化和板端模型的语义准确率、JSON 合法率和资源曲线。
5. <strong>做长稳与降级测试：</strong>覆盖超时、显存增长、温度升高、模型加载失败和重复事件。

## 评测与排障 {#evaluation}

| 现象 | 优先检查 | 修复方向 |
| --- | --- | --- |
| 视觉回答泛化但定位不准 | 输入分辨率、ROI 坐标与裁切顺序 | 把定位交给检测器，VLM 只做语义复核 |
| JSON 偶发不合法 | 提示模板、结束符与后处理 | schema 校验、受限解码与失败重试 |
| 首 token 很慢 | 视觉 token 数、prefill 与模型加载 | 降分辨率、缓存权重、限制并发 |
| 长回复后显存增长 | KV Cache、历史对话与 batch | 限制上下文、定期清空会话 |
| 量化后指令遵循下降 | 激活异常值、敏感层与校准集 | 混合精度、保留关键层为 FP16 |
{.data-table}

建议同时保留浮点基线、量化模型和板端 OM / engine 三组输出，用同一批图像与提示词比较语义结果、JSON 合法率和资源曲线。

## 上线检查 {#checklist}

- VLM 只处理关键帧或事件，主检测与跟踪链路不被阻塞。
- 输入分辨率、最长上下文、输出 token 和并发数都有硬上限。
- 提示词、模型版本、量化配置和 schema 已纳入版本管理。
- 开放词汇阈值来自独立验证集，不直接沿用检测器阈值。
- 首 token、完整响应 P95、显存峰值和温度均有记录。
- VLM 输出经过 schema 校验与白名单转换后才进入 ROS2 / 飞控链路。
{.check-list}
