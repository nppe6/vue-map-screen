# Vue Screen Starter

## 效果

![alt text](./src/assets/images/image.png)

Vue 3 + Vite + TypeScript 可视化大屏项目模板，内置大屏布局、登录布局、静态路由、ECharts 封装、字体资源、面板组件和分辨率自适应能力。

## 技术栈

| 分类    | 技术                                      |
| ------- | ----------------------------------------- |
| 框架    | Vue 3.5、TypeScript 5.9                   |
| 构建    | Vite 7                                    |
| 路由    | Vue Router 5                              |
| 状态    | Pinia、pinia-plugin-persistedstate        |
| 图表    | ECharts 6                                 |
| 3D/动画 | Three.js、GSAP、Tween.js、animate.css     |
| 样式    | Tailwind CSS v4、Sass、normalize.css      |
| 工具    | VueUse、dayjs、lodash-es、Axios           |
| 规范    | ESLint、Prettier、commitlint、lint-staged |

## 环境要求

- Node.js `^20.19.0 || >=22.12.0`
- pnpm

## 快速开始

```bash
pnpm install
pnpm dev
```

当前开发服务端口配置在 `vite.config.ts`，默认端口为 `6678`。

## 常用命令

```bash
pnpm dev          # development 模式启动
pnpm dev:local    # local 模式启动
pnpm build        # 类型检查并构建
pnpm build:dev    # development 模式构建
pnpm build:prod   # production 模式构建
pnpm preview      # 预览构建产物
pnpm type-check   # TypeScript 类型检查
pnpm lint         # ESLint 检查
pnpm lint:fix     # ESLint 自动修复
```

PowerShell 如遇到 `pnpm.ps1` 执行策略限制，可改用 `pnpm.cmd dev`。

## 目录结构

```text
src/
├─ assets/       # 图片、字体、全局样式
├─ components/   # 业务/通用组件
├─ composables/  # 组合式函数
├─ config/       # 枚举与配置
├─ layouts/      # 页面布局
├─ plugins/      # 插件封装
├─ router/       # 静态路由与路由守卫
├─ stores/       # Pinia 状态
├─ utils/        # 请求与工具方法
└─ views/        # 页面视图
```

## 布局说明

项目当前区分两类布局：

- `src/layouts/default.vue`：大屏布局，包含 Header、Footer、主内容区和 autofit 自适应。
- `src/layouts/blank.vue`：空白布局，用于登录页等不需要大屏外框的页面。

大屏基础组件位于 `src/layouts/components/`：

- `Layout.vue`：大屏结构容器
- `LayoutHeader.vue`：顶部标题栏
- `LayoutFooter.vue`：底部装饰栏
- `LayoutLoading.vue`：模型/资源加载层
- `LayoutPanel.vue`：左右面板容器

## 路由说明

当前项目采用静态路由，不启用动态菜单：

- `/login`：登录页，使用 `blank` 布局
- `/`：首页大屏，使用 `default` 布局
- `/example`：示例页，使用 `default` 布局
- `/redirect/:path(.*)`：重定向页
- `/:pathMatch(.*)*`：404 页面

路由入口文件：

```text
src/router/static-routes.ts
src/router/index.ts
src/router/router-guard.ts
```

## 样式与字体

全局样式入口为 `src/assets/styles/main.css`，包含 Tailwind CSS、主题变量、基础样式和大屏字体。

已引入字体：

- `DincorosBlack`
- `DouyuFont`
- `SarasaMonoSC`

大屏标题、面板、加载层依赖 `src/assets/images/` 中的图片资源。

## 图表封装

ECharts 初始化逻辑位于 `src/composables/useEcharts.ts`。

组件中通过 `container` 绑定图表容器，并通过 `setOption` 设置图表配置。

## 环境变量

项目包含 `.env.development`、`.env.production`、`.env.local`。

常用变量：`VITE_APP_TITLE`、`VITE_APP_BASE_API`、`VITE_APP_BASE_URL`。

## 提交规范

项目使用 commitlint，提交信息建议遵循 Conventional Commits，例如 `feat(screen): add dashboard panel`。
