'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import {
  ArrowDown,
  ArrowRight,
  Command,
  Monitor,
  Pause,
  Play,
  Terminal,
} from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { WorkspaceDemo } from './workspace-demo';
import { useMotionPreferences } from './motion-provider';
import styles from './hero-section.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const hasEntered = useRef(false);
  const [glowVisible, setGlowVisible] = useState(false);
  const quickGlowX = useRef<gsap.QuickToFunc | null>(null);
  const quickGlowY = useRef<gsap.QuickToFunc | null>(null);
  const quickTiltX = useRef<gsap.QuickToFunc | null>(null);
  const quickTiltY = useRef<gsap.QuickToFunc | null>(null);
  const { motionAllowed } = useMotionPreferences();

  useGSAP(
    () => {
      if (!motionAllowed) {
        hasEntered.current = true;
        quickGlowX.current = null;
        quickGlowY.current = null;
        quickTiltX.current = null;
        quickTiltY.current = null;
        return;
      }

      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        if (glowRef.current) {
          quickGlowX.current = gsap.quickTo(glowRef.current, 'x', {
            duration: 0.45,
            ease: 'power3.out',
          });
          quickGlowY.current = gsap.quickTo(glowRef.current, 'y', {
            duration: 0.45,
            ease: 'power3.out',
          });
        }
        if (stageRef.current) {
          quickTiltX.current = gsap.quickTo(stageRef.current, 'rotationX', {
            duration: 0.55,
            ease: 'power3.out',
          });
          quickTiltY.current = gsap.quickTo(stageRef.current, 'rotationY', {
            duration: 0.55,
            ease: 'power3.out',
          });
        }

        // 首屏入场编排仅播放一次；静态 HTML 在脚本加载前默认完全可读。
        if (!hasEntered.current) {
          const tl = gsap.timeline({
            defaults: { ease: 'power4.out' },
            onComplete: () => {
              hasEntered.current = true;
            },
          });

          tl.from('[data-hero-badge]', {
            opacity: 0,
            y: 12,
            duration: 0.55,
          })
            .from(
              '[data-hero-line]',
              {
                yPercent: 110,
                duration: 0.95,
                stagger: 0.11,
              },
              0.08
            )
            .from(
              '[data-hero-detail]',
              {
                opacity: 0,
                y: 16,
                duration: 0.65,
                stagger: 0.08,
              },
              0.38
            )
            .from(
              '[data-hero-stage]',
              {
                opacity: 0,
                y: 44,
                scale: 0.96,
                rotationX: 6,
                duration: 1.1,
                transformOrigin: '50% 85%',
              },
              0.24
            )
            .from(
              '[data-hero-status]',
              {
                opacity: 0,
                y: 14,
                duration: 0.55,
              },
              0.78
            )
            .from(
              '[data-hero-bottom]',
              {
                opacity: 0,
                duration: 0.55,
              },
              0.92
            );
        }

        // 向下滚动离场时赋予舞台轻微景深视差，不使用 pin-spacer。
        gsap.to('[data-hero-parallax]', {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.4,
          },
        });
      });

      return () => {
        quickGlowX.current = null;
        quickGlowY.current = null;
        quickTiltX.current = null;
        quickTiltY.current = null;
        media.revert();
      };
    },
    { scope: rootRef, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!motionAllowed || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (!glowVisible) setGlowVisible(true);
    quickGlowX.current?.(x);
    quickGlowY.current?.(y);

    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const normX =
      ((event.clientX - stageRect.left) / stageRect.width - 0.5) * 2;
    const normY =
      ((event.clientY - stageRect.top) / stageRect.height - 0.5) * 2;
    const clampedX = Math.max(-1, Math.min(1, normX));
    const clampedY = Math.max(-1, Math.min(1, normY));
    quickTiltX.current?.(-clampedY * 4);
    quickTiltY.current?.(clampedX * 4.4);
  }

  function handlePointerLeave() {
    setGlowVisible(false);
    quickTiltX.current?.(0);
    quickTiltY.current?.(0);
  }

  return (
    <section
      ref={rootRef}
      className={styles.hero}
      data-motion={motionAllowed ? 'on' : 'off'}
      aria-labelledby="hero-title"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className={styles.atmosphere} aria-hidden="true">
        <div className={styles.gridMesh} />
        <div className={styles.beamSweep} />
        <div className={styles.orbPrimary} />
        <div className={styles.orbSecondary} />
        <div
          ref={glowRef}
          className={`${styles.pointerGlow} ${
            glowVisible && motionAllowed ? styles.pointerGlowActive : ''
          }`}
        />
      </div>

      <div className={`site-container ${styles.layout}`}>
        <div className={styles.copy}>
          <span className={styles.badge} data-hero-badge="">
            <span className={styles.badgeDot} aria-hidden="true" />
            本地工作台 · 多平台可验证发布
          </span>
          <h1 id="hero-title" className={styles.title}>
            <span className={styles.titleLine}>
              <span data-hero-line="">把创作与发布，</span>
            </span>
            <span className={styles.titleLine}>
              <span className={styles.titleAccent} data-hero-line="">
                收进一座本地工作台
              </span>
            </span>
          </h1>
          <p className={styles.description} data-hero-detail="">
            面向内容创作者与运营团队。在一个本地应用里管理文章、图文、视频与向量知识库，用可录制、可测试的浏览器脚本完成多平台发布，并只凭真实业务证据确认成功。
          </p>
          <div className={`hero-actions ${styles.actions}`} data-hero-detail="">
            <a
              className={`button button-primary ${styles.ctaPrimary}`}
              href="#download"
            >
              下载安装程序 <ArrowDown size={16} aria-hidden="true" />
            </a>
            <a className="button button-ghost-dark" href="#workflow">
              查看发布机制 <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.compatible} data-hero-detail="">
            <span className={styles.compatibleItem}>
              <Command size={13} aria-hidden="true" />
              macOS
            </span>
            <span className={styles.compatibleDivider} aria-hidden="true" />
            <span className={styles.compatibleItem}>
              <Monitor size={13} aria-hidden="true" />
              Windows
            </span>
            <span className={styles.compatibleDivider} aria-hidden="true" />
            <span className={styles.compatibleItem}>
              <Terminal size={13} aria-hidden="true" />
              Linux
            </span>
            <span className={styles.compatiblePill}>
              支持 HTTP 服务端与 MCP
            </span>
          </div>
        </div>

        <div
          className={styles.visualColumn}
          role="group"
          aria-label="Tpus 内容工作台演示"
          data-hero-parallax=""
        >
          <div ref={stageRef} className={styles.stageFrame} data-hero-stage="">
            <span className={styles.stageBorderGlow} aria-hidden="true" />
            <div className={styles.stageShadow}>
              <WorkspaceDemo />
            </div>
          </div>
          <WorkflowTicker />
        </div>
      </div>

      <div className={`site-container ${styles.bottom}`} data-hero-bottom="">
        <a href="#experience" className={styles.scrollCue}>
          <span className={styles.scrollDot} aria-hidden="true">
            <ArrowDown size={12} />
          </span>
          探索真实工作台界面
        </a>
        <span>桌面应用与 HTTP 服务端共用同一套业务内核</span>
      </div>
    </section>
  );
}

