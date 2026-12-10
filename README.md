# Tpus 官网

`tpus-website` 是 Tpus 的产品介绍与下载网站，面向需要整理内容、管理账号和复用发布流程的创作者与运营人员。官网提供产品说明、交互演示、使用指南和安装包入口，使用 Next.js App Router、React、TypeScript、Tailwind CSS、GSAP 与 Motion 构建，输出可独立部署的静态文件。

Tpus 产品本身在 `xueyc1f/tpus-project` 仓库维护，提供桌面应用和 HTTP 服务端，两种运行方式共用业务服务。官网的开发、构建与部署可以独立完成；这里的工作台演示使用预设数据，不会访问产品账号或执行发布任务。

| 入口           | 地址                                              |
| -------------- | ------------------------------------------------- |
| 产品官网       | `https://www.turbopush.top`                       |
| 用户操作手册   | `https://docs.turbopush.top`                      |
| 产品源码       | `https://github.com/xueyc1f/tpus-project`         |
| 稳定版下载清单 | `https://tpus.turbopush.top/stable/manifest.json` |

## 产品范围

Tpus 将文章、图文、视频、知识素材、平台账号、发布脚本和执行记录放在一个工作空间中。知识库支持资料导入、RSS/Atom 订阅和语义检索；配置相应模型后，可使用 AI 辅助创作。发布通过受管理浏览器录制、测试和回放脚本完成。

说明产品能力时，需要保持以下边界：

- 平台目录用于管理发布目标。实际发布需要已登录账号和适用于当前页面的脚本，平台页面变化后应重新检查与测试。
- 任务接纳、步骤结束与发布成功是不同阶段。只有匹配的作品链接、平台回执等业务证据才能确认成功；无法确认的结果保留为待核实。
- 产品业务界面需要登录 Tpus 账号，部分能力需要 VIP 权限。内容和配置主要保存在本地，产品登录、平台发布、订阅获取及模型调用分别访问对应服务。
- 平台作品采集和互动指标统计不属于当前产品范围。官网演示和文案不应承诺这些能力，也不应将演示数据作为真实发布结果。

安装、浏览器配置、模型配置和第一次发布的具体步骤由操作手册维护。

## 本地开发

使用 Node.js 22.22.0 或更新的受支持版本，以及 npm。按提交的锁文件安装依赖：

```bash
npm ci
npm run dev
```

默认地址为 `http://localhost:3000`。需要指定监听地址或端口时：

```bash
npm run dev -- --hostname 127.0.0.1 --port 3100
```

## 静态构建与部署

```bash
npm run build
npm run start
```

`npm run build` 将页面导出到 `out/`，`npm run start` 在 `http://localhost:3000` 提供这些静态文件。**修改源码后，必须重新构建，`npm run start` 才会展示新的页面和动画。** 开发中需要热更新时使用 `npm run dev`。

也可以执行 `npm run preview`，在 `http://localhost:3101` 预览同一份 `out/` 产物。构建使用本地字体文件，无需从外部字体服务下载资源。

部署时上传 `out/`，保留目录结构、尾斜杠和各路由下的 `index.html`。托管服务需要支持目录索引，并正确返回 JavaScript、CSS、字体等静态文件；不要将这些请求统一改写为 HTML。安全响应头由实际托管平台配置。官网没有运行时 Node.js 业务服务，不能依赖 Next.js API 路由代理下载清单。

## 页面与交互

| 路由        | 内容                                                             |
| ----------- | ---------------------------------------------------------------- |
| `/`         | 工作台演示、内容与脚本介绍、发布流程、知识库与 AI、FAQ、安装下载 |
| `/guide/`   | 从准备内容到第一次发布的说明及操作手册入口                       |
| `/privacy/` | 官网与产品的数据存储、网络连接及模型调用说明                     |
| `/terms/`   | 官网展示、产品使用及第三方平台相关说明                           |

首屏工作台演示支持内容类型和目标选择，发布预览始终保持只读。FAQ 的全部回答默认可见，并与首页 `FAQPage` 结构化数据共用内容。移动导航、下载提示和联系二维码支持键盘操作；正文、指南入口和 FAQ 在关闭 JavaScript 时仍可阅读。

「内容、知识与脚本，各归其位」区域由 `capabilities-section.tsx` 管理模块选择，`capabilities-preview.tsx` 绘制三组能力示意。桌面端使用纵向选项，窄屏改为横向选项；方向键及 Home、End 可切换模块，滚动不改变选择。示意使用预设内容。首次滚入时，选项与预览轻移淡入，选项依次落位；切换模块时，示意卡片错峰浮现，并通过输入光标、素材扫光、检索进度和流程节点点亮展示持续的工作节奏。模块默认每 8 秒自动轮播，鼠标悬停或键盘焦点进入工作台时暂停；手动选择模块后也会暂停，点击「继续轮播」可恢复。自动轮播只在场景可见且动态效果开启时运行；离屏或切到后台时暂停，返回后继续。切换模块会清理旧场景的时间线，暂停后重新开启动效会开始新一轮场景演示。首次入场每次访问只播放一次；暂停或系统减动效会立即还原完整画面。

