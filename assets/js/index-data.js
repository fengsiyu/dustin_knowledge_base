window.KB_INDEX = [
  {
    title: "学习系列 / Learning Series",
    category: "内容合集",
    description: "按五个板块组织的 20 条学习线：模型、训练、部署、ROS2 与飞控通信。",
    url: "series/index.html",
    tags: "学习系列 学习路径 基础 实践 算法 部署 ROS2 PX4",
    date: "2026.12.13",
    read: "20 SERIES"
  },
  {
    title: "博客 / Technical Blog",
    category: "内容合集",
    description: "按五大板块整理的技术博客、上板记录、调参经验与失败复盘。",
    url: "notes/index.html",
    tags: "博客 技术笔记 实践 复盘 YOLO RKNN Ascend ROS2 PX4",
    date: "2026.12.13",
    read: "07 POSTS"
  },
  {
    title: "时间轴 / Timeline",
    category: "内容合集",
    description: "按年份回看全部技术博客，并进入五个板块各自的内容时间线。",
    url: "archive/index.html",
    tags: "时间轴 archive timeline 博客 历史 板块",
    date: "2026.12.13",
    read: "07 LOGS"
  },
  {
    title: "目标检测 / Detection",
    category: "知识板块",
    description: "检测模型、训练方法、算法实践与新算法学习。",
    url: "topics/detection.html",
    tags: "目标检测 YOLO DETR 训练 新算法",
    date: "2026.12.11",
    read: "BOARD 01"
  },
  {
    title: "目标跟踪 / Tracking",
    category: "知识板块",
    description: "跟踪算法、关联模型、工程实践与新的多目标跟踪方法。",
    url: "topics/tracking.html",
    tags: "目标跟踪 SORT ByteTrack BoT-SORT ReID",
    date: "2026.12.11",
    read: "BOARD 02"
  },
  {
    title: "模型边缘端部署 / Edge Deployment",
    category: "知识板块",
    description: "Jetson、RK3588、昇腾 310P 与 310B 的部署经验和坑。",
    url: "topics/deployment.html",
    tags: "Jetson TensorRT RK3588 RKNN Ascend 310P 310B",
    date: "2026.12.11",
    read: "BOARD 03"
  },
  {
    title: "无人机中间件 ROS2 / ROS2",
    category: "知识板块",
    description: "ROS2 通信、节点、DDS、QoS、launch 与无人机系统集成。",
    url: "topics/ros2.html",
    tags: "ROS2 DDS QoS UAV 中间件",
    date: "2026.12.11",
    read: "BOARD 04"
  },
  {
    title: "飞控与通信 / Flight Control & Link",
    category: "知识板块",
    description: "PX4、MAVLink、MAVROS2、μXRCE-DDS、智控与无人机链路。",
    url: "topics/flight-control.html",
    tags: "PX4 MAVLink MAVROS2 μXRCE-DDS 飞控 通信 Offboard",
    date: "2026.12.11",
    read: "BOARD 05"
  },
  {
    title: "RK3588 + RKNN：YOLO 端侧部署完整链路",
    category: "边缘部署 · RK3588",
    description: "从 ONNX 导出、INT8 量化校准到 RKNN Runtime 多核推理与端到端性能定位。",
    url: "notes/rk3588-yolo-deploy.html",
    tags: "RK3588 RKNN YOLO NPU",
    date: "2026.12.11",
    read: "9 MIN"
  },
  {
    title: "昇腾 310P / 310B：YOLO 模型转换与推理",
    category: "边缘部署 · ASCEND",
    description: "ATC、OM、AIPP、DVPP 与 ACL Runtime：一套面向 Ascend 的部署问题拆解方法。",
    url: "notes/ascend-yolo-deploy.html",
    tags: "Ascend 310P 310B CANN ATC",
    date: "2026.12.09",
    read: "10 MIN"
  },
  {
    title: "Jetson + TensorRT：YOLO 推理部署与性能调优",
    category: "边缘部署 · JETSON",
    description: "ONNX → TensorRT Engine、FP16 / INT8、DLA、DeepStream 与 Jetson 功耗热稳定。",
    url: "notes/jetson-tensorrt.html",
    tags: "Jetson TensorRT Orin Xavier DLA DeepStream YOLO",
    date: "2026.12.10",
    read: "9 MIN"
  },
  {
    title: "YOLO 训练：从数据集到可部署模型",
    category: "目标检测 · YOLO",
    description: "数据划分、训练配置、指标分析与边缘导出约束，关注模型真正落到设备上的表现。",
    url: "notes/yolo-training.html",
    tags: "YOLO 训练 数据 评测",
    date: "2026.12.08",
    read: "8 MIN"
  },
  {
    title: "检测 + 跟踪：ByteTrack 类算法部署要点",
    category: "目标跟踪 · MOT",
    description: "检测置信度分流、卡尔曼预测、IoU 关联与 ID 稳定性，以及无人机画面中的工程调参。",
    url: "notes/mot-tracking.html",
    tags: "ByteTrack MOT 卡尔曼 跟踪",
    date: "2026.12.06",
    read: "7 MIN"
  },
  {
    title: "点云三维目标识别：从体素到 BEV",
    category: "目标检测 · 3D",
    description: "PointPillars / CenterPoint 的核心流程、坐标系、数据增强与边缘化部署检查项。",
    url: "notes/pointcloud-3d.html",
    tags: "点云 BEV 3D检测 PointPillars",
    date: "2026.12.04",
    read: "9 MIN"
  },
  {
    title: "ROS2 × PX4：MAVROS2 与 uXRCE-DDS 怎么选",
    category: "飞控通信 · ROS2",
    description: "梳理 PX4、ROS2、MAVLink、DDS 与伴飞机的连接方式，以及坐标系和 QoS 的常见问题。",
    url: "notes/ros2-px4.html",
    tags: "ROS2 PX4 MAVROS2 uXRCE-DDS",
    date: "2026.12.02",
    read: "8 MIN"
  }
];
