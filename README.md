# AERIAL PERCEPTION

一个面向无人机视觉感知与边缘 AI 部署的纯静态个人知识库。

五个一级板块：

1. **目标检测**：常用检测模型、模型训练、算法实践与新算法学习
2. **目标跟踪**：常用跟踪算法、跟踪模型与训练、算法实践与新算法学习
3. **模型边缘端部署**：Jetson、RK3588、华为昇腾 310P、昇腾 310B 的经验和坑
4. **无人机中间件 ROS2**：节点、DDS、QoS、launch、传感器与机载系统集成
5. **飞控与通信**：PX4、飞控与智控通信、MAVLink、MAVROS2、μXRCE-DDS 与无人机链路

## 特点

- 纯 HTML / CSS / JavaScript，无构建依赖
- WebGL2 Digital Glitch 深色 / 亮色切换，支持主题持久化与 CSS 降级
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
│   ├── index.html              # 知识库索引
│   ├── rk3588-yolo-deploy.html
│   ├── ascend-yolo-deploy.html
│   ├── jetson-tensorrt.html
│   ├── yolo-training.html
│   ├── mot-tracking.html
│   ├── pointcloud-3d.html
│   └── ros2-px4.html
├── topics/
│   ├── detection.html          # 目标检测板块
│   ├── tracking.html           # 目标跟踪板块
│   ├── deployment.html         # 模型边缘端部署板块
│   ├── ros2.html               # ROS2 中间件板块
│   └── flight-control.html     # 飞控与通信板块
├── map/index.html              # 技术地图
├── about/index.html            # 关于
├── assets/
│   ├── css/site.css
│   ├── js/site.js
│   ├── js/index-data.js        # 站内搜索索引
│   ├── js/ink.bundle.js        # 已构建的 Glitch 动画包
│   ├── js/ink/                 # WebGL2 / 截图 / 过渡源码
│   └── images/mark.svg
├── package.json                # gsap、html2canvas、esbuild
├── package-lock.json
├── .github/workflows/pages.yml
└── 404.html
```

## 继续添加文章

1. 复制一个现有的文章 HTML，修改文件名与正文。
2. 将文章归入 `topics/` 下对应板块，并在板块页增加专题卡片。
3. 在 `notes/index.html` 增加对应的知识卡片，并设置 `data-categories`。
4. 在 `assets/js/index-data.js` 增加搜索条目。
5. 更新首页最近更新和前后篇导航。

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
