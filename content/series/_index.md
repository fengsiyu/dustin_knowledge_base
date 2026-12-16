+++
title = "学习系列"
description = "按目标检测、目标跟踪、边缘部署、ROS2、飞控与通信、大模型和传感器七个板块组织 UAV 感知学习系列，串联模型、训练、部署、传感器与系统集成。"
date = "2026-12-14"
draft = false
navActive = ""
footerVariant = "collection"
[search]
order = 1
title = "学习系列 / Learning Series"
category = "内容合集"
description = "按七个板块组织的 28 条学习线：模型、训练、部署、ROS2、飞控通信、大模型与传感器。"
tags = "学习系列 学习路径 基础 实践 算法 部署 ROS2 PX4 VLM 相机 激光雷达"
date = "2026.12.13"
read = "28 SERIES"
+++

{{< rawhtml >}}
<section class="page-hero">
<div class="shell page-hero-grid">
<div>
<p class="eyebrow">LEARNING SERIES / 学习系列</p>
<h1>从零散知识，<br/>到可以复用的路径。</h1>
<p>把七个技术板块拆成 28 条连续学习线：先理解问题与基础，再完成训练、部署、传感器接入和系统联调，最后用统一基线持续吸收新方法。</p>
</div>
<div class="page-counter"><strong>28</strong>个学习系列<br/>07 个技术板块</div>
</div>
</section>

