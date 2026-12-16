+++
title = "技术地图"
description = "无人机视觉感知技术地图：相机、吊舱与激光雷达输入，模型训练、边缘部署、目标跟踪、点云 3D 感知、ROS2、PX4 与视觉语言模型系统链路。"
date = "2026-12-14"
draft = false
navActive = ""
footerVariant = "article"
+++

{{< rawhtml >}}
<section class="page-hero">
<div class="shell page-hero-grid">
<div>
<p class="eyebrow">TECHNOLOGY MAP / 技术地图</p>
<h1>从一张图像，<br/>到一条控制指令。</h1>
<p>把传感器和算法知识放回无人机系统中：成像、测距、训练、边缘推理、状态估计和飞控通信各自解决什么问题，又在哪里交接。</p>
</div>
<div class="page-counter"><strong>04</strong>层系统链路<br/><strong>07</strong>个知识板块</div>
</div>
</section>

<section class="section">
<div class="shell">
<header class="section-heading" data-reveal="">
<div><p class="eyebrow">SYSTEM LAYERS / 系统分层</p><h2>一条可以被逐层验证的感知链路。</h2></div>
<a class="text-link" href="../notes/index.html">进入知识库 <span>→</span></a>
</header>
<div class="map-board" data-reveal="">
<div class="map-column">
<p>01 / SENSING</p>
<div class="map-node">单目 / 双目相机</div>
<div class="map-node">可见光 / 红外吊舱</div>
<div class="map-node">扫描 / 面阵激光雷达</div>
<div class="map-node">IMU / GNSS / 光流</div>
<div class="map-node">时间同步与标定</div>
</div>
<div class="map-column">
<p>02 / PERCEPTION</p>
<div class="map-node">YOLO 检测与分割</div>
<div class="map-node">ByteTrack / 多目标跟踪</div>
<div class="map-node">PointPillars / CenterPoint</div>
<div class="map-node">BEV / 3D 融合</div>
<div class="map-node">VLM / 开放词汇理解</div>
</div>
<div class="map-column">
<p>03 / EDGE AI</p>
<div class="map-node">RK3588 / RKNN</div>
<div class="map-node">Ascend 310P / 310B</div>
<div class="map-node">量化、预处理与调度</div>
<div class="map-node">吞吐 / 尾延迟 / 热稳定</div>
</div>
<div class="map-column">
<p>04 / AUTONOMY</p>
<div class="map-node">ROS2 节点与 QoS</div>
<div class="map-node">MAVROS2 / MAVLink</div>
<div class="map-node">μXRCE-DDS / px4_msgs</div>
<div class="map-node">PX4 / Offboard / 安全策略</div>
</div>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading" data-reveal=""><div><p class="eyebrow">STACK / 工具栈</p><h2>围绕真实设备建立技术纵深。</h2></div></header>
<div class="stack-grid">
<div class="stack-card" data-reveal=""><span>01 / MODEL</span><h3>训练与数据</h3><ul><li>PyTorch / Ultralytics</li><li>标注与数据版本</li><li>mAP / Recall / F1</li><li>ONNX 导出与回归</li></ul></div>
<div class="stack-card" data-reveal=""><span>02 / EDGE</span><h3>端侧推理</h3><ul><li>RKNN Toolkit2</li><li>CANN / ATC / ACL</li><li>INT8 / FP16</li><li>RGA / DVPP</li></ul></div>
<div class="stack-card" data-reveal=""><span>03 / ALGORITHM</span><h3>跟踪与三维</h3><ul><li>Kalman / Hungarian</li><li>ByteTrack / BoT-SORT</li><li>PointPillars</li><li>CenterPoint / BEV</li></ul></div>
<div class="stack-card" data-reveal=""><span>04 / SYSTEM</span><h3>机器人与飞控</h3><ul><li>ROS2 / DDS QoS</li><li>MAVROS2 / MAVLink</li><li>μXRCE-DDS / Agent</li><li>PX4 / Offboard</li></ul></div>
<div class="stack-card" data-reveal=""><span>05 / SENSOR</span><h3>传感器与几何</h3><ul><li>相机标定 / 双目</li><li>EO / IR / Laser Pod</li><li>LiDAR / Flash</li><li>tf2 / PPS / PTP</li></ul></div>
</div>
</div>
</section>

