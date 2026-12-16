+++
title = "双光与三光吊舱：可见光、红外与激光测距"
description = "无人机光电吊舱的通道组成、可见光与红外参数、激光测距、光轴校准、云台稳定和目标地理定位方法。"
date = "2026-12-13"
draft = false
navActive = "sensors"
footerVariant = "boards"
eyebrow = "SENSORS / ELECTRO-OPTICAL POD"
heroTitle = "双光与三光吊舱：<br>可见光、红外与激光测距"
lead = "多光吊舱的价值不是“通道数量”，而是把可见光语义、红外热发现和激光距离对齐到同一条时间与坐标链。光轴偏差一毫弧度，远距离目标就可能偏出几十米。"
read = "11 MIN READ"
heroTags = ["EO / IR", "Laser", "Geolocation"]
crumbLabel = "传感器"
crumbURL = "topics/sensors.html"
crumbCurrent = "EO / IR / Laser"
prevURL = "notes/camera-depth-calibration.html"
prevKicker = "← PREVIOUS / CAMERA"
prevTitle = "单目与双目相机"
nextURL = "notes/lidar-area-array.html"
nextKicker = "NEXT / LIDAR"
nextTitle = "激光雷达与面阵激光 →"
footerLead = "一句话总结："
footerNote = "双光与三光吊舱只有把多波段图像、激光距离、云台角和飞控姿态对齐到同一条时间与坐标链，才能从“看画面”升级为可信的目标定位。"
footerTags = ["吊舱", "红外", "激光测距", "目标定位"]
order = 3
archiveOrder = 3
archiveCategory = "传感器"
cardCategory = "传感器 · 吊舱"
cardDescription = "梳理光电通道、NETD、激光斜距、光轴校准、云台稳定与目标地理定位链路。"
cardRead = "8 MIN"
cardTags = ["EO / IR", "LASER"]
filterCategories = "sensors"
cardAccent = "cool"
showToc = true
math = true
[[articleToc]]
id = "scope"
label = "问题边界"
[[articleToc]]
id = "channels"
label = "通道职责"
[[articleToc]]
id = "optics"
label = "可见光与红外"
[[articleToc]]
id = "laser"
label = "激光测距与定位"
[[articleToc]]
id = "sync"
label = "云台与时间一致性"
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
order = 13
title = "双光与三光吊舱：可见光、红外与激光测距"
category = "传感器 · 吊舱"
description = "可见光、红外与激光通道，以及 FOV、IFOV、NETD、光轴校准、云台稳定和目标地理定位。"
tags = "传感器 吊舱 可见光 红外 激光测距 光轴 云台 定位"
date = "2026.12.13"
read = "8 MIN"
+++

双光和三光吊舱把不同波段、不同尺度的观测能力装进同一个稳定平台。可见光提供纹理与语义，红外提供热目标与夜间观测，激光测距提供绝对距离和目标地理定位所需的尺度。

本文按“双光 = 可见光 + 激光测距、三光 = 可见光 + 红外 + 激光测距”的语境展开。产业界也会把“可见光 + 红外”的双传感器吊舱称为双光吊舱，因此采购和接口对接时必须以实际通道清单为准，不能只依赖名称。

## 问题边界 {#scope}

### 适用场景

- 巡检、搜救、森林防火、电力巡线和夜间目标搜索。
- 对检测到的目标进行人工复核、激光测距和地理定位。
- 将吊舱图像、姿态、云台角、激光距离与飞控状态统一接入 ROS2。

### 运行环境

- 可见光、红外和激光通道可以由同一图像处理板输出，也可以各自通过网口或串口输出。
- 云台通过 MAVLink、CAN、RS422、以太网或厂商 SDK 控制。
- 时间同步依赖 PPS、PTP、GPS 时间或飞控触发；姿态与云台角必须与图像帧对应。

| 项目 | 本文约定 |
| --- | --- |
| 输入 | 可见光帧、红外帧、激光斜距、云台角、机体姿态、无人机位置 |
| 输出 | 去云台稳定的视线、目标距离、目标经纬高、复核截图与状态告警 |
| 关键参数 | 分辨率、像元尺寸、焦距、FOV、NETD、激光量程、测距精度、稳定精度 |
| 工程约束 | 光轴一致性、时间同步、坐标变换、目标运动、激光回波与安全等级 |
{.data-table}

## 技术方案 {#channels}

### 三类通道的职责

| 通道 | 主要能力 | 不应承担的工作 | 关键参数 |
| --- | --- | --- | --- |
| 可见光 | 纹理、颜色、形状、细节与算法检测 | 夜间无补光时的热目标发现 | 分辨率、焦距、快门、动态范围 |
| 红外 | 热辐射、夜间目标与温度异常 | 依赖颜色的语义判断 | 波段、NETD、像元间距、帧率 |
| 激光测距 | 单点绝对斜距与尺度约束 | 大范围面扫描或点云建图 | 量程、重复精度、发散角、PRF |
{.data-table}

可见光、红外和激光不是三张互相独立的画面。只有完成光轴校准、时间对齐和坐标变换之后，才能把“某个像素上的目标”和“某个激光距离”解释为同一个三维点。

