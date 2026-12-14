+++
title = "大模型：让视觉感知理解开放世界"
description = "大模型知识板块：Transformer、视觉语言模型、开放词汇检测、LoRA 微调、量化与 Jetson / RK3588 / 昇腾边缘推理。"
date = '2026-12-14'
draft = false
categories = ["大模型"]
tags = ["大模型", "vlm", "transformer", "模型推理", "学习笔记"]
weight = 60
slug = "large-model"
aliases = ["/topics/large-model.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

大模型板块记录 Transformer、视觉语言模型与生成式模型在无人机视觉中的工程边界。重点不是追逐最大参数规模，而是理解视觉 token、上下文、微调数据、量化误差和边缘资源之间的关系。

检测器负责定位，跟踪器负责身份连续性，VLM 负责开放词汇理解、关系判断与结构化表达。多条链路协同，才能把“大模型能力”变成可观测、可降级、可部署的机载服务。

## 板块范围

| 范围 | 主要内容 | 输出标准 |
| --- | --- | --- |
| 基础与架构 | Transformer、注意力、Tokenizer、ViT、视觉投影 | 说明序列长度、复杂度与模型边界 |
| 训练与适配 | SFT、LoRA、偏好对齐、指令数据与拒答 | 固定基座、数据版本和评测集 |
| 无人机视觉理解 | 开放词汇检索、场景描述、目标关系、关键帧 | 把 VLM 放在受控的语义服务层 |
| 边缘推理 | 量化、KV Cache、动态 shape、并发与降级 | 报告首 token、P95、显存、温度和失败率 |
| 系统集成 | JSON Schema、ROS2 消息、事件调度与安全规则 | 自由文本不直接进入飞控控制链路 |

## 学习系列

### 基础与架构

- Transformer 与自注意力计算。
- Tokenizer、位置编码和上下文长度。
- ViT、CLIP 与视觉语言投影层。
- Qwen2.5-VL 等模型的输入输出结构。

### 训练与适配

- 指令数据、图像问答与区域标注。
- SFT、LoRA 与参数高效微调。
- 偏好对齐、拒答模板和格式约束。
- 语义准确率、JSON 合法率和开放词汇召回。

### 无人机视觉理解

- 开放词汇目标检索与相似度阈值。
- 关键帧选择、轨迹上下文和多图输入。
- 检测、跟踪和 VLM 的事件调度。
- 结构化输出与下游规则消费。

### 边缘推理与部署

- FP16、INT8、混合精度和敏感层保护。
- KV Cache、prefill、首 token 与完整响应时延。
- Jetson、RK3588、Ascend 310P / 310B 的算子与内存差异。
- 并发上限、异常重试、降级与长时间稳定性。

## 博客

- **[Qwen2.5-VL：无人机视觉理解与边缘部署]({{< ref "notes/llm-vlm-uav.md" >}})**：视觉 token、开放词汇检索、LoRA、量化与板端部署检查项。
- **VLM 数据、评测与提示词专题**：后续补充关键帧调度、JSON 输出和量化误差实验。

## 时间轴

- **2026-12-14**：[Qwen2.5-VL：无人机视觉理解与边缘部署]({{< ref "notes/llm-vlm-uav.md" >}})

## 学习路径

- **先建立结构认知**：理解视觉 token、上下文长度与注意力复杂度。
- **跑通浮点基线**：在 x86 GPU 上固定图像、提示词、输出长度与评价集。
- **接入检测和跟踪**：仅对关键帧或事件调用 VLM，保留主链路实时性。
- **做任务适配**：用 LoRA 和 schema 约束补足领域术语与固定输出。
- **完成边缘验证**：分别测量首 token、完整响应 P95、显存、温度与降级行为。

## 参考

- **Qwen2.5-VL GitHub**：https://github.com/QwenLM/Qwen2.5-VL
- **Transformers 文档**：https://huggingface.co/docs/transformers/
- **vLLM 文档**：https://docs.vllm.ai/