<section class="section">
<div class="shell">
<header class="section-heading" data-reveal="">
<div>
<p class="eyebrow">SERIES MAP / 系列地图</p>
<h2>七个板块，二十八条学习线。</h2>
<p>选择方向进入完整系列；每个专题页仍可在“博客 / 学习系列 / 时间轴”之间切换。</p>
</div>
<a class="text-link" href="../notes/index.html">浏览全部博客 <span>→</span></a>
</header>
<div class="series-board-grid" data-reveal="">
<article class="panel series-board" id="detection-series">
<div class="series-board-top"><span>01 / OBJECT DETECTION</span><span>04 SERIES</span></div>
<h2>目标检测</h2>
<p>从检测模型与评价基础出发，完成训练、部署对齐和新算法复现。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>常用检测模型</h3><p>YOLO、DETR / RT-DETR、无锚框路线与点云 3D 检测。</p></div></li>
<li><span>02</span><div><h3>模型训练</h3><p>数据划分、增强、损失、正负样本、小目标与误差分析。</p></div></li>
<li><span>03</span><div><h3>算法实践</h3><p>解码、阈值、NMS、静态导出与训练侧 / 板端结果对齐。</p></div></li>
<li><span>04</span><div><h3>新算法学习</h3><p>论文假设拆解、基线复现、精度速度权衡与场景适用边界。</p></div></li>
</ol>
<a class="text-link" href="../topics/detection.html#series">进入目标检测系列 <span>→</span></a>
</article>
<article class="panel series-board" id="tracking-series">
<div class="series-board-top"><span>02 / OBJECT TRACKING</span><span>04 SERIES</span></div>
<h2>目标跟踪</h2>
<p>让检测结果形成稳定轨迹，处理遮挡、交叉、漏检与平台运动。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>常用跟踪算法</h3><p>SORT、DeepSORT、ByteTrack、BoT-SORT 与 OC-SORT。</p></div></li>
<li><span>02</span><div><h3>跟踪模型与训练</h3><p>ReID、端到端 MOT、难例挖掘与跨镜头泛化。</p></div></li>
<li><span>03</span><div><h3>算法实践</h3><p>状态预测、代价矩阵、匈牙利匹配、GMC 与轨迹生命周期。</p></div></li>
<li><span>04</span><div><h3>新跟踪算法学习</h3><p>在线 / 离线范式、Transformer 与检测-跟踪联合结构。</p></div></li>
</ol>
<a class="text-link" href="../topics/tracking.html#series">进入目标跟踪系列 <span>→</span></a>
</article>
<article class="panel series-board" id="deployment-series">
<div class="series-board-top"><span>03 / EDGE DEPLOYMENT</span><span>04 SERIES</span></div>
<h2>模型边缘端部署</h2>
<p>围绕四套硬件契约，学习转换、量化、运行时、媒体流水线与性能定位。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>Jetson + TensorRT</h3><p>Engine、FP16 / INT8、DLA、DeepStream、功耗与热稳定。</p></div></li>
<li><span>02</span><div><h3>RK3588 + RKNN</h3><p>RKNN Toolkit2、INT8 校准、多核 NPU、RGA 与尾延迟。</p></div></li>
<li><span>03</span><div><h3>Ascend 310P + CANN</h3><p>ATC、OM、AIPP、DVPP、ACL Runtime 与批量吞吐。</p></div></li>
<li><span>04</span><div><h3>Ascend 310B + CANN</h3><p>型号匹配、内存峰值、算子回退与低功耗长稳。</p></div></li>
</ol>
<a class="text-link" href="../topics/deployment.html#series">进入边缘部署系列 <span>→</span></a>
</article>
<article class="panel series-board" id="ros2-series">
<div class="series-board-top"><span>04 / ROS2 MIDDLEWARE</span><span>04 SERIES</span></div>
<h2>无人机中间件 ROS2</h2>
<p>从节点通信到 DDS QoS，再到相机、点云、推理节点与飞控集成。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>通信模型</h3><p>Node、Executor、Topic、Service、Action、参数与回调。</p></div></li>
<li><span>02</span><div><h3>工程与构建</h3><p>colcon、workspace、package.xml、CMake、launch 与混合节点。</p></div></li>
<li><span>03</span><div><h3>QoS 与时间</h3><p>Reliability、Durability、Depth、tf2 与时间同步。</p></div></li>
<li><span>04</span><div><h3>机载系统集成</h3><p>图像点云传输、rosbag、PX4 / MAVROS2 / μXRCE-DDS 与降级。</p></div></li>
</ol>
<a class="text-link" href="../topics/ros2.html#series">进入 ROS2 学习系列 <span>→</span></a>
</article>
<article class="panel series-board" id="flight-series">
<div class="series-board-top"><span>05 / FLIGHT CONTROL &amp; LINK</span><span>04 SERIES</span></div>
<h2>飞控与通信</h2>
<p>理解飞控内部、智控接口、Offboard 状态机与空中链路的安全边界。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>飞控内部</h3><p>uORB、Commander、EKF2、控制分配与失效保护。</p></div></li>
<li><span>02</span><div><h3>飞控与智控通信</h3><p>MAVLink、MAVROS2、μXRCE-DDS、串口、UDP 与 DDS。</p></div></li>
<li><span>03</span><div><h3>智控与 Offboard</h3><p>Heartbeat、Setpoint、位置速度姿态控制、接管与降级。</p></div></li>
<li><span>04</span><div><h3>无人机通信链路</h3><p>数传、WiFi、4G / 5G、带宽、抖动、丢包与链路切换。</p></div></li>
</ol>
<a class="text-link" href="../topics/flight-control.html#series">进入飞控通信系列 <span>→</span></a>
</article>
<article class="panel series-board" id="large-model-series">
<div class="series-board-top"><span>06 / LARGE MODELS</span><span>04 SERIES</span></div>
<h2>大模型</h2>
<p>理解 Transformer、视觉语言模型、开放词汇感知与边缘推理的能力边界。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>基础与架构</h3><p>注意力、Tokenizer、ViT、CLIP 与视觉投影。</p></div></li>
<li><span>02</span><div><h3>训练与适配</h3><p>SFT、LoRA、指令数据、格式约束与评测。</p></div></li>
<li><span>03</span><div><h3>无人机视觉理解</h3><p>开放词汇检索、场景描述、关键帧与多模型协同。</p></div></li>
<li><span>04</span><div><h3>边缘推理与部署</h3><p>量化、KV Cache、Jetson / RK3588 / Ascend 与降级。</p></div></li>
</ol>
<a class="text-link" href="../topics/large-model.html#series">进入大模型系列 <span>→</span></a>
</article>
<article class="panel series-board" id="sensors-series">
<div class="series-board-top"><span>07 / SENSORS</span><span>04 SERIES</span></div>
<h2>传感器</h2>
<p>从成像、标定与光电通道出发，建立相机、吊舱和激光雷达的可信数据输入。</p>
<ol class="series-board-list">
<li><span>01</span><div><h3>成像与相机标定</h3><p>针孔模型、焦距、视场、畸变、快门、内参与重投影误差。</p></div></li>
<li><span>02</span><div><h3>多传感器几何</h3><p>双目基线、视差、外参、坐标变换与时间同步。</p></div></li>
<li><span>03</span><div><h3>吊舱与光电通道</h3><p>可见光、红外、激光测距、NETD、光轴与云台稳定。</p></div></li>
<li><span>04</span><div><h3>激光雷达与点云</h3><p>扫描 / 面阵激光、点频、角分辨率、回波与运动补偿。</p></div></li>
</ol>
<a class="text-link" href="../topics/sensors.html#series">进入传感器系列 <span>→</span></a>
</article>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading" data-reveal="">
<div><p class="eyebrow">EXPLORE / 继续深入</p><h2>从系列进入问题，再从博客回到现场。</h2></div>
</header>
<div class="launch-grid">
<a class="launch-card" data-reveal="" href="../notes/index.html"><span>BLOG / 01</span><h3>浏览全部技术博客与实践记录。</h3><p>按七个板块筛选 YOLO、跟踪、边缘部署、ROS2、PX4、VLM、相机与激光雷达的实际问题。</p></a>
<a class="launch-card" data-reveal="" href="../map/index.html"><span>TECH MAP / 02</span><h3>查看技术栈之间的连接关系。</h3><p>从视觉输入、模型训练、边缘推理一路走到飞控通信与机载系统。</p></a>
</div>
</div>
</section>
{{< /rawhtml >}}
