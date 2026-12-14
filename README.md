# AERIAL PERCEPTION

一个面向无人机视觉感知与边缘 AI 部署的纯静态个人知识库。

七个一级板块：

1. **目标检测**：常用检测模型、模型训练、算法实践与新算法学习
2. **目标跟踪**：常用跟踪算法、跟踪模型与训练、算法实践与新算法学习
3. **模型边缘端部署**：Jetson、RK3588、华为昇腾 310P、昇腾 310B 的经验和坑
4. **无人机中间件 ROS2**：节点、DDS、QoS、launch、传感器与机载系统集成
5. **飞控与通信**：PX4、飞控与智控通信、MAVLink、MAVROS2、μXRCE-DDS 与无人机链路
6. **大模型**：Transformer、视觉语言模型、开放词汇感知、LoRA、量化与边缘推理
7. **传感器**：单目 / 双目相机、双光与三光吊舱、激光雷达、面阵激光、标定与时间同步

## 特点

- 纯 HTML / CSS / JavaScript，静态部署无需运行时构建
- 全站提供“博客 / 学习系列 / 时间轴”三入口，七个板块内部也可快速切换
- 全站总时间轴与七个板块独立时间轴，按日期回看技术博客与实践记录
- WebGL2 Digital Glitch 深色 / 亮色切换，支持主题持久化与 CSS 降级
- 首页 Lathe 蓝图无人机：逐笔绘图、悬停显露、全屏起飞、鼠标跟随与旋翼光带
- Prism 代码语法高亮、行号与复制，兼容 Python、C/C++、Shell、YAML、JSON、TOML 等文章代码
- 本地 KaTeX 数学公式渲染，独立公式使用边框式公式框并配符号说明表，不依赖 CDN
- Mermaid 图表按需加载、明暗主题自适应、移动端滚动与“放大查看”
- 站内搜索、分类筛选、文章目录、代码复制
- 响应式布局，支持桌面与移动端
- 自带 GitHub Pages 自动部署工作流
- 使用相对路径，既能部署到 `username.github.io`，也能部署到 `username.github.io/repository/`

## 本地预览

项目根目录执行：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000/`。

## 主题切换动画

主题按钮使用从 `ink-theme` 移植的 Digital Glitch WebGL2 过渡：

- 时长 1.20s，Glitch chaos 1.00，Block scale 1.00
- Tear softness 1.4px，Flicker 1.00，timeScale 1.00
- 完整文档 `html2canvas` 快照、RGB 分离、扫描线和块状撕裂
- 无 WebGL2 时使用 0.45s CSS 渐变；`prefers-reduced-motion: reduce` 时即时切换
- `?gl=0` 可强制预览 CSS 降级路径

动画源码位于 `assets/js/ink/`。修改源码后重新生成静态浏览器包：

```bash
npm install
npm run build:ink
```

`assets/js/ink.bundle.js` 会提交到仓库，因此 GitHub Pages 运行时不需要 Node.js 或构建步骤。

## 首页无人机特效

首页右侧使用从 [Lathe Blueprint](https://experiments.thisiswhitespace.com/lathe-blueprint) 实验移植的 Three.js 交互：

- 读取 `drone.json` 逐笔绘制无人机蓝图
- 悬停时通过方格遮罩显露真实 GLB 模型与材质细节
- 点击进入全屏，旋翼起飞并跟随鼠标；左右拖拽可改变偏航
- 旋翼高速时切换桨叶虚化、圆盘纹理与局部气流光带
- 移动端自动重排，`prefers-reduced-motion` 与无 WebGL2 环境回退到静态蓝图

源码位于 `assets/js/hero/`，模型与蓝图数据位于 `assets/hero/lathe/`。修改后重新构建：

```bash
npm run build:hero
```

也可以运行 `npm run build:assets`，同时重建主题切换与首页无人机两个浏览器包。

## 部署到 GitHub Pages

1. 在 GitHub 新建仓库，例如 `perception-notes`。
2. 将本目录推送到仓库的 `main` 分支。
3. 打开仓库 `Settings → Pages`。
4. 在 `Build and deployment` 中将 `Source` 设为 `GitHub Actions`。
5. 推送后，`.github/workflows/pages.yml` 会自动构建并发布站点。
6. 在 `Actions` 或 `Settings → Pages` 查看最终访问地址。

首次推送示例：

```bash
git init
git add .
git commit -m "feat: initial aerial perception knowledge base"
git branch -M main
git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

