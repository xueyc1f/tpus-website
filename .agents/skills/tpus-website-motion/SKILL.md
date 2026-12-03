---
name: tpus-website-motion
description: Project-specific animation guidelines for tpus-website using GSAP (@gsap/react), Motion (motion/react & motion/react-m), and CSS/SVG transitions. Use when adding, tuning, or reviewing animations, entrance choreography, interactive transitions, or reduced-motion behavior in .tpus-website.
---

# Tpus Website Motion Guidelines

本项目官网（Next.js App Router 静态导出）仅使用三种动效手段：**CSS/SVG 过渡**、**Motion (`motion/react` + `motion/react-m`)** 与 **GSAP (`gsap` + `@gsap/react`)**。不要引入 `framer-motion`、`react-use-measure` 或其他动画库。

## 1. 选型边界（按场景最小化选择）

| 场景 | 首选方案 | 说明 |
|---|---|---|
| Hover / 焦点 / 按压微交互、轻量状态切换 | CSS `transition` | 120–200ms，显式列属性，禁用 `transition: all` |
| 组件显隐、步骤切换、视口触发 | `motion/react-m` + `useInView` | 站点根部已启用 `<LazyMotion features={domAnimation} strict>`，组件内必须使用 `m.*` 而非 `motion.*` |
| 多元素编排、时间线入场（如 Hero 序列） | `gsap` + `@gsap/react` (`useGSAP`) | 用 `gsap.timeline()` 与 label 编排，不要用多个零散 `delay` 串联 |
| 高频指针跟随（如光效/坐标更新） | `gsap.quickTo()` | 复用单个 Tween，禁止在 `pointermove` 中反复新建 Tween |

## 2. 站点刚性约束（静态导出 + 无障碍）

1. **无 JS 与首帧可读**：静态 HTML 必须默认完整可读；使用 `gsap.from()` 做首屏入场时，避免让无脚本环境停留在 `opacity: 0` 或不可见位移。
2. **双层减动效守卫**：所有动效必须同时尊重系统 `prefers-reduced-motion` 和导航栏的「暂停动效」开关：
   - React 组件内读取 `useMotionPreferences().motionAllowed`（来自 `src/components/site/motion-provider.tsx`）；当 `!motionAllowed` 时跳过动画并直接落位。
   - GSAP 动画额外包裹在 `gsap.matchMedia()` 的 `(prefers-reduced-motion: no-preference)` 条件内，避免首帧闪烁。
   - CSS 动效补充 `@media (prefers-reduced-motion: reduce)` 降级。
3. **仅在客户端运行 GSAP**：在模块顶层仅安全注册（`if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP)`），绝不在 SSR 期间调用 `gsap.*`。

## 3. GSAP + React 正确模式

```tsx
'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { useMotionPreferences } from './motion-provider';

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP);

export function ExampleSection() {
  const root = useRef<HTMLElement>(null);
  const { motionAllowed } = useMotionPreferences();

  useGSAP(
    (_context, contextSafe) => {
      if (!motionAllowed) return;

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          defaults: { duration: 0.6, ease: 'power3.out' },
        });
        tl.addLabel('intro', 0.08)
          .from('.eyebrow', { opacity: 0, duration: 0.45 }, 'intro')
          .from('.item', { yPercent: 20, opacity: 0, stagger: 0.08 }, 'intro+=0.05');
      });

      // 事件回调中触发的 GSAP 动画需用 contextSafe 包裹以防卸载泄漏
      const onInteract = contextSafe(() => {
        gsap.to('.badge', { scale: 1.03, duration: 0.18, ease: 'power2.out' });
      });
      void onInteract;
    },
    { scope: root, dependencies: [motionAllowed] }
  );

  return <section ref={root}>...</section>;
}
```

关键要点：
- **始终传 `scope: rootRef`**，限定选择器作用范围；卸载时 `useGSAP` 会自动 revert（不要在 `gsap.matchMedia()` 内部嵌套 `gsap.context()`）。
- 优先使用 **transform 简写属性**（`x`, `y`, `xPercent`, `yPercent`, `scale`, `rotation`）和 `autoAlpha`（淡出到 0 时自动设置 `visibility: hidden`，不阻塞点击）。
- 多段 `from()`/`fromTo()` 作用于同一元素同一属性时，后续段显式设置 `immediateRender: false`。
- 若用时间线，优先 `defaults` + `addLabel()` + 位置参数（`"<"`, `"<0.15"`, `"+=0.1"`）。

## 4. Motion (`motion/react`) 正确模式

- 项目已配置 `<LazyMotion features={domAnimation} strict>` 与 `<MotionConfig reducedMotion={isPaused ? 'always' : 'user'}>`。
- 组件内使用 `import * as m from 'motion/react-m'`；视口检测使用 `import { useInView } from 'motion/react'`。
- 需要打断的交互过渡优先使用阻尼弹簧（如 `{ type: 'spring', stiffness: 400, damping: 30 }`），常规入场用 `ease: [0.23, 1, 0.32, 1]`。

## 5. 节奏、缓动与 60fps 性能红线

| 动效类型 | 推荐时长 | 缓动 |
|---|---|---|
| 微交互 / Hover / 按压 | 120–160ms | `ease-out` / `power2.out` |
| 组件入场 / 状态切换 | 200–300ms | `cubic-bezier(0.23, 1, 0.32, 1)` / `power3.out` |
| 元素退场 | 150–200ms（约入场的 75%） | `ease-in` / `power2.in` |
| 首屏编排序列 | 总长 ≤ 1.2s，单步交错 0.08–0.13s | `power3.out` |

红线清单：
- **只动画合成层属性**：`transform`、`opacity`、`clip-path`；禁止动画 `width`、`height`、`top`、`left`、`margin`、`padding`、`font-size`。
- **克制动效密度**：每屏聚焦 1 个核心视觉时刻，不要给每张普通卡片叠加上浮/光晕/循环动画。
- **谨慎使用 `will-change`**：仅在确有掉帧风险的运动元素上临时声明，禁止全局滥用。
- **离屏即停**：循环型 SVG/CSS 动画在元素离开视口（`!isInView`）或 `!motionAllowed` 时应暂停，避免后台持续占用合成资源。
