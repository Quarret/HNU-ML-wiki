# 机器学习复习 Wiki

面向机器学习新手的复习网站，基于周志华《机器学习》（俗称「西瓜书」）16 章内容整理，采用 [VitePress](https://vitepress.dev/) 构建。

## 项目是什么

这是一份 **类 Wiki 风格的静态学习站点**，把西瓜书的核心知识重新组织成适合自学的笔记。每一章不照抄课本，而是贯彻 **费曼学习法**：

- 先讲清「这章在解决什么问题」
- 用生活类比建立直觉
- 需要时再展开数学推导（LaTeX 渲染）
- 用 Mermaid 流程图理顺算法与概念关系
- 章末提供费曼自检清单，检验能否「讲给别人听」

站点还配有 **四套理解型自测题**（覆盖第 1–4 / 5–8 / 9–12 / 13–16 章），包含选择题、计算题、场景设计题与知识回顾，每题附参考答案与解析。

## 有什么用

| 场景 | 说明 |
|------|------|
| 系统复习 | 按章节顺序通读 16 章，建立完整知识地图 |
| 查漏补缺 | 内置全文搜索，快速定位术语与概念 |
| 深化理解 | 对照流程图与公式推导，把直觉与数学对齐 |
| 检验掌握 | 做完自测后能否说清「为什么」，而非只会背答案 |
| 离线部署 | 构建为纯静态 HTML，可部署到任意静态托管服务 |

## 技术栈

- **框架**：[VitePress](https://vitepress.dev/) 1.x
- **语言**：Markdown + TypeScript（主题扩展）
- **数学公式**：`markdown-it-mathjax3`（LaTeX）
- **流程图**：[Mermaid](https://mermaid.js.org/)（`vitepress-plugin-mermaid`）
- **交互**：本地全文搜索、暗色模式、Mermaid 缩放与居中查看大图

## 环境要求

- **Node.js** 18 或更高版本（推荐 LTS）
- **npm**（随 Node.js 一并安装）

验证环境：

```bash
node -v
npm -v
```

> **Windows 提示**：若 PowerShell 执行 `npm -v` 报脚本签名错误，可改用 `cmd` 运行 npm 命令，例如：
>
> ```bash
> cmd /c "npm -v"
> ```

## 环境搭建

1. 进入项目目录：

   ```bash
   cd Front
   ```

2. 安装依赖：

   ```bash
   npm install
   ```

   Windows 下若遇 PowerShell 限制，使用：

   ```bash
   cmd /c "npm install"
   ```

## 如何使用

### 本地开发（热更新）

```bash
npm run docs:dev
```

启动后浏览器访问：**http://localhost:5173/**

修改 `chapters/`、`quiz/`、`guide/` 等 Markdown 文件后，页面会自动刷新。

### 生产构建

```bash
npm run docs:build
```

构建产物输出到 `.vitepress/dist/`，为可直接部署的静态文件。

### 本地预览构建结果

```bash
npm run docs:preview
```

用于在部署前检查构建后的站点效果。

## 项目结构

```
Front/
├── index.md              # 首页
├── chapters/             # 16 章正文（ch01 ~ ch16）
├── guide/
│   └── feynman.md        # 费曼学习法导读
├── quiz/                 # 四套自测题（set-a ~ set-d）
├── .vitepress/
│   ├── config.mts        # VitePress 配置（导航、侧边栏、Mermaid 等）
│   └── theme/
│       ├── index.ts      # 主题扩展（Mermaid 缩放、灯箱等）
│       └── custom.css    # 自定义样式
├── package.json
└── README.md
```

## 推荐阅读路径

1. 先看 [费曼学习法](/guide/feynman)，了解本站的学习方式
2. 从 [第 1 章 绪论](/chapters/ch01-introduction) 按顺序阅读
3. 第二遍重点啃各章「数学推导」与流程图
4. 第三遍对照章末「费曼自检清单」自己讲一遍
5. 完成 [四套自测题](/quiz/)，检验是否真正理解

## 内容编写说明

章节 Markdown 遵循统一的八段式结构（问题引入 → 一句话理解 → 生活类比 → 核心概念 → 数学推导 → 流程图 → 常见误区 → 费曼自检）。新增或修改内容时，保持该风格即可与现有章节一致。

流程图在页面中支持：

- **+/−** 等比缩放、**复位** 恢复原始比例
- **居中查看大图**：在屏幕中央以灯箱方式查看完整流程图
- **Ctrl + 滚轮** 快捷缩放

## 常见问题

**Q：端口 5173 已被占用怎么办？**

先关闭占用该端口的进程，或终止已有的 `docs:dev` 实例后重新启动。

**Q：构建报错「死链」？**

检查 Markdown 中的内部链接是否指向已存在的页面路径。

**Q：Mermaid 图文字显示不全？**

项目已在主题样式中处理 `line-height` 冲突；若仍异常，可尝试硬刷新浏览器缓存。
