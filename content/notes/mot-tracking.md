+++
title = "检测 + 跟踪：ByteTrack 类算法部署要点"
description = "无人机视觉中的多目标跟踪部署：ByteTrack 两阶段关联、卡尔曼预测、IoU 匹配、ID 管理与边缘优化。"
date = "2026-12-06"
draft = false
navActive = "tracking"
footerVariant = "article"
eyebrow = "OBJECT TRACKING / MOT"
heroTitle = "检测 + 跟踪：<br>ByteTrack 类算法部署要点"
lead = "跟踪不是给检测框换一个颜色。它依赖时间一致性、运动模型、置信度策略和坐标系稳定性。部署时最难的通常不是算法公式，而是让 ID 在平台运动、漏检和遮挡中保持合理连续。"
read = "7 MIN READ"
heroTags = ["ByteTrack", "MOT", "Kalman"]
crumbLabel = "目标跟踪"
crumbURL = "topics/tracking.html"
crumbCurrent = "ByteTrack / MOT"
prevURL = "notes/yolo-training.html"
prevKicker = "← PREVIOUS / TRAINING"
prevTitle = "YOLO 训练链路"
nextURL = "notes/pointcloud-3d.html"
nextKicker = "NEXT / POINT CLOUD"
nextTitle = "点云三维目标识别 →"
footerLead = "一句话总结："
footerNote = "ByteTrack 的效果上限由检测质量决定，稳定性由时间与运动模型决定，部署体验由坐标、时延和状态管理决定。"
footerTags = ["ByteTrack", "Kalman", "GMC", "MOT"]
order = 9
archiveOrder = 9
archiveCategory = "目标跟踪"
cardCategory = "目标跟踪 · MOT"
cardDescription = "围绕检测质量、关联稳定性、卡尔曼预测与 ID 生命周期，拆解跟踪算法落板时的关键问题。"
cardRead = "7 MIN"
cardTags = ["BYTETRACK", "KALMAN"]
filterCategories = "tracking"
cardAccent = "cool"
showToc = true
math = true
[[articleToc]]
id = "principle"
label = "核心思想"
[[articleToc]]
id = "association"
label = "两阶段关联"
[[articleToc]]
id = "uav"
label = "无人机场景差异"
[[articleToc]]
id = "deploy"
label = "部署实现"
[[articleToc]]
id = "metrics"
label = "如何评价 ID 稳定性"
[[articleToc]]
id = "checklist"
label = "调参检查清单"
[search]
order = 19
title = "检测 + 跟踪：ByteTrack 类算法部署要点"
category = "目标跟踪 · MOT"
description = "检测置信度分流、卡尔曼预测、IoU 关联与 ID 稳定性，以及无人机画面中的工程调参。"
tags = "ByteTrack MOT 卡尔曼 跟踪"
date = "2026.12.06"
read = "7 MIN"
+++

ByteTrack 的关键洞察是：低置信度检测框并不总是噪声。被遮挡、运动模糊或处于边缘的目标会短暂掉分，但其中仍包含可用的位置线索。算法先匹配高分框，再用剩余轨迹与低分框做第二次匹配，从而减少漏检引发的轨迹断裂。

## 核心思想 {#principle}

