+++
title = "模型边缘端部署：让模型落在一块具体的板上"
description = "模型边缘端部署板块：Jetson、RK3588、华为昇腾 310P、310B 的模型转换、推理、性能与常见坑。"
date = '2026-12-13'
draft = false
categories = ["边缘部署"]
tags = ["边缘部署", "jetson", "rk3588", "ascend", "学习笔记"]
weight = 30
slug = "deployment"
aliases = ["/topics/deployment.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

模型边缘端部署板块记录 Jetson、RK3588、昇腾 310P 和 310B 的模型转换、量化、运行时、媒体流水线、性能分析与稳定性问题。目标是让模型在具体硬件上可复现、可观测、可长时间运行。

每条部署路线都必须建立“训练框架 → 中间格式 → 板端模型 → Runtime”的完整转换链，并明确版本、预处理、输入输出和异常恢复策略。

## 板块范围

| 平台 | 转换与运行时 | 重点检查 |
| --- | --- | --- |
| Jetson | ONNX → TensorRT Engine | JetPack、TensorRT、GPU 架构、插件 ABI、DLA 与热稳定 |
| RK3588 | ONNX → RKNN | Toolkit2、`librknnrt`、驱动、INT8 校准、RGA 与多核 NPU |
| Ascend 310P | ONNX → OM（ATC） | CANN、`soc_version`、AIPP、DVPP、ACL Runtime 与吞吐 |
| Ascend 310B | ONNX → OM（ATC） | 型号匹配、内存峰值、算子回退、低功耗与长稳 |
| 公共指标 | 端到端时延、功耗、温度、内存 | 预处理、推理、后处理、拷贝与发布分段计时 |

## 学习系列

### Jetson 与 TensorRT

- ONNX 固定 shape 与 Engine 构建。
- FP16、INT8 校准和 calibration cache。
- GPU、DLA 与 DeepStream 视频链路。
- 功耗模式、温度、降频与长时间稳定性。

### RK3588 与 RKNN

- RKNN Toolkit2 与板端 runtime 成对锁定。
- INT8 校准集、逐通道量化和精度回归。
- MPP、RGA、多核 NPU 与低成本内存搬运。
- 断流、降频、P95 时延和恢复策略。

### Ascend 310P 与 CANN

- ATC、OM、算子支持和图优化。
- AIPP、DVPP 与 ACL Runtime。
- 批量吞吐、H2D / D2H 和内存规划。
- 310P 高吞吐场景的性能定位。

### Ascend 310B 与 CANN

- 设备型号、CANN 与 `soc_version` 匹配。
- 内存峰值、算子回退和低功耗长稳。
- 与 310P 的迁移差异和回归项。
- 设备异常、句柄回收和恢复策略。

## 博客

- **[Jetson + TensorRT：YOLO 推理部署与性能调优]({{< ref "notes/jetson-tensorrt.md" >}})**：Engine、FP16 / INT8、DLA、DeepStream、功耗与热稳定。
- **[RK3588 + RKNN：YOLO 端侧部署完整链路]({{< ref "notes/rk3588-yolo-deploy.md" >}})**：ONNX 转换、INT8 校准、多核 NPU、RGA 和端到端性能定位。
- **[昇腾 310P / 310B：YOLO 模型转换与推理]({{< ref "notes/ascend-yolo-deploy.md" >}})**：ATC、OM、AIPP、DVPP、ACL Runtime 和平台迁移差异。

## 时间轴

- **2026-12-11**：[RK3588 + RKNN：YOLO 端侧部署完整链路]({{< ref "notes/rk3588-yolo-deploy.md" >}})
- **2026-12-10**：[Jetson + TensorRT：YOLO 推理部署与性能调优]({{< ref "notes/jetson-tensorrt.md" >}})
- **2026-12-09**：[昇腾 310P / 310B：YOLO 模型转换与推理]({{< ref "notes/ascend-yolo-deploy.md" >}})

## 学习路径

- **先做环境矩阵**：记录板卡、驱动、固件、转换工具、runtime 和目标芯片型号。
- **验证纯模型**：用固定图片比较训练框架、ONNX 和板端逐输出误差。
- **再处理量化**：准备独立校准集，比较 FP16 / INT8 与完整测试集指标。
- **接入真实视频**：分段统计解码、预处理、推理、后处理、拷贝和发布耗时。
- **完成长稳测试**：记录 P50 / P95、功耗、温度、内存峰值、降频和恢复行为。

## 参考

- **TensorRT 文档**：https://docs.nvidia.com/deeplearning/tensorrt/
- **RKNN Toolkit2 GitHub**：https://github.com/airockchip/rknn-toolkit2
- **昇腾 CANN 文档**：https://www.hiascend.com/document
