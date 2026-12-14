+++
title = "时间轴"
description = "按年份回看无人机视觉感知知识库的全部技术博客，并进入七个板块各自的内容时间线。"
date = '2026-12-13'
draft = false
categories = ["其他"]
tags = ["学习笔记", "工具"]
weight = 1
slug = "archive"
aliases = ["/archive/index.html"]
series = []
externalLink = ""
toc = true
math = false
+++

## 介绍

时间轴按发布时间回看全部技术博客，串联相机与光电吊舱、激光雷达输入、YOLO 训练、点云三维感知、目标跟踪、边缘部署、ROS2 / PX4 通信以及视觉语言模型实践。每个技术板块内另有一条独立时间线，只收录该方向的内容。

时间轴以文章 Front Matter 的 `date` 为准，不按最近修改时间排序。新增文章时，需要同步更新全站时间轴和对应板块页。

## 正文主题

### 2026

- **2026-12-14**：[单目与双目相机：成像模型、标定与深度计算]({{< ref "notes/camera-depth-calibration.md" >}})
- **2026-12-14**：[Qwen2.5-VL：无人机视觉理解与边缘部署]({{< ref "notes/llm-vlm-uav.md" >}})
- **2026-12-13**：[双光与三光吊舱：可见光、红外与激光测距]({{< ref "notes/eo-ir-laser-pod.md" >}})
- **2026-12-12**：[激光雷达与面阵激光：从点到面的三维感知]({{< ref "notes/lidar-area-array.md" >}})
- **2026-12-11**：[RK3588 + RKNN：YOLO 端侧部署完整链路]({{< ref "notes/rk3588-yolo-deploy.md" >}})
- **2026-12-10**：[Jetson + TensorRT：YOLO 推理部署与性能调优]({{< ref "notes/jetson-tensorrt.md" >}})
- **2026-12-09**：[昇腾 310P / 310B：YOLO 模型转换与推理]({{< ref "notes/ascend-yolo-deploy.md" >}})
- **2026-12-08**：[YOLO 训练：从数据集到可部署模型]({{< ref "notes/yolo-training.md" >}})
- **2026-12-06**：[检测 + 跟踪：ByteTrack 类算法部署要点]({{< ref "notes/mot-tracking.md" >}})
- **2026-12-04**：[点云三维目标识别：从体素到 BEV]({{< ref "notes/pointcloud-3d.md" >}})
- **2026-12-02**：[ROS2 × PX4：MAVROS2 与 μXRCE-DDS 怎么选]({{< ref "notes/ros2-px4.md" >}})

## 导航

- **目标检测时间轴**：[目标检测板块]({{< ref "topics/detection.md" >}})。
- **目标跟踪时间轴**：[目标跟踪板块]({{< ref "topics/tracking.md" >}})。
- **边缘部署时间轴**：[模型边缘端部署板块]({{< ref "topics/deployment.md" >}})。
- **ROS2 时间轴**：[ROS2 板块]({{< ref "topics/ros2.md" >}})。
- **飞控通信时间轴**：[飞控与通信板块]({{< ref "topics/flight-control.md" >}})。
- **大模型时间轴**：[大模型板块]({{< ref "topics/large-model.md" >}})。
- **传感器时间轴**：[传感器板块]({{< ref "topics/sensors.md" >}})。
- **学习系列总览**：[按七个板块查看 28 条学习线]({{< ref "series/_index.md" >}})。

## 参考

- **Hugo 内容组织**：https://gohugo.io/content-management/
- **GitHub Pages 文档**：https://docs.github.com/pages