{{< article-figure src="assets/images/sensor-pod-geometry.svg" alt="双光与三光吊舱目标定位原理" caption="图 1：可见光、红外与激光共用的目标视线，最终通过云台角、机体姿态和激光斜距完成地理定位。" >}}

### 可见光与红外的成像参数 {#optics}

红外探测器常用像元间距和焦距描述空间分辨率。单个探测器像元对应的瞬时视场角为：

$$
        \mathrm{IFOV}=\frac{p}{f},
        \qquad
        \mathrm{FOV}_h\approx\frac{N_hp}{f}
        $$

| 符号 | 含义 | 选型说明 |
| --- | --- | --- |
| $p$ | 探测器像元间距 | 常见量级为微米级，必须与镜头焦距一起看 |
| $f$ | 镜头焦距 | 焦距越长，看得越远，但视场越窄 |
| $N_h$ | 水平像元数 | 分辨率不是唯一指标，还要看 NETD 与镜头质量 |
| $\mathrm{IFOV}$ | 瞬时视场角 | 决定远距离目标占据多少像素 |
| $\mathrm{FOV}_h$ | 水平视场角 | 搜索结果与跟踪视场需要平衡 |
{.data-table .math-symbols}

目标在焦平面上的像元尺寸近似为：

$$
        n_p\approx\frac{H_t}{R\,\mathrm{IFOV}}
        $$

| 符号 | 含义 | 应用 |
| --- | --- | --- |
| $H_t$ | 目标特征尺寸 | 例如车辆宽度或人员高度 |
| $R$ | 目标距离 | 可来自激光测距或外部先验 |
| $n_p$ | 目标覆盖的像元数 | 可用于估算检测所需分辨率 |
| $\mathrm{IFOV}$ | 瞬时视场角 | 与焦距、像元间距共同决定识别距离 |
{.data-table .math-symbols}

红外相机的噪声等效温差 `NETD` 越小，越容易分辨低对比热目标。但 `NETD` 不能抵消大气衰减、镜头污染、窗口反射和背景温差过小的问题。

### 激光测距与目标定位 {#laser}

脉冲飞行时间激光测距通过发射与回波的时间差计算斜距：

$$
        R=\frac{c\Delta t}{2}
        $$

| 符号 | 含义 | 误差来源 |
| --- | --- | --- |
| $c$ | 光速 | 大气折射率会带来小幅修正 |
| $\Delta t$ | 发射到回波的时间差 | 计时分辨率、回波强度和阈值设置 |
| $R$ | 激光斜距 | 多回波时要明确选用首回波还是末回波 |
{.data-table .math-symbols}

若目标在相机系中的单位视线为 $\mathbf{d}_c$，吊舱到机体的旋转为 $\mathbf{C}_{c}^{b}$，机体到导航系的旋转为 $\mathbf{C}_{b}^{n}$，则目标位置可以写成：

$$
        \mathbf{p}^{n}=\mathbf{p}_{uav}^{n}+\mathbf{C}_{b}^{n}\mathbf{C}_{c}^{b}L\mathbf{d}_{c}
        $$

| 符号 | 含义 | 工程检查 |
| --- | --- | --- |
| $\mathbf{p}^{n}$ | 目标在导航系中的位置 | 明确使用 WGS84、局部 ENU 还是局部 NED |
| $\mathbf{p}_{uav}^{n}$ | 无人机位置 | 与图像曝光时刻的飞控位置对齐 |
| $\mathbf{C}_{b}^{n}$ | 机体到导航系旋转 | 姿态角顺序和坐标系必须一致 |
| $\mathbf{C}_{c}^{b}$ | 吊舱相机到机体旋转 | 包含安装角、云台角和光轴偏差 |
| $L$ | 激光斜距 | 不要误用水平距离或目标高度差 |
| $\mathbf{d}_{c}$ | 相机系单位视线 | 需要去畸变并考虑激光与相机光轴偏差 |
{.data-table .math-symbols}

如果激光光轴与相机光轴存在固定小角度偏差，直接把激光距离乘以像素视线会在地面产生明显定位误差。工程上应通过远距离靶标或控制点同时校准相机光轴与激光光轴，并保留残差表。

### 云台稳定与时间一致性 {#sync}

吊舱稳定系统主要抵消机体角运动，不能消除目标自身运动。目标定位误差至少来自以下链路：

- 图像曝光时刻与飞控姿态时间不一致。
- 云台编码器角度与图像帧号不一致。
- 相机、红外与激光通道的触发时刻不一致。
- 目标在激光测距与图像曝光之间移动。
- 激光打在目标前方的树枝、电线或地面上，但相机看到的是目标本体。

对运动目标，短时间内的位置误差可以用目标速度和链路时延估算：

$$
        \epsilon_v\approx v_t\tau
        $$

| 符号 | 含义 | 影响 |
| --- | --- | --- |
| $v_t$ | 目标速度 | 车辆、船只和人员差异很大 |
| $\tau$ | 从曝光到定位发布的端到端时延 | 必须按 P50 / P95 统计 |
| $\epsilon_v$ | 由目标运动造成的定位偏差 | 高速目标需要预测或缩短时延 |
{.data-table .math-symbols}

