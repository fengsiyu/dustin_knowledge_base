+++
title = "点云三维目标识别：从体素到 BEV"
description = "点云 3D 目标检测笔记：PointPillars、CenterPoint、体素化、BEV、3D 框回归、坐标系与边缘部署。"
date = "2026-12-04"
draft = false
navActive = "detection"
footerVariant = "article"
eyebrow = "3D PERCEPTION / POINT CLOUD"
heroTitle = "点云三维目标识别：<br>从体素到 BEV"
lead = "点云提供深度、几何与空间占据信息，但原始数据稀疏、无序且尺度变化剧烈。现代 3D 检测器大多先构造体素或 Pillar，再投影到 BEV 上完成特征提取与框回归。"
read = "9 MIN READ"
heroTags = ["PointPillars", "CenterPoint", "BEV"]
crumbLabel = "目标检测"
crumbURL = "topics/detection.html"
crumbCurrent = "3D Point Cloud"
prevURL = "notes/mot-tracking.html"
prevKicker = "← PREVIOUS / TRACKING"
prevTitle = "多目标跟踪部署"
nextURL = "notes/ros2-px4.html"
nextKicker = "NEXT / ROS2"
nextTitle = "ROS2 × PX4 通信架构 →"
footerLead = "一句话总结："
footerNote = "点云 3D 检测的难点，一半在“如何把无序点变成可计算表示”，另一半在“如何证明输出坐标在真实世界里是对的”。"
footerTags = ["PointPillars", "CenterPoint", "BEV", "3D Detection"]
order = 10
archiveOrder = 10
archiveCategory = "目标检测"
cardCategory = "目标检测 · 3D"
cardDescription = "从点云表示、体素化、BEV 特征到 3D 框回归，整理算法理解与边缘部署之间的连接点。"
cardRead = "9 MIN"
cardTags = ["BEV", "POINTPILLARS"]
filterCategories = "detection"
cardAccent = ""
showToc = true
math = true
[[articleToc]]
id = "represent"
label = "点云表示"
[[articleToc]]
id = "pillars"
label = "PointPillars"
[[articleToc]]
id = "centerpoint"
label = "CenterPoint"
[[articleToc]]
id = "frames"
label = "坐标系与标定"
[[articleToc]]
id = "deploy"
label = "边缘部署"
[[articleToc]]
id = "checklist"
label = "上线检查"
[search]
order = 20
title = "点云三维目标识别：从体素到 BEV"
category = "目标检测 · 3D"
description = "PointPillars / CenterPoint 的核心流程、坐标系、数据增强与边缘化部署检查项。"
tags = "点云 BEV 3D检测 PointPillars"
date = "2026.12.04"
read = "9 MIN"
+++

与图像不同，点云没有固定的像素网格。相同场景会因雷达线束、扫描角度、距离与运动产生完全不同的点数分布。因此 3D 检测系统的关键不只是网络结构，还包括点云组织方式、数据增广和标定质量。

## 点云表示 {#represent}

常用输入形如 `N × (x, y, z, intensity, ...)`，是可变长度集合。为了交给卷积网络，通常先转换到规则网格：

| 表示 | 特点 | 代价 |
| --- | --- | --- |
| 原始点 | 保留完整几何，适合 PointNet 类结构 | 点级运算并行困难，工程实现复杂 |
| 体素 Voxel | 规则网格，便于 3D / sparse convolution | 内存随分辨率立方增长，稀疏卷积依赖实现 |
| Pillar | 只在 BEV 网格聚合高度方向，适合实时部署 | 高度方向信息被压缩 |
| BEV 特征图 | 检测头与图像 2D 网络相似，便于多模态融合 | 构建过程可能损失细粒度结构 |
{.data-table}

BEV 并不等于“把点云画成鸟瞰图”。它是一套从三维空间到二维规则特征图的映射，必须定义清晰的点云范围、网格大小、高度范围和通道定义。

对体素尺寸 $(v_x,v_y,v_z)$ 和最小角点 $(x_{\min},y_{\min},z_{\min})$，点 $(x,y,z)$ 的离散索引为：

$$
        i_x=\left\lfloor\frac{x-x_{\min}}{v_x}\right\rfloor,
        \qquad
        i_y=\left\lfloor\frac{y-y_{\min}}{v_y}\right\rfloor,
        \qquad
        i_z=\left\lfloor\frac{z-z_{\min}}{v_z}\right\rfloor
        $$

| 符号 | 含义 | 一致性检查 |
| --- | --- | --- |
| $v_x,v_y,v_z$ | 三个方向的体素尺寸 | 训练、导出与板端必须完全一致 |
| $x_{\min},y_{\min},z_{\min}$ | 点云裁剪范围最小角点 | 坐标系方向错误会导致整幅 BEV 翻转 |
| $i_x,i_y,i_z$ | 体素网格索引 | 越界点必须丢弃并保持稳定顺序 |
{.data-table .math-symbols}