## 目录结构

```text
.
├── index.html                  # 首页
├── notes/
│   ├── index.html              # 博客索引
│   ├── rk3588-yolo-deploy.html
│   ├── ascend-yolo-deploy.html
│   ├── jetson-tensorrt.html
│   ├── yolo-training.html
│   ├── mot-tracking.html
│   ├── pointcloud-3d.html
│   ├── ros2-px4.html
│   ├── llm-vlm-uav.html
│   ├── camera-depth-calibration.html
│   ├── eo-ir-laser-pod.html
│   └── lidar-area-array.html
├── series/
│   └── index.html              # 学习系列总览
├── archive/
│   └── index.html              # 全站时间轴
├── topics/
│   ├── detection.html          # 目标检测板块
│   ├── tracking.html           # 目标跟踪板块
│   ├── deployment.html         # 模型边缘端部署板块
│   ├── ros2.html               # ROS2 中间件板块
│   ├── flight-control.html     # 飞控与通信板块
│   ├── large-model.html        # 大模型板块
│   └── sensors.html            # 传感器板块
├── content/
│   ├── notes/                  # Hugo Markdown 笔记源
│   ├── series/                 # Hugo Markdown 学习系列源
│   ├── archive/                # Hugo Markdown 全站时间轴源
│   └── topics/                 # Hugo Markdown 专题源
├── map/index.html              # 技术地图
├── about/index.html            # 关于
├── assets/
│   ├── css/site.css
│   ├── js/site.js
│   ├── js/index-data.js        # 站内搜索索引
│   ├── js/ink.bundle.js        # 已构建的 Glitch 动画包
│   ├── js/lathe.bundle.js      # 已构建的首页无人机动画包
│   ├── js/article.bundle.js    # 已构建的 Prism 语法高亮包
│   ├── js/mermaid.bundle.js    # 已构建的 Mermaid 图表包（按需加载）
│   ├── js/math.bundle.js       # 已构建的 KaTeX 公式包（按需加载）
│   ├── js/ink/                 # WebGL2 / 截图 / 过渡源码
│   ├── js/hero/                # 蓝图、GLB 与飞行交互源码
│   ├── js/article/             # 代码高亮与行号增强源码
│   ├── js/mermaid/             # 图表渲染、主题适配与放大预览源码
│   ├── js/math/                # KaTeX 公式渲染源码
│   ├── hero/lathe/             # 无人机 GLB、蓝图数据与 SDF 纹理
│   ├── images/mark.svg
│   └── images/sensor-*.svg      # 传感器原理图
├── package.json                # three、gsap、html2canvas、katex、esbuild
├── package-lock.json
├── .github/workflows/pages.yml
└── 404.html
```

## 继续添加文章

1. 复制一个现有的文章 HTML，修改文件名与正文。
2. 将文章归入 `topics/` 下对应板块，并在板块页增加专题卡片。
3. 在 `notes/index.html` 增加对应的知识卡片，并设置 `data-categories`。
4. 在 `archive/index.html` 与对应板块页的 `#timeline` 中增加日期行。
5. 在 `assets/js/index-data.js` 增加搜索条目。
6. 更新首页最近更新和前后篇导航。

所有页面都使用相对路径，因此新增文件时请沿用现有的 `../assets/...` 与 `../index.html` 写法。

## 常用自定义项

- 站点名称：全局搜索 `AERIAL / PERCEPTION`。
- GitHub 链接：全局搜索 `https://github.com/` 并替换为你的主页。
- 主题色：修改 `assets/css/site.css` 顶部的 `--accent` 与 `--cool`。
- 首页数据：修改 `index.html` 的 `KNOWLEDGE SNAPSHOT` 与专题卡片。
- 搜索内容：修改 `assets/js/index-data.js`。

字体来自 Google Fonts，同时配置了中文与本地字体回退；断网时仍可正常阅读。

## 说明

本项目无后端、无数据库、无运行时依赖，适合长期静态托管。文章中的芯片型号、工具链参数和接口细节请在对应版本上复核，尤其是 CANN、PX4 与 `px4_msgs` 的版本匹配。

WebGL2 Digital Glitch 过渡的原始实现来自 [Dxne-Dev/ink-theme](https://github.com/Dxne-Dev/ink-theme)（MIT），本项目保留 Glitch 单模式并适配了现有 `data-theme`、配色与静态部署结构。