function WorkflowTicker() {
  const [step, setStep] = useState(2);
  const [paused, setPaused] = useState(false);
  const { motionAllowed } = useMotionPreferences();
  const steps = [
    '选择目标账号与已测试脚本',
    '不同账号并发、同账号串行回放',
    '核验作品链接或平台回执',
  ];

  useEffect(() => {
    if (!motionAllowed || paused) return;
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % steps.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [motionAllowed, paused, steps.length]);

  function restart() {
    if (motionAllowed && !paused) setStep(0);
  }

  return (
    <div
      className={styles.statusCard}
      aria-label="发布流程演示，不会触发真实发布"
      onPointerEnter={restart}
      onFocus={restart}
      data-hero-status=""
    >
      <span className={styles.statusSignal} aria-hidden="true" />
      <div className={styles.statusMeta}>
        <span className={styles.statusKicker}>证据链预览</span>
        <span className={styles.statusLabelSlot}>
          <AnimatePresence initial={false} mode="wait">
            <m.span
              key={step}
              className={styles.statusLabel}
              initial={motionAllowed ? { opacity: 0, y: 8 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={motionAllowed ? { opacity: 0, y: -8 } : undefined}
              transition={{
                duration: motionAllowed ? 0.24 : 0,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              {steps[step]}
            </m.span>
          </AnimatePresence>
        </span>
      </div>
      <div className={styles.statusTrack} aria-hidden="true">
        {steps.map((label, index) => (
          <span
            key={label}
            className={index <= step ? styles.statusTrackActive : undefined}
          />
        ))}
      </div>
      <span className={`${styles.statusCount} tabular-nums`}>
        0{step + 1} / 03
      </span>
      <button
        type="button"
        className={styles.statusToggle}
        aria-label={paused ? '继续流程演示动画' : '暂停流程演示动画'}
        aria-pressed={paused}
        onClick={() => setPaused((current) => !current)}
        hidden={!motionAllowed}
      >
        {paused ? (
          <Play size={12} aria-hidden="true" />
        ) : (
          <Pause size={12} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
