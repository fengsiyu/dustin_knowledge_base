+++
title = "激光雷达与面阵激光：从点到面的三维感知"
description = "扫描式激光雷达与面阵 Flash 激光的原理、点云参数、角分辨率、量程、运动畸变、外参标定和无人机部署约束。"
date = "2026-12-12"
draft = false
navActive = "sensors"
footerVariant = "boards"
eyebrow = "SENSORS / LIDAR & AREA-ARRAY LASER"
heroTitle = "激光雷达与面阵激光：<br>从点到面的三维感知"
lead = "激光雷达输出的是几何，而不是灰度图。量程、点频、视场、角分辨率、回波与时间戳，决定一帧点云究竟是能用于避障的三维证据，还是只能展示的稀疏散点。"
read = "12 MIN READ"
heroTags = ["LiDAR", "Flash", "Point Cloud"]
crumbLabel = "传感器"
crumbURL = "topics/sensors.html"
crumbCurrent = "LiDAR / Flash"
prevURL = "notes/eo-ir-laser-pod.html"
prevKicker = "← PREVIOUS / EO-IR POD"
prevTitle = "双光与三光吊舱"
nextURL = "topics/sensors.html"
nextKicker = "NEXT / SENSOR BOARD"
nextTitle = "返回传感器板块 →"
footerLead = "一句话总结："
footerNote = "扫描式激光雷达擅长远距、宽视场和稳定几何，面阵激光擅长近距、稠密和低运动畸变。选型先写清任务距离、目标尺寸、角速度和同步条件。"
footerTags = ["激光雷达", "面阵激光", "点云", "外参"]
order = 4
archiveOrder = 4
archiveCategory = "传感器"
cardCategory = "传感器 · 激光雷达"
cardDescription = "对比扫描式与 Flash 面阵激光，拆解点频、角分辨率、运动畸变和多回波约束。"
cardRead = "10 MIN"
cardTags = ["LIDAR", "FLASH"]
filterCategories = "sensors"
cardAccent = ""
showToc = true
math = true
[[articleToc]]
id = "scope"
label = "问题边界"
[[articleToc]]
id = "tof"
label = "飞行时间测距"
[[articleToc]]
id = "resolution"
label = "角分辨率与点间距"
[[articleToc]]
id = "compare"
label = "扫描式与面阵式"
[[articleToc]]
id = "motion"
label = "运动畸变与同步"
[[articleToc]]
id = "config"
label = "关键配置"
[[articleToc]]
id = "workflow"
label = "实施步骤"
[[articleToc]]
id = "troubleshoot"
label = "验证与排障"
[search]
order = 14
title = "激光雷达与面阵激光：从点到面的三维感知"
category = "传感器 · 激光雷达"
description = "扫描式与 Flash 面阵激光的原理、点频、角分辨率、量程、运动畸变、多回波与 ROS2 接入。"
tags = "传感器 激光雷达 面阵激光 Flash LiDAR 点云 运动畸变 ROS2"
date = "2026.12.12"
read = "10 MIN"
+++

激光雷达直接测量距离和方向，能提供相机难以稳定获得的几何信息。无人机上的激光雷达通常用于避障、地形跟随、点云建图、三维目标检测和相机融合，而面阵激光则以一次曝光获得整片深度图，为近距离避障和降落提供另一条技术路线。

本文把“扫描式激光雷达”和“面阵激光雷达”放在同一套几何与误差框架下比较，说明量程、点频、角分辨率、视场、回波、运动畸变和时间同步对实际点云的影响。

## 问题边界 {#scope}

### 适用场景

- 低空避障、地形跟随、电力巡检和三维重建。
- 与相机、IMU 融合，为 PointPillars、CenterPoint 或其他三维检测模型提供点云。
- 在降落、近距悬停和室内走廊等场景使用面阵激光获取稠密深度。

### 运行环境

