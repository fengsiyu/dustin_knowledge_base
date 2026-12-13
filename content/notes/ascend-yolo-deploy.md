+++
title = "昇腾 310P / 310B：YOLO 模型转换与推理"
description = "华为昇腾 310P、310B 上的 YOLO 部署笔记：ATC、OM、AIPP、DVPP、ACL Runtime、精度验证与性能分析。"
date = '2026-12-09'
draft = false
tags = ["嵌入式", "linux", "视觉", "优化"]
categories = ["linux"]
weight = 50
slug = "ascend-yolo-deploy"
aliases = ["/notes/ascend-yolo-deploy.html"]
series = ["边缘部署"]
externalLink = ""
toc = true
math = false
+++

## 介绍

在 Ascend 上部署 YOLO，核心是让 ONNX 图的语义、ATC 编译配置、数据预处理和运行时输入完全一致。310P 与 310B 共享 CANN 工具链，但算力、内存与算子支持存在差异，不能只替换 soc_version 就认为迁移完成。

昇腾部署经常被压缩成一句“用 ATC 转 OM”，但真正影响结果的是四个边界：模型边界、预处理边界、内存边界和设备边界。只要其中一处与训练侧不一致，就可能出现检测框整体偏移、类别错乱或性能远低于预期。

## 先分清各层职责

| 层级 | 常见组件 | 主要职责 |
| --- | --- | --- |
| 模型编译 | ATC | ONNX / Caffe → OM，完成图优化、算子映射与编译 |
| 媒体处理 | DVPP | 硬件解码、裁剪、缩放、格式转换 |
| 推理运行时 | ACL / pyACL | 设备、上下文、模型、输入输出内存与执行 |
| 性能工具 | ais_bench / msprof | 吞吐、时延、算子耗时与数据搬运分析 |
| 系统管理 | npu-smi | 设备状态、温度、功耗、显存与进程信息 |

310P 常见于更高吞吐的卡式或边缘设备，310B 更强调低功耗和小体积。两者的软件接口相似，但模型支持矩阵、内存预算和并行能力不同。迁移前先确认目标设备的 CANN 版本、固件版本和 `soc_version`。

> **版本优先于经验值**
>
> 不要凭记忆写死 `Ascend310B1` 或 `Ascend310B4` 等型号。以设备上 `npu-smi info`、产品文档和当前 CANN 版本支持矩阵为准。型号字符串错误会导致编译或加载失败。

## ONNX → OM

先从框架导出静态 shape 的 ONNX，并在 CPU / GPU 侧用固定输入做一次数值对照。小模型可以先用 `onnxsim` 简化，但要复查输出节点名称和张量布局，避免后处理依赖被优化掉。

```bash
atc \
  --model=yolov8n.onnx \
  --framework=5 \
  --output=yolov8n_310p \
  --soc_version=Ascend310P3 \
  --input_format=NCHW \
  --input_shape="images:1,3,640,640" \
  --precision_mode=allow_mix_precision \
  --insert_op_conf=aipp_yuv.cfg
```

上面的 `Ascend310P3` 只对应 310P 的常见目标平台。310B 必须换成当前版本支持的型号字符串。首次转换建议先不加 AIPP，用 FP32 输入验证模型本身，再逐步加入预处理和精度选项。

- **动态 shape：**能在编译期固定就固定，动态分辨率通常增加重编译和内存规划成本。
- **batch：**先测 batch=1 的真实时延，再评估 batch 能否提高吞吐；不要把吞吐提升误当作实时性改善。
- **算子：**关注不支持算子如何被拆解、回退或融合，必要时修改导出方式。
- **输出：**记录每个输出张量的 shape、dtype 与内存布局，后处理按该约定实现。

### AIPP 的适用边界

AIPP 可以把图像格式转换和归一化前移到模型入口，例如从 YUV420SP 转 RGB 并完成均值、方差缩放。它适合稳定、固定的预处理；如果业务还需要复杂的几何变换或多尺度裁切，仍应先整理外部媒体流水线。

