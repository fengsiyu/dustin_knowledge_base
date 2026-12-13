+++
title = "模型边缘端部署：让模型落在一块具体的板上"
description = "模型边缘端部署板块：Jetson、RK3588、华为昇腾 310P、310B 的模型转换、推理、性能与常见坑。"
date = '2026-12-13'
draft = false
tags = ["嵌入式", "linux", "优化", "工具"]
categories = ["linux"]
weight = 30
slug = "deployment"
aliases = ["/topics/deployment.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

Jetson、RK3588、华为昇腾 310P 与 310B。记录模型转换、量化、运行时、媒体流水线、性能分析和那些只有上板才会遇到的问题。

## 内容分类

- **[博客](#博客)**：Jetson、RK3588 与昇腾平台的上板记录。
- **[学习系列](#学习系列)**：四条硬件平台的转换、量化、推理与调优路线。
- **[时间轴](#时间轴)**：按日期回看四套边缘平台的部署经验。

## 学习系列

工具链、算子支持、内存布局、精度策略和性能瓶颈各不相同。

### Jetson + TensorRT

JetPack、CUDA、TensorRT、DLA 与 DeepStream 高度耦合，适合需要 GPU 并行和成熟视频链路的场景。

- ONNX → TensorRT Engine
- FP16 / INT8 校准
- GPU / DLA 混合执行
- 功耗模式与热稳定

### RK3588 + RKNN

RKNN Toolkit2、三核 NPU、RGA 预处理与 MPP 视频解码共同构成端侧链路，重点控制 CPU 前后处理开销。

- 静态 ONNX 与校准集
- INT8 量化与多核调度
- RGA / 零拷贝流水线
- 尾延迟与降频

### Ascend 310P + CANN

310P 更强调吞吐和并行能力，部署重点在 ATC、AIPP、DVPP、ACL Runtime 与批量推理。

- ONNX → OM
- 模型编译与算子支持
- AIPP / DVPP 预处理
- 批量吞吐与内存

### Ascend 310B + CANN

310B 更关注功耗、体积和内存预算，型号字符串、CANN 版本与图优化不能直接照搬 310P。

- 型号与 CANN 版本匹配
- 内存峰值控制
- 算子回退与图优化
- 低功耗场景长稳

## 先确认工具链，再谈模型优化

| 平台 | 转换 / 运行时 | 高优先级检查 |
| --- | --- | --- |
| Jetson | ONNX → TensorRT Engine | JetPack / TensorRT / GPU 架构版本，Engine 可移植性 |
| RK3588 | ONNX → RKNN | RKNN Toolkit 与板端 runtime 匹配，RGA 预处理一致性 |
| Ascend 310P | ONNX → OM（ATC） | soc_version、AIPP、算子支持、H2D/D2H |
| Ascend 310B | ONNX → OM（ATC） | 型号字符串、CANN 版本、内存峰值与降频 |

## 博客

- **[Jetson + TensorRT：YOLO 推理部署与性能调优]({{< ref "notes/jetson-tensorrt.md" >}})**：Engine 构建、FP16 / INT8、DLA、DeepStream、功耗模式与常见坑。
- **[RK3588 + RKNN：YOLO 端侧部署完整链路]({{< ref "notes/rk3588-yolo-deploy.md" >}})**：模型转换、INT8 校准、多核 NPU、RGA 预处理与端到端性能定位。
- **[昇腾 310P / 310B：YOLO 模型转换与推理]({{< ref "notes/ascend-yolo-deploy.md" >}})**：ATC、OM、AIPP、DVPP、ACL Runtime 与平台迁移注意事项。

## 时间轴

- **2026-12-11**：[RK3588 + RKNN：YOLO 端侧部署完整链路]({{< ref "notes/rk3588-yolo-deploy.md" >}})
- **2026-12-10**：[Jetson + TensorRT：YOLO 推理部署与性能调优]({{< ref "notes/jetson-tensorrt.md" >}})
- **2026-12-09**：[昇腾 310P / 310B：YOLO 模型转换与推理]({{< ref "notes/ascend-yolo-deploy.md" >}})

## 系列检查

- 转换工具、板端 runtime、驱动和固件版本已经成对锁定。
- 训练侧、ONNX 侧和板端预处理完全一致。
- 量化校准集独立于验证集和测试集。
- 纯模型时延与端到端时延分别测量。
- P95、温度和功耗已经纳入长稳测试。
- 模型文件、标签、阈值与前后处理都有版本记录。
- 失败场景、断流、重启和降频有明确降级策略。

## 参考

- **TensorRT 文档**：https://docs.nvidia.com/deeplearning/tensorrt/
- **RKNN Toolkit2 GitHub**：https://github.com/airockchip/rknn-toolkit2
- **昇腾 CANN 文档**：https://www.hiascend.com/document