- 扫描式激光雷达常见接口为 Ethernet、串口或 ROS2 驱动；面阵激光常见 USB、MIPI 或 Ethernet。
- 点云发布通常使用 `sensor_msgs/msg/PointCloud2`，时间同步优先使用 PPS、PTP 或硬件触发。
- 计算平台可以是 Jetson、RK3588、Ascend 310P / 310B 或 x86 GPU。

| 项目 | 本文约定 |
| --- | --- |
| 输入 | 距离、方位角、俯仰角、回波强度、时间戳、IMU / 位姿 |
| 输出 | 单帧点云、去畸变点云、深度图、外参、点云质量标志 |
| 关键指标 | 量程、点频、角分辨率、测距精度、FOV、回波数、帧率、同步 |
| 失败模式 | 远距稀疏、运动畸变、玻璃无回波、太阳光干扰、坐标系错误 |
{.data-table}

## 技术方案 {#tof}

### 飞行时间测距

脉冲飞行时间激光雷达测量发射脉冲与回波之间的时间差：

$$
        R=\frac{c\Delta t}{2}
        $$

| 符号 | 含义 | 工程影响 |
| --- | --- | --- |
| $c$ | 光速 | 介质折射率会引入小幅系统偏差 |
| $\Delta t$ | 往返时间 | 计时电路决定基础测距分辨率 |
| $R$ | 目标距离 | 多回波时必须区分首回波、次回波与末回波 |
{.data-table .math-symbols}

测距误差可以近似写成：

$$
        \sigma_R\approx\frac{c}{2}\sigma_t+\epsilon_{\mathrm{cal}}
        $$

| 符号 | 含义 | 误差来源 |
| --- | --- | --- |
| $\sigma_t$ | 时间测量噪声 | 回波强度、带宽和阈值检测 |
| $\epsilon_{\mathrm{cal}}$ | 系统标定误差 | 光路延迟、温度漂移和内部校准 |
| $\sigma_R$ | 距离标准差 | 远距离弱回波通常误差更大 |
{.data-table .math-symbols}

### 角度分辨率与空间点间距 {#resolution}

扫描式激光雷达通过水平旋转与垂直多线形成视场。水平角分辨率可近似为：

$$
        \Delta\theta_h\approx\frac{\mathrm{FOV}_h}{N_h-1}
        $$

| 符号 | 含义 | 选型说明 |
| --- | --- | --- |
| $\mathrm{FOV}_h$ | 水平视场角 | 避障需要宽视场，建图可能更关注远距和密度 |
| $N_h$ | 水平方向采样数 | 与转速、PRF 和扫描方式有关 |
| $\Delta\theta_h$ | 水平角分辨率 | 数值越小，点云越密 |
{.data-table .math-symbols}

距离 $R$ 处的相邻点间距近似为：

$$
        d_{\perp}\approx R\,\Delta\theta
        $$

| 符号 | 含义 | 影响 |
| --- | --- | --- |
| $R$ | 目标距离 | 距离越远，同样角分辨率对应的点越稀 |
| $\Delta\theta$ | 水平或垂直角分辨率 | 必须同时看水平和垂直方向 |
| $d_{\perp}$ | 邻近点的横向间距 | 决定小目标是否还能被多个点覆盖 |
{.data-table .math-symbols}

扫描式激光雷达的点频可以用水平线数、垂直线数和帧率估算：

$$
        N_p=N_hN_vf_s
        $$

| 符号 | 含义 | 注意事项 |
| --- | --- | --- |
| $N_h$ | 每圈水平采样数 | 受转速与脉冲重复频率限制 |
| $N_v$ | 垂直通道数 | 机械多线或固态分区数量 |
| $f_s$ | 扫描帧率 | 提高帧率通常会降低单帧角密度 |
| $N_p$ | 每秒点数 | 厂商口径可能只计算有效回波，需要核对 |
{.data-table .math-symbols}

面阵激光雷达使用二维探测器阵列一次照亮视场，单帧像素数近似为：

$$
        N_p^{f}=N_xN_y
        $$