```plain {label="TEXT / TRACK-BY-DETECTION"}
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

## 两阶段关联 {#association}

设轨迹预测框为 $B_t$，检测框为 $D_j$。两阶段关联首先计算两者的空间重叠，再构造代价矩阵：

$$
        \mathrm{IoU}(B_t,D_j)=\frac{|B_t\cap D_j|}{|B_t\cup D_j|},
        \qquad
        C_{tj}=1-\mathrm{IoU}(B_t,D_j)
        $$

| 符号 | 含义 | 工程影响 |
| --- | --- | --- |
| $B_t$ | 第 $t$ 条轨迹的预测框 | 卡尔曼预测误差会改变匹配结果 |
| $D_j$ | 第 $j$ 个检测框 | 检测抖动会直接传入关联 |
| $C_{tj}$ | 轨迹与检测的关联代价 | 越低表示越可能匹配 |
| $\mathrm{IoU}$ | 交并比 | 小目标对 1–2 像素误差很敏感 |
{.data-table .math-symbols}

卡尔曼预测为下一帧提供先验状态，关联和更新都围绕该状态展开：

$$
        \hat{x}_k^-=F\hat{x}_{k-1},
        \qquad
        P_k^-=FP_{k-1}F^{\top}+Q
        $$

| 符号 | 含义 | 部署检查 |
| --- | --- | --- |
| $\hat{x}_k^-$ | 当前帧先验状态 | 状态维度与跟踪器实现一致 |
| $F$ | 状态转移矩阵 | 由帧间隔和运动模型决定 |
| $P_k^-$ | 先验协方差 | 丢失容忍与抖动水平相关 |
| $Q$ | 过程噪声协方差 | 平台机动越强，通常需要重新标定 |
{.data-table .math-symbols}

1. 过滤低分框，保留高分检测和低分检测两个集合。
2. 对活跃轨迹做卡尔曼预测，与高分检测进行第一次匹配。
3. 把未匹配轨迹与低分检测进行第二次匹配，降低遮挡导致的轨迹中断。
4. 更新匹配成功的状态；未匹配轨迹进入 lost pool。
5. 只从剩余高分检测中创建候选轨迹，并经过连续命中确认。

{{< callout label="低分框不等于万能补丁" >}}
如果检测器本身误检大量背景纹理，低分框会把噪声带入跟踪。先控制误检，再调整跟踪阈值，否则 ID 只会更多、更碎。
{{< /callout >}}

## 无人机场景差异 {#uav}

地面监控中的相机大多固定，而无人机平台自身在运动。此时“上一帧位置 + 图像速度”假设经常失效，尤其是转弯、俯仰或快速平移。

- <strong>全局运动补偿（GMC）：</strong>用特征点或光流估计相邻帧背景变换，在关联前补偿轨迹位置。
- <strong>视角变化：</strong>俯视时目标长宽比和尺度变化更剧烈，IoU 阈值需要重新评估。
- <strong>小目标抖动：</strong>1~2 像素误差就可能造成 IoU 大幅波动，可考虑中心距与尺度联合代价。
- <strong>平台机动：</strong>用 IMU / 飞控姿态辅助坐标变换，比单纯依靠图像运动更稳。
- <strong>检测频率：</strong>低帧率下预测误差累积，需要缩短丢失容忍或提高预测质量。

## 部署实现 {#deploy}

边缘部署时应把检测、跟踪和输出频率分开设计。检测可以 15~30 FPS，轨迹预测可以更高频；发布侧只发送状态变化或固定频率摘要。

```cpp {label="CPP / 伪代码：单帧跟踪"}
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

## 如何评价 ID 稳定性 {#metrics}

离线有标注时可用 MOTA、IDF1、HOTA 等指标；在线部署更需要结合业务定义监控：

| 现象 | 可能原因 | 优先检查 |
| --- | --- | --- |
| ID 频繁跳变 | 匹配阈值过严、GMC 不准 | 阈值、背景运动、检测抖动 |
| 多个目标共用一个 ID | 匹配过宽、目标交叉 | IoU 阈值、类别约束、外观特征 |
| 遮挡后大量新建 ID | 丢失池过短、低分阶段失效 | max lost、低分阈值、轨迹缓冲 |
| 静止目标 ID 反复变化 | 检测置信度抖动、NMS 不稳定 | 检测后处理与输入时序 |
{.data-table}

对于无人机巡检，建议额外统计“单目标平均 ID 数”和“有效轨迹持续时长”。它们比总体 MOTA 更直观地反映业务可用性。

## 调参检查清单 {#checklist}

- 检测阈值、跟踪阈值与 NMS 策略已分别调优并有记录。
- 相机运动补偿开启前后做了同序列对比。
- 时间戳来自采集端，检测与跟踪频率解耦策略明确。
- 轨迹丢失、激活、移除参数有业务含义，不是随意默认值。
- 已保存失败片段，覆盖遮挡、交叉、快速机动和边缘出入。
- 输出坐标能追溯到原图、机体或世界坐标系。
{.check-list}