3D 检测框通常写成中心点、尺寸和朝向。必须额外记录宽、长、高的定义顺序以及 yaw 的旋转轴：

$$
        b=(x_c,y_c,z_c,w,l,h,\theta)
        $$

| 符号 | 含义 | 易错点 |
| --- | --- | --- |
| $x_c,y_c,z_c$ | 框中心 | 中心与底面中心不能混用 |
| $w,l,h$ | 宽、长、高 | 不同数据集的顺序可能不同 |
| $\theta$ | yaw 朝向角 | 需确认绕机体还是世界坐标 z 轴旋转 |
{.data-table .math-symbols}

## PointPillars {#pillars}

```plain {label="TEXT / PIPELINE"}
raw points
   ↓ split by BEV grid
pillars [P, M, D]        # P: pillars, M: max points, D: features
   ↓ PointNet-like encoder
pillar features [P, C]
   ↓ scatter to BEV
BEV feature map [C, H, W]
   ↓ 2D backbone / neck
detection head
   ↓ anchor decode + NMS
3D boxes: x, y, z, w, l, h, yaw
```

PointPillars 以“柱体”为单位聚合点特征，天然适合将稀疏点云转成规则伪图像。它对实时部署较友好，但受限于高度方向被压缩，远距离、小目标和重叠目标的精度需要重点验证。

- 每个 pillar 最多保留多少个点是固定预算，超限需要采样，不足需要 padding。
- 特征通常包含相对 pillar 中心的坐标、反射强度与高度信息，定义要与训练代码一致。
- anchor 的尺寸、朝向与匹配规则决定正负样本，迁移数据集时必须重设或重新聚类。
- NMS 在 BEV 或 3D 上执行。旋转框 IoU 的近似方式会影响重叠目标保留。

## CenterPoint {#centerpoint}

CenterPoint 将检测转成中心点热力图预测：先在 BEV 上定位目标中心，再回归尺寸、中心高度、朝向与速度。相比密集 anchor，它减少了大量候选框，结构也更简洁。

```plain {label="OUTPUT / 典型检测头"}
heatmap      [C, H, W]      类别中心概率
center_offset[2, H, W]      亚像素中心偏移
height       [1, H, W]      中心高度
size         [3, H, W]      w / l / h
rotation     [2, H, W]      sin / cos
velocity     [2, H, W]      optional
```

CenterPoint 的推理后处理需要做局部极大值筛选、阈值过滤、top-k 限制和框解码。部署时要确认模型是否包含 NMS 类操作，还是完全由应用层完成。

## 坐标系与标定 {#frames}

3D 检测的框不仅包含位置，还包含朝向。一个框在雷达坐标系里正确，不代表在相机、机体和世界坐标系里仍然正确。

- 明确点云、相机、IMU、机体与世界坐标系定义，以及它们之间的变换方向。
- 检查旋转顺序、单位、外参时间同步与手性；不要只验证平移。
- 确认框参数是中心点还是角点，尺寸顺序是 `w/l/h` 还是 `l/w/h`，yaw 绕哪个轴。
- 相机投影与点云融合时，时间戳偏差会直接表现为边缘错位与深度不准。

{{< callout label="先做几何回归测试" variant="cool" >}}
用一个人工已知位置和尺寸的标定物，从原始点云一路验证到最终 3D 框。任何一个坐标变换的符号错误，都会在可视化中表现为“整体还不错，但总有偏差”。
{{< /callout >}}

## 边缘部署 {#deploy}

3D 检测的计算瓶颈常出现在体素化、稀疏卷积和显存占用，而不是最终检测头。边缘设备部署时应把整条链路拆开测量。

- <strong>输入预算：</strong>限制最大点数、点云范围和 max points per voxel，避免极端场景内存突增。
- <strong>体素化：</strong>优先向量化或 C++ 实现，避免 Python 逐点循环；记录有多少点因网格范围被丢弃。
- <strong>稀疏卷积：</strong>检查目标推理框架是否支持；不支持时可能需要换结构或增加量化难度。
- <strong>动态点云：</strong>把可变点数转换为固定张量，并明确定义采样策略与随机性。
- <strong>量化：</strong>BEV 特征和中心热力图对量化较敏感，必须做整链路精度对比。
- <strong>多帧融合：</strong>确认内存与时间预算，避免为了补偿稀疏性引入不可控延迟。

## 上线检查 {#checklist}

- 点云范围、体素尺寸、最大点数与训练配置完全一致。
- 框定义、尺寸顺序、yaw 约定和坐标系变换已验证。
- 测试集覆盖不同距离、角度、遮挡与稀疏程度。
- BEV / 3D 指标与可视化同时检查，不只看单一 mAP。
- 体素化、推理、后处理耗时已分别测量。
- 边缘设备的量化误差和内存峰值满足预算。
- 时间同步与标定异常有监控，而不是静默输出错误 3D 框。
{.check-list}