| 符号 | 含义 | 影响 |
| --- | --- | --- |
| $N_x,N_y$ | 面阵探测器横向、纵向像素数 | 直接决定深度图分辨率 |
| $N_p^{f}$ | 单帧像素数 | 点数高不等于远距性能好，还要看峰值功率与曝光 |
{.data-table .math-symbols}

{{< article-figure src="assets/images/sensor-lidar-geometry.svg" alt="扫描式激光雷达与面阵激光原理" caption="图 1：左侧通过逐点扫描形成点云，右侧通过面阵曝光一次得到整片深度图。" >}}

### 扫描式与面阵式的差别 {#compare}

| 维度 | 扫描式激光雷达 | 面阵激光雷达 |
| --- | --- | --- |
| 成像方式 | 逐点或逐线扫描 | 一次曝光得到整片深度图 |
| 点云密度 | 可按扫描模式调节 | 由探测器阵列与视场决定 |
| 远距能力 | 通常更强，可集中激光能量 | 受峰值功率、曝光和眼安全限制 |
| 运动畸变 | 扫描期间平台运动会造成逐点时间差 | 一帧内近似同时曝光，畸变较小 |
| 近距避障 | 存在扫描盲区与点云稀疏问题 | 近距离深度图直观，适合降落和避障 |
| 环境光 | 窄带滤光后较稳健 | 强日照下更容易受背景光影响 |
| 机械可靠性 | 机械旋转或 MEMS 结构有磨损与振动问题 | 无宏观旋转部件，适合小型无人机 |
{.data-table}

### 运动畸变与时间同步 {#motion}

扫描式激光雷达的一帧点云不是同一时刻采集的。平台在扫描周期内发生旋转和平移，会使同一帧中的点落在错误位置。旋转造成的角位移近似为：

$$
        \Delta\phi=\omega T_s
        $$

| 符号 | 含义 | 影响 |
| --- | --- | --- |
| $\omega$ | 平台角速度 | 快速偏航和俯仰会放大畸变 |
| $T_s$ | 扫描周期 | 帧率越低，单帧时间跨度越长 |
| $\Delta\phi$ | 扫描期间角位移 | 需要 IMU 或位姿做逐点补偿 |
{.data-table .math-symbols}

去畸变的基本思路是把每个点按采集时刻变换到统一参考时刻：

```plain {label="TEXT / MOTION DESKEW"}
for each point p_i:
    t_i = scan_start + point_time_offset(i)
    T_ref_i = T_world_body(t_ref)^-1 * T_world_body(t_i)
    p_ref = T_ref_i * p_i
```

面阵激光虽然单帧内近似同步，但仍然需要与相机、IMU 和飞控时间对齐。帧率越高，单帧积分时间越短，但信噪比可能下降。

### 点云质量、回波与环境

- 玻璃、水面和黑色低反射率目标可能没有有效回波。
- 雨、雾、烟尘会造成散射和虚假点；多回波可以区分植被与硬目标。
- 强日照会增加背景光噪声，面阵激光尤其需要窄带滤光与曝光控制。
- 激光发散角决定远距离光斑大小。光斑大于目标时，测到的是目标与背景的混合结果。
- 点云强度受目标反射率、入射角和距离共同影响，不能直接当作视觉灰度图。

```mermaid {label="DIAGRAM · LIDAR SELECTION"}
flowchart TD
  A["Mission: UAV 3D perception"] --> B{"Need dense near-field depth?"}
  B -- Yes --> C["Flash area-array LiDAR"]
  B -- No --> D{"Need long range or wide scan?"}
  D -- Yes --> E["Scanning LiDAR"]
  D -- No --> F["Stereo / structured light / radar"]
  C --> G["Check eye safety, sunlight and frame rate"]
  E --> H["Check point rate, FOV and motion compensation"]
  G --> I["Calibrate extrinsics and publish PointCloud2"]
  H --> I
```

## 关键配置 {#config}

