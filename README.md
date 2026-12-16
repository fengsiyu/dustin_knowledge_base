# AERIAL PERCEPTION

一个面向无人机视觉感知与边缘 AI 部署的个人知识库，现已迁移为 **Hugo + Markdown** 静态站点，可自动构建并部署到 GitHub Pages。

七个一级板块：

1. **传感器**：单目 / 双目相机、双光与三光吊舱、激光雷达、面阵激光、标定与同步
2. **目标检测**：常用检测模型、模型训练、算法实践与新算法学习
3. **目标跟踪**：常用跟踪算法、跟踪模型与训练、算法实践与新算法学习
4. **模型边缘端部署**：Jetson、RK3588、华为昇腾 310P、昇腾 310B 的经验和坑
5. **无人机中间件 ROS2**：节点、DDS、QoS、launch、传感器与机载系统集成
6. **飞控与通信**：PX4、飞控与智控通信、MAVLink、MAVROS2、μXRCE-DDS 与无人机链路
7. **大模型**：Transformer、视觉语言模型、开放词汇感知、LoRA、量化与边缘推理

## 技术栈与特点

- Hugo 静态站点生成器，文章由 `content/notes/*.md` 渲染为 `/notes/*.html`
- 保留原有页面文案、导航、搜索、筛选、时间轴、专题页和 404 页面
- 首页保留 Lathe 蓝图无人机：逐笔绘图、悬停显露、全屏起飞、鼠标跟随、旋翼光带与平滑降落
- WebGL2 Digital Glitch 日 / 夜间切换，支持主题持久化、CSS 降级与 `prefers-reduced-motion`
- Prism 代码语法高亮、行号与复制；Markdown 围栏代码块自动接入 `.code-block`
- 本地 KaTeX 数学公式渲染；Markdown 中的 `$...$` 与 `$$...$$` 自动交给 KaTeX
- Mermaid 图表按需加载、主题自适应与放大查看；使用 ```` ```mermaid ```` 围栏代码块
- 表格、提示框和图片使用 Markdown + Hugo 短代码，保持原有页面样式
- 站内搜索索引由 Hugo Front Matter 自动生成，排序与原索引保持一致
- GitHub Actions 自动构建 `public/` 并部署到 GitHub Pages

## 本地运行

需要安装 [Hugo](https://gohugo.io/installation/)（当前验证版本：`0.166.0`）。

```bash
# 方式一：Hugo 开发服务器（实时刷新）
hugo server --buildDrafts --bind 127.0.0.1 --port 8000 --baseURL http://localhost:8000/

# 方式二：使用项目启动脚本（默认端口 8000，可用 PORT 覆盖）
./launch.sh
```

打开 `http://localhost:8000/`。

如需按 GitHub Pages 子路径预览，可直接运行：

```bash
hugo server --buildDrafts
```

此时默认访问 `http://localhost:1313/dustin_knowledge_base/`。

## 构建静态站点

```bash
hugo --gc --minify
```

构建结果输出到 `public/`，不要手动修改或提交其中的生成文件。

## 目录结构

```text
.
├── hugo.toml                      # 站点配置（baseURL、uglyURLs、Goldmark 等）
├── content/
│   ├── _index.md                  # 首页正文区块
│   ├── notes/
│   │   ├── _index.md              # 博客索引
│   │   └── *.md                   # 11 篇技术博客（Markdown 正文）
│   ├── topics/*.md                # 七个专题页
│   ├── series/_index.md           # 学习系列
│   ├── archive/_index.md          # 总时间轴
│   ├── about/_index.md            # 关于
│   └── map/_index.md              # 技术地图
├── layouts/
│   ├── _default/                  # baseof / section list / single
│   ├── notes/single.html          # 文章详情模板（页头、目录、上下篇）
│   ├── partials/
│   │   ├── head.html
│   │   ├── header.html
│   │   ├── footer.html
│   │   ├── home-hero.html         # 首页 WebGL 无人机 Hero 结构
│   │   └── search-index.html      # 由 Front Matter 生成站内搜索索引
│   ├── shortcodes/
│   │   ├── callout.html
│   │   ├── article-figure.html
│   │   └── rawhtml.html
│   ├── _markup/
│   │   ├── render-codeblock.html
│   │   └── render-codeblock-mermaid.html
│   ├── index.html                 # 首页模板
│   └── 404.html
├── static/assets/
│   ├── css/site.css
│   ├── js/site.js
│   ├── js/ink.bundle.js           # Digital Glitch 主题切换（已构建）
│   ├── js/lathe.bundle.js         # 首页无人机动画（已构建）
│   ├── js/article.bundle.js       # Prism 代码高亮（已构建）
│   ├── js/mermaid.bundle.js       # Mermaid 图表（已构建）
│   ├── js/math.bundle.js          # KaTeX 公式（已构建）
│   ├── js/hero/                   # 无人机动画源码
│   ├── js/ink/                    # Digital Glitch 源码
│   ├── hero/lathe/                # 无人机 GLB、蓝图 JSON、SDF 纹理
│   └── images/                    # 站点图标、板块代表图、传感器原理图
├── package.json                   # JS 资源构建脚本（esbuild）
├── launch.sh                      # 一键启动 Hugo 开发服务器
└── .github/workflows/pages.yml    # GitHub Pages 自动构建与部署
```