首页使用 GSAP、Motion 和 SVG/CSS 动画展示内容关系与发布步骤。动态效果遵循 `prefers-reduced-motion`，导航提供暂停动效开关；知识连接图由官网自己的 SVG 路径与样式实现。

各页面静态输出标题、描述、canonical 和分享元数据，`/robots.txt` 与 `/sitemap.xml` 随构建导出。站点地址、手册链接、产品文案和问答集中在 `src/lib/site-content.ts`。更改域名时还需同步检查 SEO 配置和下载服务的允许来源；站点验证文件位于 `public/` 供搜索引擎读取。

## 安装包下载

下载逻辑位于 `src/lib/downloads.ts`。页面通过浏览器系统与架构信息推荐安装包，也允许手动选择；不能可靠识别时保留手动选择。

选中版本后，页面请求稳定版清单，从 **`payload.installers`** 按 `platform`、`arch` 和 `install_kind` 精确匹配安装程序：

| 平台    | 架构             | `install_kind`                                                             |
| ------- | ---------------- | -------------------------------------------------------------------------- |
| Windows | `amd64`          | `windows_installer`                                                        |
| macOS   | `arm64`、`amd64` | `macos_dmg`                                                                |
| Linux   | `amd64`          | `linux_appimage`、`linux_portable`、`linux_deb`、`linux_rpm`、`linux_arch` |

页面使用匹配项的原始 `url`、`filename` 和有效 `size`。大小按 1 MB = 1,000,000 字节显示；安装包地址、版本和大小不写死在页面中。点击下载时会重新读取清单，使用无缓存请求且不发送跨域凭据。`payload.releases` 中的应用更新包不用于首次安装，也不会在安装程序缺失时作为替代下载。

macOS 下载前会展示首次安装提示，支持复制安装说明中的命令、取消和键盘关闭；点击「继续下载」后再请求清单并发起下载。清单请求失败时，页面提供错误提示、重试和安装指南入口。

下载服务需要满足以下部署条件：

- 清单响应允许浏览器跨域读取。可返回 `Access-Control-Allow-Origin: https://www.turbopush.top`；不使用凭据的公开清单也可配置为 `*`。本地联调时须允许实际使用的 localhost 或回环地址来源。
- 下载域名的源站与 CDN 应一致返回正确的 CORS 响应头。调整后检查实际浏览器请求和缓存结果；`no-cors` 无法让页面读取 JSON。
- 安装包链接使用 HTTPS。文件服务应返回合适的二进制 MIME，并通过 `Content-Disposition: attachment` 指定附件下载行为。

## 检查与测试

```bash
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
npm run seo:check
```

`seo:check` 检查 `out/` 中的静态页面，因此需先构建。Vitest 与 Testing Library 覆盖产品文案、下载清单匹配、系统推荐、下载交互、键盘操作、联系提示及 SEO 检查逻辑。覆盖率门槛对 `vitest.config.mts` 列出的核心文件生效：语句、分支、函数和行均为 80%，不是整个产品仓库的覆盖率声明。

浏览器测试使用 Playwright。首次运行前安装所需浏览器：

```bash
npx playwright install chromium firefox webkit
npm run test:e2e
```

默认由 Playwright 在 3100 端口启动或复用开发服务。验证构建产物时，先在一个终端运行 `npm run preview`，再在另一个终端执行：

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3101 npm run test:e2e
```

上述环境变量写法适用于 Bash/Zsh。浏览器测试覆盖页面元数据、导航与焦点、默认可见的 FAQ、安装包下载、macOS 提示、不同视口、减少动态效果和无 JavaScript 阅读。下载测试使用模拟清单与文件响应，不能代替线上下载域名的 CORS 和实际安装包检查。

`coverage/`、`artifacts/`、`test-results/` 与 `playwright-report/` 用于本地验证产物，已由 Git 忽略。

## 目录

```text
src/
├── app/                    # 静态页面、根布局、路由元数据与样式入口
├── components/
│   ├── site/               # 官网区域、演示、导航、下载及安装提示
│   └── seo/                # 结构化数据输出
├── lib/                    # 产品文案、下载解析、平台识别与 SEO 配置
└── styles/                 # 全局样式、区域样式与响应式规则
public/                     # 标志、产品图片、字体、备案及站点验证资源
scripts/seo-check.js         # 静态产物 SEO 检查
tests/                      # 单元、组件交互与浏览器测试
next.config.ts              # 静态导出与构建配置
vitest.config.mts            # 单元测试与覆盖率范围
playwright.config.ts        # 浏览器项目、服务地址与验收配置
```

## 素材与许可

`public/tpus.svg` 为 Tpus 产品标志，`public/product/` 保存官网展示的产品界面图片。首屏交互工作台与内容工作台能力示意均由官网组件绘制，使用演示内容；能力示意不加载产品截图。更新产品素材时应与当前产品界面及操作手册保持一致，避免使用真实用户的账号、内容或凭据。

Manrope 字体随站点分发，采用 SIL Open Font License，许可位于 `public/fonts/OFL.txt`。官网代码许可见根目录 `LICENSE`；第三方依赖遵循各自许可证。官网的代码许可不自动覆盖 Tpus 产品仓库或产品标志等素材，产品使用与分发许可应以对应仓库和随附文件为准。
