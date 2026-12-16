+++
title = "单目与双目相机：成像模型、标定与深度计算"
description = "无人机视觉传感器相机基础：针孔投影、内参外参、畸变、双目基线、视差深度、同步与标定验证。"
date = "2026-12-14"
draft = false
navActive = "sensors"
footerVariant = "boards"
eyebrow = "SENSORS / MONOCULAR & STEREO"
heroTitle = "单目与双目相机：<br>成像模型、标定与深度计算"
lead = "相机不只是“把画面送进模型”。焦距、像元、快门、基线与同步共同决定图像能否测距、能否在运动平台上保持稳定，以及算法看到的世界是否和标定文件一致。"
read = "12 MIN READ"
heroTags = ["Camera", "Stereo", "Calibration"]
crumbLabel = "传感器"
crumbURL = "topics/sensors.html"
crumbCurrent = "Camera / Stereo"
prevURL = "notes/llm-vlm-uav.html"
prevKicker = "← PREVIOUS / LARGE MODEL"
prevTitle = "Qwen2.5-VL 视觉语言模型"
nextURL = "notes/eo-ir-laser-pod.html"
nextKicker = "NEXT / EO-IR POD"
nextTitle = "双光与三光吊舱 →"
footerLead = "一句话总结："
footerNote = "单目相机的核心限制是尺度不可观测，双目相机的核心限制是视差误差随距离平方放大。先固定分辨率、曝光、同步和坐标系，再讨论算法精度。"
footerTags = ["相机", "双目", "标定", "深度"]
order = 2
archiveOrder = 1
archiveCategory = "传感器"
cardCategory = "传感器 · 相机"
cardDescription = "从针孔投影、内参畸变和双目基线出发，理解尺度缺失、视差深度与误差传播。"
cardRead = "9 MIN"
cardTags = ["CAMERA", "STEREO"]
filterCategories = "sensors"
cardAccent = ""
showToc = true
math = true
[[articleToc]]
id = "scope"
label = "问题边界"
[[articleToc]]
id = "pinhole"
label = "单目成像模型"
[[articleToc]]
id = "distortion"
label = "畸变与标定"
[[articleToc]]
id = "stereo"
label = "双目深度"
[[articleToc]]
id = "sync"
label = "同步与运动约束"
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
order = 12
title = "单目与双目相机：成像模型、标定与深度计算"
category = "传感器 · 相机"
description = "针孔投影、内参畸变、双目基线、视差深度、误差传播、时间同步与标定验证。"
tags = "传感器 相机 双目 标定 深度 视差 内参 外参"
date = "2026.12.14"
read = "9 MIN"
+++

相机是无人机最常用、也最容易被低估的传感器。分辨率、焦距、像元尺寸、快门方式、曝光时间和安装基线，会共同决定图像能看到什么、能测多准，以及算法在运动平台上是否还能稳定工作。

本文从针孔成像和双目三角测量出发，说明单目相机的尺度缺失、双目深度误差的来源、相机标定与同步方法，并给出一套可以在机载平台上执行的参数核验流程。

## 问题边界 {#scope}

### 适用场景

- 为 YOLO、跟踪、视觉定位和 VLM 关键帧提供稳定图像输入。
- 在近距离避障、目标测距、降落引导和吊舱目标定位中使用单目或双目相机。
- 对现有相机做内参、畸变、双目外参和硬件同步复核。

### 运行环境

- 相机接口可以是 USB3、GigE、MIPI CSI-2 或工业相机采集卡。
- 计算平台包括 Jetson、RK3588、Ascend 310P / 310B 与 x86 GPU。
- ROS2 侧通常发布 `sensor_msgs/msg/Image`、`sensor_msgs/msg/CameraInfo` 和 `sensor_msgs/msg/Imu`。

| 项目 | 本文约定 |
| --- | --- |
| 输入 | 原始图像、相机内参、畸变系数、双目外参、曝光与时间戳 |
| 输出 | 去畸变图像、像素坐标、归一化视线、双目深度图或目标三维点 |
| 标定目标 | 重投影误差可解释；双目极线对齐；时间戳来源明确 |
| 评价指标 | 重投影 RMS、视差误差、深度误差、同步偏差、帧率与图像延迟 |
{.data-table}

## 技术方案 {#pinhole}

### 单目成像模型

针孔模型把三维点投影到像素平面。世界点先通过外参变换到相机坐标系，再由内参矩阵映射到像素坐标：

$$
        s\begin{bmatrix}u\\v\\1\end{bmatrix}
        =K\begin{bmatrix}R & t\end{bmatrix}
        \begin{bmatrix}X_w\\Y_w\\Z_w\\1\end{bmatrix},
        \qquad
        K=\begin{bmatrix}f_x&0&c_x\\0&f_y&c_y\\0&0&1\end{bmatrix}
        $$