## 编写新文章

在 `content/notes/` 下新建 `<slug>.md`，使用 TOML Front Matter，正文直接写 Markdown：

```markdown
+++
title = "文章标题"
description = "用于 SEO 与列表展示的简介"
date = "2026-12-20"
draft = false
navActive = "detection"          # sensors / detection / tracking / deployment / ros2 / flight-control / large-model / ""
footerVariant = "article"        # article 或 boards
eyebrow = "OBJECT DETECTION / YOLO"
heroTitle = "文章标题"
lead = "文章导语，支持 <code>内联代码</code>。"
read = "9 MIN READ"
heroTags = ["YOLO", "RKNN", "部署"]
crumbLabel = "目标检测"
crumbURL = "topics/detection.html"
crumbCurrent = "YOLO"
prevURL = "notes/index.html"
prevKicker = "← BACK TO INDEX"
prevTitle = "返回知识库"
nextURL = "notes/index.html"
nextKicker = "NEXT"
nextTitle = "继续阅读"
footerLead = "一句话总结："
footerNote = "文章总结内容。"
footerTags = ["YOLO", "部署"]
order = 100
archiveOrder = 100
archiveCategory = "目标检测"
showToc = true
math = true
[[articleToc]]
id = "section-id"
label = "章节标题"
[search]
order = 100
title = "搜索标题"
category = "目标检测 · YOLO"
description = "搜索卡片简介"
tags = "YOLO 部署 训练"
date = "2026.12.20"
read = "9 MIN"
+++

这里开始写 Markdown 正文。
```

当前 `content/notes/_index.md`、`content/archive/_index.md` 与各专题页为保持原有视觉效果，使用了 `{{< rawhtml >}}` 保留原页面结构；新增文章时，如需出现在列表、专题卡片或时间轴，请同步在这些 `.md` 中添加对应卡片/行，并更新搜索 Front Matter。

## 重建前端资源包

修改 `static/assets/js/` 下的主题动画、无人机、代码高亮或公式源码后，执行：

```bash
npm install
npm run build:assets
```

JS 构建产物直接写入 `static/assets/js/*.bundle.js`，Hugo 构建时会复制到 `public/assets/js/`，GitHub Pages 运行时无需 Node.js。

## 部署到 GitHub Pages

仓库已配置 `.github/workflows/pages.yml`：

1. 将改动推送到 `master` 或 `main` 分支。
2. 在 GitHub 仓库 `Settings → Pages` 中将 `Source` 设为 `GitHub Actions`。
3. 工作流会安装 Hugo、执行 `hugo --gc --minify --baseURL "<Pages base URL>/"` 并上传 `public/`。
4. 在 `Actions` 或 `Settings → Pages` 查看部署结果。

`hugo.toml` 的默认 `baseURL` 为 `https://fengsiyu.github.io/dustin_knowledge_base/`；如更换仓库名或绑定自定义域名，请同步修改该配置。工作流构建时会自动读取 GitHub Pages 提供的 `base_url`，无需手动修改子路径。

## 首页无人机与主题动画

- 无人机 Hero 的 DOM 位于 `layouts/partials/home-hero.html`，必须保留 `data-lathe-hero`、`data-lathe-visual`、`data-assets="assets/hero/lathe/"` 等属性。
- 无人机模型与蓝图资源位于 `static/assets/hero/lathe/`（`drone.json`、`drone_built.glb`、`seam_sdf.png`）。
- 交互逻辑打包在 `static/assets/js/lathe.bundle.js`；修改源码后运行 `npm run build:hero`。
- Digital Glitch 源码位于 `static/assets/js/ink/`，由 `site.js` 按需加载；无 WebGL2 或减少动态效果时使用 CSS 降级。
- 修改 `static/assets/css/site.css` 时请避免引入 `html2canvas` 不支持的颜色函数或过渡，以免影响主题快照。

## 说明

本项目无后端、无数据库，构建后为纯静态站点，适合长期托管。文章中的芯片型号、工具链参数和接口细节请在对应版本上复核，尤其是 CANN、PX4 与 `px4_msgs` 的版本匹配。
