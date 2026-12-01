# Tpus 产品官网

Tpus 的内容与多平台发布工作台官网，使用 Next.js 15 App Router、React 19、TypeScript 和 Tailwind CSS 4，产出可独立部署的静态页面。

产品能力以 `../tpus-project/README.md` 和当前操作手册为依据。官网不依赖兄弟仓库运行，也不修改桌面产品与其操作手册。

## 本地运行

使用 Node.js 22.22+ LTS 或更新的 LTS 版本。

```bash
npm ci
npm run dev
```

开发入口为 `http://localhost:3000`。需要指定端口时：

```bash
npm run dev -- --hostname 127.0.0.1 --port 3100
```

## 构建与静态预览

```bash
npm run build
npm run preview
```

生产文件位于 `out/`，预览地址为 `http://localhost:3101`；`npm start` 通过静态服务器在 3000 端口提供相同产物。构建期间无需下载外部字体，Manrope 字体与许可证已保存在 `public/fonts/`。

`out/` 可部署到支持目录索引的静态托管平台。保留尾斜杠及各目录的 `index.html`，不要把 JS、CSS 或字体请求改写成 HTML。安全响应头应在实际托管平台配置。

## 页面与产品事实

- `/`：产品体验、发布流程、AI 与知识连接、FAQ、安装入口。
- `/guide/`：首次使用与第一次发布的步骤和官方手册入口。
- `/privacy/`：官网与产品本地存储、网络服务及模型调用的边界说明。
- `/terms/`：产品使用、发布结果与第三方平台相关说明。

平台目录不代表每个平台都有已验证脚本。真实发布需要有效账号和适用于当前页面的脚本；匹配的作品链接、平台回执等业务证据才表示发布成功，无法确认时保留待核实。

官方手册入口为 `https://docs.turbopush.top`。下载区域根据浏览器的系统与架构信息自动推荐并选中安装包，保留手动切换；优先使用 UA Client Hints，无法确认架构或没有对应发布项时保留手动选择。选中版本后请求 `https://tpus.turbopush.top/stable/manifest.json`，从 `payload.installers` 按 `platform`、`arch` 和 `install_kind` 匹配安装程序，将有效的 `size` 字节数按 1 MB = 1,000,000 字节换算为一位小数，显示在下载按钮文字后。点击时重新请求清单，再使用其原始 `url` 和 `filename` 发起下载。安装包链接、大小和版本不写死在页面中；Windows 匹配 `windows_installer`（EXE），macOS 匹配 `macos_dmg`（DMG），Linux 支持 AppImage、便携包、DEB、RPM 和 Arch Linux 包。`payload.releases` 中的更新包不用于官网安装下载；安装程序缺失时提示用户选择其他版本。

**下载服务部署要求：** manifest 响应必须允许官网跨域读取，例如返回 `Access-Control-Allow-Origin: https://www.turbopush.top`；不发送凭据的公开清单也可以返回 `*`。本地联调需允许相应 localhost 来源。2026-12-01 检查时，该接口尚未返回 CORS 许可，需要在下载域名的源站或 CDN 配置，并清理已有缓存。本项目为静态导出，不能通过运行时 Next.js API 路由代理；`no-cors` 也无法读取 JSON。安装包服务应返回附件下载响应头（`Content-Disposition: attachment`）或合适的二进制 MIME，避免浏览器直接打开文件。请求失败时页面提供重试及安装指南入口。

macOS 的 Apple 芯片版和 Intel 版均会在下载前展示首次安装提示：先将 `Tpus.app` 放入「应用程序」，再在终端执行 `sudo xattr -rd com.apple.quarantine "/Applications/Tpus.app"`，按终端提示输入管理员密码并重新打开应用。提示支持一键复制与手动复制、Escape 关闭及焦点恢复；点击「继续下载」后才重新获取清单并开始下载。网页不收集密码，也不会执行终端命令。

## 视觉与动画设计

主色采用主程序浅色主题的 `hsl(220 70% 40%)`，即 `#1f4ead`，配合白色与浅蓝背景。标志直接复用产品资产，布局与官网组件重新设计。