| 符号 | 含义 | 工程影响 |
| --- | --- | --- |
| $u,v$ | 像素坐标 | 必须明确原点在左上角还是图像中心 |
| $f_x,f_y$ | 以像素为单位的焦距 | 决定视场角与像素角分辨率 |
| $c_x,c_y$ | 主点 | 装配偏差会让主点偏离几何中心 |
| $R,t$ | 相机相对世界系的外参 | 与云台角、机体姿态和时间同步强相关 |
| $s$ | 投影尺度因子 | 单目图像本身无法唯一恢复绝对尺度 |
{.data-table .math-symbols}

在固定分辨率下，水平与垂直视场角近似为：

$$
        \mathrm{FOV}_h=2\arctan\left(\frac{W}{2f_x}\right),
        \qquad
        \mathrm{FOV}_v=2\arctan\left(\frac{H}{2f_y}\right)
        $$

| 符号 | 含义 | 注意事项 |
| --- | --- | --- |
| $W,H$ | 图像宽高 | 必须与标定时分辨率完全一致 |
| $f_x,f_y$ | 像素焦距 | 裁剪、缩放和 binning 后需要重新标定或换算 |
| $\mathrm{FOV}_h,\mathrm{FOV}_v$ | 水平、垂直视场角 | 不要用镜头标称焦距直接代替像素焦距 |
{.data-table .math-symbols}

{{< article-figure src="assets/images/sensor-depth-geometry.svg" alt="单目针孔投影与双目三角测量原理" caption="图 1：左为针孔投影与焦距关系，右为双目基线、视差和深度误差传递。" >}}

### 镜头畸变与标定

广角镜头通常同时存在径向畸变和切向畸变。归一化坐标 $(x,y)$ 经过畸变后得到 $(x_d,y_d)$：

$$
        \begin{aligned}
        r^2&=x^2+y^2,\\
        x_d&=x(1+k_1r^2+k_2r^4+k_3r^6)+2p_1xy+p_2(r^2+2x^2),\\
        y_d&=y(1+k_1r^2+k_2r^4+k_3r^6)+p_1(r^2+2y^2)+2p_2xy
        \end{aligned}
        $$

| 符号 | 含义 | 标定检查 |
| --- | --- | --- |
| $k_1,k_2,k_3$ | 径向畸变系数 | 边缘直线是否仍保持直线 |
| $p_1,p_2$ | 切向畸变系数 | 镜头与传感器是否平行安装 |
| $r$ | 归一化像点到主点的半径 | 画面边缘误差通常更明显 |
| $x_d,y_d$ | 畸变后的归一化坐标 | 去畸变后应与内参矩阵一致 |
{.data-table .math-symbols}

标定板覆盖范围应接近真实工作视场。只使用画面中央的小棋盘格，往往会在边缘留下明显残差。变焦镜头、自动对焦镜头和更换滤镜后都不能沿用旧内参。

```mermaid {label="DIAGRAM · CAMERA CALIBRATION"}
flowchart LR
  A["Raw image"] --> B["Detect calibration targets"]
  B --> C["Estimate K and distortion"]
  C --> D["Stereo extrinsics"]
  D --> E["Rectify and verify epipolar lines"]
  E --> F["Publish CameraInfo"]
  F --> G["Detection / depth / tracking"]
```

### 单目尺度与双目深度

单目相机可以恢复视线方向，但不能仅凭一帧图像恢复绝对距离。若已知目标物理高度 $H_o$、成像高度 $h_p$ 和像素焦距 $f_y$，可以得到估计距离：

$$
        Z=\frac{f_yH_o}{h_p}
        $$

| 符号 | 含义 | 误差来源 |
| --- | --- | --- |
| $H_o$ | 目标真实高度 | 类别变化和姿态变化会破坏假设 |
| $h_p$ | 目标在图像中的像素高度 | 分割边缘、遮挡和运动模糊会引入误差 |
| $f_y$ | 垂直像素焦距 | 缩放后未同步换算会系统性偏大或偏小 |
| $Z$ | 估计距离 | 只适用于已知尺度目标，不应代替通用测距 |
{.data-table .math-symbols}

双目相机通过固定基线获得尺度。完成极线校正后，同一点在左右图像的横坐标差为视差：

$$
        Z=\frac{fB}{d},\qquad d=x_l-x_r
        $$

| 符号 | 含义 | 工程影响 |
| --- | --- | --- |
| $f$ | 校正后的像素焦距 | 左右相机焦距应一致或已重采样 |
| $B$ | 双目基线 | 基线越大，远距离误差越小，但近距盲区越大 |
| $d$ | 视差 | 亚像素匹配精度直接决定深度质量 |
| $Z$ | 目标深度 | 近距离精度高，远距离误差快速增大 |
{.data-table .math-symbols}