| 参数 | 示例 | 说明 |
| --- | --- | --- |
| `model` | `mid-range scanning lidar` | 以实际型号和固件版本为准 |
| `range` | `0.1 m 至 120 m` | 远距指标通常对应高反射率目标与低环境光 |
| `point_rate` | `240000 pts/s` | 比较时确认是原始点还是有效回波 |
| `horizontal_fov` | `360°` | 无人机避障常需要覆盖机体四周 |
| `vertical_fov` | `-25° 至 +15°` | 俯仰覆盖决定地面与上方障碍可见性 |
| `angular_resolution` | `0.2°` | 与距离共同决定点间距 |
| `frame_rate` | `10 Hz` | 与扫描周期、点频和运动补偿相关 |
| `returns` | `2` | 双回波有助于穿透植被和识别玻璃后目标 |
| `sync` | `PPS + PTP` | 与相机、IMU 和飞控统一时间基准 |
| `output_frame` | `lidar_link` | 点云消息必须携带明确坐标系 |
{.data-table}

```yaml {label="YAML / LIDAR CONFIG"}
lidar:
  range_m: [0.1, 120.0]
  point_rate: 240000
  fov_deg: {horizontal: 360.0, vertical: [-25.0, 15.0]}
  angular_resolution_deg: 0.2
  frame_rate_hz: 10
  returns: 2
  timestamp_source: ptp
  pointcloud_topic: /lidar/points
```

## 实施步骤 {#workflow}

- <strong>确认量程条件：</strong>用真实目标反射率、日照和天气测试，而不是只看数据手册的最大值。
- <strong>验证视场与盲区：</strong>把雷达装到机体上后检查桨叶、起落架、机臂和吊舱是否遮挡扫描面。
- <strong>完成时间同步：</strong>记录 PPS、PTP 与驱动时间戳，核对一帧点云的起止时间。
- <strong>做运动补偿：</strong>在悬停、平移和快速偏航下对比去畸变前后的墙面、地面和杆状目标。
- <strong>标定外参：</strong>使用角点、平面或多传感器标定靶标，验证点云到相机和机体的变换。
- <strong>接入 ROS2：</strong>统一 `frame_id`、QoS、点云字段和发布频率，检查下游点云模型的输入范围。
{.check-list}

```cpp {label="CPP / PUBLISH POINTCLOUD2"}
auto cloud = std::make_shared<sensor_msgs::msg::PointCloud2>();
cloud->header.stamp = capture_stamp;
cloud->header.frame_id = "lidar_link";
cloud->height = 1;
cloud->width = points.size();
cloud->is_dense = false;
cloud->point_step = sizeof(PointXYZI);
cloud->row_step = cloud->point_step * cloud->width;
cloud->fields = make_fields();
cloud->data.resize(cloud->row_step);
std::memcpy(cloud->data.data(), points.data(), cloud->data.size());
publisher_->publish(*cloud);
```

## 验证与排障 {#troubleshoot}

| 现象 | 可能原因 | 检查与修复 |
| --- | --- | --- |
| 最大量程不达预期 | 目标反射率低、雨雾、日照强或光斑扩散 | 用标准反射板在夜间与白天分别测试 |
| 墙面在运动时弯曲 | 扫描期间平台运动，未做逐点去畸变 | 引入 IMU / 位姿，按点时间补偿 |
| 点云整体方向偏转 | 外参旋转顺序或坐标系约定错误 | 检查 `lidar_link`、`base_link` 与 rosbag 时间 |
| 近处出现大黑洞 | 安装遮挡、最低俯角或近距盲区 | 调整安装位置，结合超声 / 面阵激光补盲 |
| 玻璃和水面缺失 | 镜面反射或无回波 | 使用多回波、不同入射角或融合其他传感器 |
| 相机与点云不对齐 | 外参、时间戳或相机内参错误 | 用标定板和静态场景重投影验证 |
| 点云模型精度突然下降 | 输入范围、体素尺寸或点数上限与训练不一致 | 对齐训练 / 板端预处理契约 |
{.data-table}