<section class="section">
<div class="shell">
<header class="section-heading" data-reveal=""><div><p class="eyebrow">LEARNING PATHS / 学习路径</p><h2>六条可以独立推进的路线。</h2><p>每条路线都以一个可验证的系统结果收尾，而不是停留在单个算法概念。</p></div></header>
<div class="page-grid">
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">PATH A / DEPLOYMENT</p>
<h2>让 YOLO 在板端稳定跑起来</h2>
<p>适合从训练脚本走向真实设备。</p>
<ol>
<li>建立数据与评测基线，导出固定尺寸 ONNX。</li>
<li>跑通 CPU / GPU 参考推理与后处理。</li>
<li>选择 RKNN 或 CANN，完成单图与视频验证。</li>
<li>拆分端到端时延，优化预处理、拷贝与后处理。</li>
<li>进行长稳、温度和异常输入测试。</li>
</ol>
<a class="text-link" href="../notes/rk3588-yolo-deploy.html">从 RK3588 开始 <span>→</span></a>
</article>
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">PATH B / TRACKING</p>
<h2>让目标拥有连续 ID</h2>
<p>适合已有检测器，但轨迹经常断裂或跳变。</p>
<ol>
<li>先固定检测阈值与 NMS 行为。</li>
<li>理解卡尔曼预测与两阶段 IoU 关联。</li>
<li>加入平台运动补偿，验证快速机动场景。</li>
<li>分析 ID 跳变、共轨和遮挡后重建。</li>
<li>把图像坐标接回机体或世界坐标。</li>
</ol>
<a class="text-link" href="../notes/mot-tracking.html">从跟踪部署开始 <span>→</span></a>
</article>
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">PATH C / POINT CLOUD</p>
<h2>从稀疏点到三维目标框</h2>
<p>适合扩展到激光雷达或相机-雷达融合。</p>
<ol>
<li>明确点云范围、体素尺寸和框定义。</li>
<li>跑通 PointPillars 的预处理与后处理。</li>
<li>检查坐标变换、标定和时间同步。</li>
<li>比较 BEV 与 3D 指标，定位误差来源。</li>
<li>评估量化、稀疏卷积与内存预算。</li>
</ol>
<a class="text-link" href="../notes/pointcloud-3d.html">从点云感知开始 <span>→</span></a>
</article>
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">PATH D / ROBOTICS</p>
<h2>把感知接回飞控系统</h2>
<p>适合从单机算法进入 ROS2 与 PX4 联调。</p>
<ol>
<li>确认 ROS2 发行版、DDS 与消息版本。</li>
<li>选择 MAVROS2 或 μXRCE-DDS 路径。</li>
<li>统一坐标系、时间戳与 QoS。</li>
<li>在 SITL 中验证 Offboard 状态机。</li>
<li>设计链路丢失、超时与安全降级策略。</li>
</ol>
<a class="text-link" href="../notes/ros2-px4.html">从 ROS2 × PX4 开始 <span>→</span></a>
</article>
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">PATH E / VISION LANGUAGE</p>
<h2>让视觉理解开放词汇与场景关系</h2>
<p>适合已有检测与跟踪链路，需要语义复核和人机交互。</p>
<ol>
<li>固定图像分辨率、提示词、输出长度与评测集。</li>
<li>在 GPU 上建立浮点 VLM 基线。</li>
<li>只对关键帧或事件调用 VLM，避免阻塞实时主链路。</li>
<li>用 LoRA 与 JSON Schema 补足领域任务和输出契约。</li>
<li>在目标平台测量首 token、P95、显存、温度与降级行为。</li>
</ol>
<a class="text-link" href="../notes/llm-vlm-uav.html">从 Qwen2.5-VL 开始 <span>→</span></a>
</article>
<article class="panel panel-pad" data-reveal="">
<p class="eyebrow">PATH F / SENSOR GEOMETRY</p>
<h2>让物理量成为可信的坐标输入</h2>
<p>适合补齐相机、吊舱与激光雷达的输入链路。</p>
<ol>
<li>先确认分辨率、焦距、像元、基线、量程和帧率的真实含义。</li>
<li>完成内参、畸变、双目外参、吊舱光轴与激光外参标定。</li>
<li>统一 PPS / PTP、采集时间戳、曝光时刻和 ROS2 消息时间。</li>
<li>检查 `frame_id`、tf2、NED / ENU 与 FRD / FLU 的旋转顺序。</li>
<li>用指定距离、天气、角速度和目标尺度记录误差与可用边界。</li>
</ol>
<a class="text-link" href="../notes/camera-depth-calibration.html">从相机成像与标定开始 <span>→</span></a>
</article>
</div>
</div>
</section>

<section class="section section-tight">
<div class="shell">
<header class="section-heading" data-reveal=""><div><p class="eyebrow">EVOLUTION / 知识演进</p><h2>这张地图会继续生长。</h2></div></header>
<ol class="timeline" data-reveal="">
<li><span class="timeline-year">NOW</span><div class="timeline-content"><h3>部署链路与专题骨架</h3><p>建立传感器、训练、边缘部署、跟踪、点云、ROS2、飞控与视觉语言模型核心笔记。</p></div></li>
<li><span class="timeline-year">NEXT</span><div class="timeline-content"><h3>可运行示例与实验记录</h3><p>补充转换脚本、最小推理程序、性能数据和失败案例。</p></div></li>
<li><span class="timeline-year">LATER</span><div class="timeline-content"><h3>多传感器融合与闭环验证</h3><p>把相机、点云、状态估计和控制接口串成完整实验。</p></div></li>
</ol>
</div>
</section>
{{< /rawhtml >}}