深度误差会随距离平方增长：

$$
        \sigma_Z\approx\frac{Z^2}{fB}\sigma_d
        $$

| 符号 | 含义 | 参数选择 |
| --- | --- | --- |
| $\sigma_d$ | 视差标准差 | 受纹理、曝光、匹配算法和标定误差影响 |
| $\sigma_Z$ | 深度标准差 | 可用于反推指定距离下的精度预算 |
| $Z$ | 观测距离 | 远距场景需要更长基线或主动纹理 |
{.data-table .math-symbols}

### 同步、曝光与运动约束 {#sync}

- 双目必须使用硬件触发或同一时钟源，滚动快门会让左右图像在快速运动时产生不同的行曝光时间。
- 相机与 IMU、激光雷达和云台之间应统一时间基准，优先使用 PPS、PTP 或触发计数。
- 室外高动态场景要避免自动曝光相互振荡；双目相机应锁定曝光或采用同步曝光控制。
- 快门时间过长会产生拖影；快门过短则会增加噪声。
- 相机安装外参必须包含平移和旋转；云台转动后不能继续使用固定外参。

## 关键配置 {#config}

| 参数 | 示例 | 说明 |
| --- | --- | --- |
| `width` / `height` | `1920 × 1080` | 训练、标定和部署必须使用同一分辨率 |
| `fps` | `30` | 与曝光时间、带宽和推理频率共同约束 |
| `pixel_size` | `3.45 µm` | 用于估算像元角分辨率与低照度性能 |
| `focal_length` | `8 mm` | 镜头标称值，不能代替像素焦距 |
| `baseline` | `120 mm` | 双目基线，需同时评估近距盲区与远距误差 |
| `trigger` | `hardware` | 双目优先硬件同步，避免软件延时抖动 |
| `rectify` | `true` | 双目运行前完成极线校正 |
| `timestamp_source` | `driver monotonic` | 记录采集时刻而不是推理完成时刻 |
{.data-table}

```yaml {label="YAML / CAMERA CONFIG"}
camera:
  width: 1920
  height: 1080
  fps: 30
  exposure_us: 6000
  gain: 2.0
  trigger: hardware
stereo:
  baseline_m: 0.12
  rectify: true
  min_depth_m: 0.5
  max_depth_m: 30.0
```

## 实施步骤 {#workflow}

- <strong>固定输入契约：</strong>降分辨率、binning、裁剪和翻转必须固化成配置，并记录与标定的对应关系。
- <strong>采集标定数据：</strong>覆盖画面中心和边缘、不同距离、不同倾斜角度，保留原始图像和标定板检测结果。
- <strong>检查重投影误差：</strong>分别查看左右相机 RMS、边缘区域残差和双目极线误差，不只看一个总体数值。
- <strong>验证深度：</strong>在 1 m、3 m、5 m、10 m 等距离放置已知尺寸靶标，统计中心与边缘区域的深度偏差。
- <strong>检查同步：</strong>让高频闪烁源或运动靶标同时进入左右画面，确认帧号和曝光时刻一致。
- <strong>接入链路：</strong>发布图像、`CameraInfo` 和时间戳，检查下游节点的坐标系与队列延迟。
{.check-list}

```python {label="PYTHON / STEREO DEPTH"}
def depth_from_disparity(disparity_px, fx_px, baseline_m):
    if disparity_px <= 0.0:
        return float("inf")
    return fx_px * baseline_m / disparity_px


def depth_sigma(z_m, fx_px, baseline_m, disparity_sigma_px=0.2):
    return z_m * z_m * disparity_sigma_px / (fx_px * baseline_m)
```

## 验证与排障 {#troubleshoot}

| 现象 | 可能原因 | 检查与修复 |
| --- | --- | --- |
| 图像边缘弯曲 | 畸变模型缺失或标定覆盖不足 | 改用完整畸变模型，扩大标定板覆盖范围 |
| 双目极线不水平 | 外参错误、图像翻转或时间不同步 | 检查 rectify 流程、帧号与硬件触发 |
| 近处深度空洞多 | 基线过长、纹理不足、曝光不同步 | 缩短基线、补光或改用主动纹理 |
| 远处深度抖动大 | 视差接近零、基线不足 | 限制有效量程，结合激光测距或其他传感器 |
| 白天正常、夜间模糊 | 曝光时间过长或增益过高 | 限制快门、增加照明或改用近红外相机 |
| 标定 RMS 低但定位不准 | 标定板只覆盖中心或外参坐标方向错误 | 分区残差、坐标系和实际安装尺寸复核 |
| 检测框随时间漂移 | 时间戳延迟、云台角未同步 | 对齐采集、姿态与云台消息时间基准 |
{.data-table}