```mermaid {label="DIAGRAM · MULTI-SENSOR POD PIPELINE"}
flowchart LR
  A["Visible / IR frame"] --> B["Timestamp validation"]
  C["Laser range"] --> B
  D["Gimbal angles"] --> B
  E["PX4 attitude + position"] --> B
  B --> F["Boresight and extrinsic transform"]
  F --> G["Target ray + range"]
  G --> H["Geolocation and uncertainty"]
  H --> I["ROS2 result + review image"]
```

### 光轴校准与验收

- <strong>可见光内参：</strong>焦距、主点、畸变和实际输出分辨率。
- <strong>红外与可见光配准：</strong>固定变焦档位下的单应矩阵或几何变换。
- <strong>激光与相机光轴：</strong>远距离靶标、不同方位角与俯仰角下的系统性偏差。

变焦、对焦、红外镜头切换、窗口拆卸或更换安装支架后，旧校准结果可能失效。校准应在真实工作温度和典型距离下复测。

## 关键配置 {#config}

| 参数 | 示例 | 说明 |
| --- | --- | --- |
| `visible_resolution` | `1920 × 1080` | 固定主码流分辨率，避免算法输入漂移 |
| `ir_resolution` | `640 × 512` | 同时记录镜头焦距与像元间距 |
| `ir_netd` | `≤ 40 mK` | 反映热对比分辨能力，不等同于测距能力 |
| `laser_range` | `5 m 至 3000 m` | 实际可用量程受目标反射率和天气影响 |
| `laser_accuracy` | `±1 m` | 与重复精度、回波阈值和目标特性有关 |
| `laser_divergence` | `0.3 mrad` | 远距离光斑会变大，可能打到背景 |
| `stabilization` | `±0.1°` | 必须写明测试条件和角速度 |
| `sync_source` | `PPS + trigger` | 图像、云台、激光和姿态统一时间基准 |
| `output_frame` | `camera / body / ENU` | 输出必须显式携带坐标系和单位 |
{.data-table}

```yaml {label="YAML / POD CONFIG"}
pod:
  visible: {width: 1920, height: 1080, fps: 30}
  infrared: {width: 640, height: 512, fps: 25}
  laser: {range_m: 3000, accuracy_m: 1.0, divergence_mrad: 0.3}
  gimbal: {pitch_deg: [-120, 30], yaw_deg: [-180, 180]}
  sync: {source: pps, capture_trigger: true}
  output_frame: enu
```

## 实施步骤 {#workflow}

- <strong>记录真实模式：</strong>锁定可见光分辨率、红外档位、镜头焦距、激光 PRF 和云台控制模式。
- <strong>做时间对齐：</strong>用高频闪烁源或同步靶标同时记录图像帧号、激光触发和姿态时间戳。
- <strong>完成单通道标定：</strong>先验证可见光和红外内参，再验证两者配准，最后校准激光光轴。
- <strong>验证远距离：</strong>在多个距离和多个云台角下测量已知控制点，统计水平、垂直和沿视线误差。
- <strong>接入坐标链：</strong>从像素到相机、吊舱、机体、导航系逐级检查旋转顺序与单位。
- <strong>建立降级规则：</strong>激光无回波、红外断流、姿态超时和目标运动过快时必须输出无效标志。
{.check-list}

```python {label="PYTHON / TARGET GEOLOCATION"}
def geolocate(uav_ned, attitude_nb, gimbal_bc, ray_c, slant_range_m):
    ray_b = gimbal_bc @ normalize(ray_c)
    ray_n = attitude_nb @ ray_b
    return uav_ned + slant_range_m * ray_n


def quality_ok(range_m, echo_snr_db, age_ms, max_age_ms=80):
    return 0.0 < range_m < 3000.0 and echo_snr_db > 8.0 and age_ms <= max_age_ms
```

## 验证与排障 {#troubleshoot}

| 现象 | 可能原因 | 检查与修复 |
| --- | --- | --- |
| 可见光与红外目标不重合 | 配准失效、变焦档位改变、窗口形变 | 按实际档位重做配准并检查安装结构 |
| 激光始终打在地面 | 光轴偏低、发散角过大或目标超出光斑 | 校准光轴，核对光斑尺寸和目标距离 |
| 定位点随云台角周期性漂移 | 云台角零位或旋转方向错误 | 用正北、正东和俯仰极限点验证旋转矩阵 |
| 目标在画面中正确但经纬度偏移 | 姿态时间不同步、坐标系混用 | 对齐曝光时刻，统一 NED / ENU 与角度单位 |
| 红外夜间图像噪声大 | 高增益、镜头温度变化或未做非均匀校正 | 执行 NUC，等待热稳定并记录 NETD 条件 |
| 激光偶发无效 | 低反射率、雨雾、玻璃或远距离衰减 | 输出质量标志，限制量程并增加重试策略 |
| 目标快速运动时定位滞后 | 链路时延、目标运动或跟踪器延迟 | 统计 P95 时延，使用时间戳预测并限制适用速度 |
{.data-table}