```text
aipp_op {
  aipp_mode: static
  input_format: YUV420SP_U8
  csc_switch: true
  rbuv_swap_switch: false
  mean_chn_0: 0
  mean_chn_1: 0
  mean_chn_2: 0
  var_reci_chn_0: 0.0039215686
  var_reci_chn_1: 0.0039215686
  var_reci_chn_2: 0.0039215686
}
```

使用 AIPP 后，送入运行时的数据不再是普通 RGB uint8，而是 AIPP 约定的 YUV 输入。应用层必须同步调整输入尺寸、步长、内存地址和格式，否则最常见的结果就是“模型能跑，但检测全错”。

## 运行时链路

集成到自有程序时，用 ACL C/C++ 管理设备上下文、模型描述、输入输出 dataset 和 stream。Python 更适合快速验证，长时间运行、多线程与零拷贝仍需回到 C++。

```text
aclInit()
aclrtSetDevice()
aclrtCreateContext()
aclmdlLoadFromFile()        # 加载 .om
aclmdlCreateDesc()
aclmdlGetInputDesc()/GetOutputDesc()
aclrtMalloc()               # 输入/输出 device 内存
aclrtMemcpy()               # H2D
aclmdlExecute()             # 或异步 stream 版本
aclrtMemcpy()               # D2H
aclmdlDestroyDesc()
aclmdlUnload()
aclrtDestroyContext()
```

无人机视频场景应尽量让媒体处理、推理和后续消费处在可控的异步流水线中。注意每个模型的输入内存对齐要求；DVPP 输出往往有对齐后的宽高和 stride，不能直接按逻辑宽高解释。

## 精度与布局

先区分两种“精度问题”：模型数值本身不一致，或后处理解释错误。验证顺序建议如下：

- 固定一张图，比较 ONNX 与 OM 的每个输出张量最大值、均值、前若干个元素。
- 确认通道顺序、归一化方式、NCHW / NHWC、输出是否做了 transpose。
- 再检查 letterbox、anchor 或 DFL 解码、类别索引和 NMS。
- 最后比较混合精度、AIPP 与不同 batch 配置下的差异。

> **常见误解**
>
> “310B 上某个算子不支持”不一定意味着模型不能用，也可能是该算子被拆成多个算子后改变了数值或性能。查看 ATC 日志和优化后的图，比反复改后处理更有效。

## 性能分析

先用 `ais_bench` 测纯模型吞吐与时延，再用应用内埋点测端到端。两者之间的差异，就是解码、预处理、内存拷贝、后处理与调度的成本。

```bash
npu-smi info
ais_bench -model yolov8n_310p.om -input input.bin -output output.bin
msprof --application="./infer_app" --output=./profile

# 同时记录：设备温度、功耗、频率、H2D/D2H 和 P95 时延
```

- 批量提高吞吐，但会增加排队延迟；飞控闭环更关心尾延迟。
- 检查输出拷贝是否成为瓶颈，尤其是多路视频同时运行时。
- 310B 上优先控制内存峰值，模型、DVPP buffer 和线程栈都要计入预算。
- 量化或混合精度优化后必须重新跑完整精度回归，不只跑单张样例。

## 排障顺序

- **转换失败：**先看 ONNX 合法性与算子支持，再确认 `soc_version` 与 CANN 版本。
- **加载失败：**核对 OM 是否由目标设备同一大版本工具链生成，检查设备、驱动和权限。
- **输出错位：**逐张量比对 shape / dtype / layout，检查 AIPP 或归一化是否被重复执行。
- **精度下降：**退回纯 FP32 / 不启用 AIPP，定位问题发生在哪一层。
- **速度异常：**区分纯模型时延与端到端时延，再看 H2D、D2H、对齐、调度和降频。
- **长稳异常：**监控温度、显存、进程句柄和异常重连策略。

## 参考

- **昇腾 CANN 文档**：https://www.hiascend.com/document
- **昇腾样例仓库**：https://gitee.com/ascend/samples
- **ATC 模型转换文档**：https://www.hiascend.com/document
