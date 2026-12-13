+++
title = "检测 + 跟踪：ByteTrack 类算法部署要点"
description = "无人机视觉中的多目标跟踪部署：ByteTrack 两阶段关联、卡尔曼预测、IoU 匹配、ID 管理与边缘优化。"
date = '2026-12-06'
draft = false
tags = ["视觉", "优化", "学习笔记"]
categories = ["感知"]
weight = 20
slug = "mot-tracking"
aliases = ["/notes/mot-tracking.html"]
series = ["目标跟踪"]
externalLink = ""
toc = true
math = false
+++

## 介绍

跟踪不是给检测框换一个颜色。它依赖时间一致性、运动模型、置信度策略和坐标系稳定性。部署时最难的通常不是算法公式，而是让 ID 在平台运动、漏检和遮挡中保持合理连续。

ByteTrack 的关键洞察是：低置信度检测框并不总是噪声。被遮挡、运动模糊或处于边缘的目标会短暂掉分，但其中仍包含可用的位置线索。算法先匹配高分框，再用剩余轨迹与低分框做第二次匹配，从而减少漏检引发的轨迹断裂。

## 核心思想

```text
detections ──→ split by score ──→ high / low
                                     │      │
track predictions ───────────────────┘      │
      │                                     │
      ├─ first association (high) ──────────┘
      ├─ second association (low)
      ├─ unmatched tracks → lost pool
      └─ unmatched high detections → tentative new tracks
```

每条轨迹通常用 8 维状态描述图像空间中的边框：中心点、宽高比、高度及其速度。卡尔曼滤波负责从上一帧状态预测当前帧位置，IoU 或中心距离负责计算预测框与检测框的匹配代价。

相关性高的轨迹不会被立即删除，而是进入 lost 状态，在若干帧内继续预测；超过最大丢失时间后才移除。新轨迹也可能有激活缓冲，以避免单帧误检直接产生稳定 ID。

## 两阶段关联

- 过滤低分框，保留高分检测和低分检测两个集合。
- 对活跃轨迹做卡尔曼预测，与高分检测进行第一次匹配。
- 把未匹配轨迹与低分检测进行第二次匹配，降低遮挡导致的轨迹中断。
- 更新匹配成功的状态；未匹配轨迹进入 lost pool。
- 只从剩余高分检测中创建候选轨迹，并经过连续命中确认。

> **低分框不等于万能补丁**
>
> 如果检测器本身误检大量背景纹理，低分框会把噪声带入跟踪。先控制误检，再调整跟踪阈值，否则 ID 只会更多、更碎。

## 无人机场景差异

地面监控中的相机大多固定，而无人机平台自身在运动。此时“上一帧位置 + 图像速度”假设经常失效，尤其是转弯、俯仰或快速平移。

- **全局运动补偿（GMC）：**用特征点或光流估计相邻帧背景变换，在关联前补偿轨迹位置。
- **视角变化：**俯视时目标长宽比和尺度变化更剧烈，IoU 阈值需要重新评估。
- **小目标抖动：**1~2 像素误差就可能造成 IoU 大幅波动，可考虑中心距与尺度联合代价。
- **平台机动：**用 IMU / 飞控姿态辅助坐标变换，比单纯依靠图像运动更稳。
- **检测频率：**低帧率下预测误差累积，需要缩短丢失容忍或提高预测质量。

## 部署实现

边缘部署时应把检测、跟踪和输出频率分开设计。检测可以 15~30 FPS，轨迹预测可以更高频；发布侧只发送状态变化或固定频率摘要。

```cpp
auto dets = detector.infer(frame);
splitByScore(dets, high, low);

for (auto& track : tracks) {
  track.predict(dt);
  track.applyCameraMotion(gmc);
}

match(tracks, high, iouThreshold);
match(unmatchedTracks, low, iouThreshold);

removeExpiredTracks(maxTimeLost);
spawnTentativeTracks(unmatchedHigh);
```

- 保证检测与跟踪共用同一时间戳；跨线程时不要用“处理完成时间”代替采集时间。
- 限制每帧最大轨迹数和候选框数，避免极端场景导致 CPU 抖动。
- 按类跟踪还是跨类共享轨迹要明确。车辆与行人共用轨迹池通常没有收益。
- ID 生成、轨迹缓存和发布接口要考虑重启后的可追溯性。

## 如何评价 ID 稳定性

离线有标注时可用 MOTA、IDF1、HOTA 等指标；在线部署更需要结合业务定义监控：

| 现象 | 可能原因 | 优先检查 |
| --- | --- | --- |
| ID 频繁跳变 | 匹配阈值过严、GMC 不准 | 阈值、背景运动、检测抖动 |
| 多个目标共用一个 ID | 匹配过宽、目标交叉 | IoU 阈值、类别约束、外观特征 |
| 遮挡后大量新建 ID | 丢失池过短、低分阶段失效 | max lost、低分阈值、轨迹缓冲 |
| 静止目标 ID 反复变化 | 检测置信度抖动、NMS 不稳定 | 检测后处理与输入时序 |

对于无人机巡检，建议额外统计“单目标平均 ID 数”和“有效轨迹持续时长”。它们比总体 MOTA 更直观地反映业务可用性。

## 调参检查清单

- 检测阈值、跟踪阈值与 NMS 策略已分别调优并有记录。
- 相机运动补偿开启前后做了同序列对比。
- 时间戳来自采集端，检测与跟踪频率解耦策略明确。
- 轨迹丢失、激活、移除参数有业务含义，不是随意默认值。
- 已保存失败片段，覆盖遮挡、交叉、快速机动和边缘出入。
- 输出坐标能追溯到原图、机体或世界坐标系。

## 参考

- **ByteTrack GitHub**：https://github.com/ifzhang/ByteTrack
- **OC-SORT GitHub**：https://github.com/noahcao/OC_SORT
- **BoT-SORT GitHub**：https://github.com/NirAharon/BoT-SORT
- **Ultralytics Tracking 文档**：https://docs.ultralytics.com/modes/track/