| 区域       | 动画目的                           | 实现与移动端策略                                                              |
| ---------- | ---------------------------------- | ----------------------------------------------------------------------------- |
| Hero       | 从标题到工作台建立注意力顺序       | GSAP 标签时间轴编排文字裁切、工作台空间归位与光场；首屏内容服务端输出         |
| 产品体验   | 解释内容整理与复用                 | 文字分句入场、路径进度；不逐卡片重复淡入                                      |
| 发布工作流 | 展示录制、复用、结果核验的因果关系 | 桌面 ScrollTrigger 编排三个阶段；小于 1024px 不固定滚动，可直接选择步骤       |
| AI 与知识  | 说明内容来源与所选模型的关系       | Magic UI Animated Beam 进入视口后有限播放；移动端与减少动态模式保留静态连接图 |
| 工作台演示 | 响应用户选择并解释产品用途         | Motion 驱动文章／图文／视频切换、平台选择与只读流程预览；不会实际发布         |
| 导航与内页 | 维持操作连续性                     | 轻量页面入场、按钮按压、移动菜单 Escape／焦点恢复与背景 inert                 |

没有引入 Three.js、React Three Fiber 或视频背景。空间感来自 CSS 图层和 transform，避免为装饰增加 WebGL 依赖。

所有动效尊重 `prefers-reduced-motion`；导航中也提供暂停动效按钮。GSAP 上下文、ScrollTrigger 与 ResizeObserver 会在卸载或断点改变时清理。正文、导航、指南与原生 FAQ 在关闭 JavaScript 时仍可阅读和使用。

## SEO 与缓存

- 页面静态输出标题、描述、唯一 H1、canonical 和分享卡片。
- 根布局仅输出一份 WebSite／Organization／SoftwareApplication 图；首页单独输出与可见问答共用数据的 FAQPage。
- sitemap 仅列出四个实际页面，不使用锚点页面或伪造更新时间。
- 不输出虚构评分、库存、免费价格或不存在的搜索入口。
- `public/sw.js` 仅负责退役本站旧版缓存，避免旧离线页面覆盖新版官网；新版不注册额外离线缓存。

## 验证命令

```bash
npm run typecheck
npm run lint
npm run test:coverage
npm run build
npm run seo:check
```

在生产预览服务运行时执行浏览器测试：

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:3101 npm run test:e2e
```

未设置 `PLAYWRIGHT_BASE_URL` 时，Playwright 会在 3100 端口启动开发服务。首次使用可按 Playwright 的提示安装浏览器。

测试覆盖产品事实与链接、SEO、内容切换与键盘操作、平台选择、移动菜单焦点与滚动恢复、原生 FAQ、不同视口溢出、减少动态模式和关闭 JavaScript。覆盖率门槛对数据、SEO 与交互核心的语句、分支、函数和行均为 80%。

浏览器截图与验收产物放在被 Git 忽略的 `artifacts/`、`test-results/` 和 `playwright-report/`，不会进入静态产物。

## 代码位置

- `src/app/`：静态路由、根布局、页面过渡及样式入口。
- `src/components/site/`：官网区域与可交互演示。
- `src/styles/`：按职责拆分的全局样式与响应式规则。
- `src/components/magicui/`：Magic UI 组件及上游 MIT 许可证。
- `src/lib/site-content.ts`：产品文案、链接、流程和问答事实源。
- `src/lib/metadata.ts`：页面元数据和结构化数据生成。
- `scripts/seo-check.js`：本地静态产物检查器。
- `tests/`：单元、集成与真实浏览器测试。

## 素材与许可

产品标志来自 Tpus 产品仓库。工作台为明确标注的可交互流程演示，不是假装真实发布的结果截图。页面未使用虚构用户评价或外部人物照片。

字体 Manrope 使用 SIL Open Font License，许可位于 `public/fonts/OFL.txt`。Magic UI Animated Beam 按上游注册表组件复用，保留 API 与 MIT 许可，改用轻量 Motion 入口。网站其余许可见 `LICENSE`。
