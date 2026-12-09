'use client';

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'motion/react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  CheckCircle2,
  FileCode2,
  FileText,
  Image as ImageIcon,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useMotionPreferences } from './motion-provider';
import styles from './record-replay-showcase.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP);

const phases = [
  {
    badge: '阶段 01 · 录制一次操作',
    summary: '在真实页面走一遍发布流程，自动记录稳定控件与变量位',
  },
  {
    badge: '阶段 02 · 沉淀可复用脚本',
    summary: '将标题、正文图片与最终提交边界封装为可测试脚本',
  },
  {
    badge: '阶段 03 · 多账号并发回放',
    summary: '同一脚本自动分发至多平台账号，省去重复粘贴与上传',
  },
  {
    badge: '阶段 04 · 业务证据核验',
    summary: '逐端校验作品链接或平台回执，确认后再标记成功',
  },
] as const;

const targets = [
  {
    id: 'wechat',
    name: '微信公众号 · 主号',
    mode: '并发通道 1',
    dotClass: styles.dotWechat,
    meta: '注入 {{title}} · 原生传图 · 校验回执',
  },
  {
    id: 'red',
    name: '小红书 · 图文号',
    mode: '并发通道 2',
    dotClass: styles.dotRed,
    meta: '注入 {{title}} · 组图上传 · 核对地址',
  },
  {
    id: 'zhihu',
    name: '知乎 · 专栏号',
    mode: '同脚本复用',
    dotClass: styles.dotZhihu,
    meta: '注入 {{content}} · 提交边界 · 核验成功',
  },
] as const;

export function RecordReplayShowcase() {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const isInView = useInView(rootRef, { amount: 0.25 });
  const { motionAllowed } = useMotionPreferences();
  const [paused, setPaused] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(3);

  useGSAP(
    () => {
      if (!motionAllowed) {
        timelineRef.current = null;
        return;
      }

      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 1.8,
          defaults: { ease: 'power3.out' },
        });

        // 初始复位：准备开始新一轮“一次录制 → 三端回放”演绎
        tl.call(() => setPhaseIndex(0))
          .set('[data-rr-token]', { opacity: 0.2, scale: 0.9 })
          .set('[data-rr-field]', {
            borderColor: 'rgba(148, 163, 184, 0.16)',
            backgroundColor: 'rgba(255, 255, 255, 0.035)',
          })
          .set('[data-rr-submit]', {
            borderColor: 'rgba(96, 165, 250, 0.35)',
            scale: 1,
          })
          .set('[data-rr-script]', { opacity: 0.25, y: 8, scale: 0.96 })
          .set('[data-rr-hub]', { scale: 0.92 })
          .set('[data-rr-beam]', { strokeDashoffset: 100, opacity: 0 })
          .set('[data-rr-bar]', { scaleX: 0 })
          .set('[data-rr-status]', { opacity: 0, scale: 0.85 })
          .set('[data-rr-target]', {
            borderColor: 'rgba(148, 163, 184, 0.18)',
          })
          .set('[data-rr-progress]', { scaleX: 0 })
          .set('[data-rr-cursor]', { opacity: 1, x: 24, y: 18 })
          .set('[data-rr-ripple]', { opacity: 0, scale: 0.3 })

          // 阶段 1：模拟人工只操作 1 次（点击标题 -> 正文图片 -> 提交边界）
          .to('[data-rr-cursor]', { x: 176, y: 20, duration: 0.55 }, 0.15)
          .set('[data-rr-ripple]', { x: 182, y: 24, opacity: 0.9, scale: 0.35 })
          .to('[data-rr-ripple]', { scale: 1.5, opacity: 0, duration: 0.42 })
          .to(
            '[data-rr-field="0"]',
            {
              borderColor: 'rgba(56, 189, 248, 0.65)',
              backgroundColor: 'rgba(37, 99, 235, 0.14)',
              duration: 0.24,
            },
            '<'
          )
          .to(
            '[data-rr-token="0"]',
            { opacity: 1, scale: 1, duration: 0.3 },
            '<'
          )

          .to('[data-rr-cursor]', { x: 190, y: 74, duration: 0.48 }, '+=0.08')
          .set('[data-rr-ripple]', { x: 196, y: 78, opacity: 0.9, scale: 0.35 })
          .to('[data-rr-ripple]', { scale: 1.5, opacity: 0, duration: 0.42 })
          .to(
            '[data-rr-field="1"]',
            {
              borderColor: 'rgba(56, 189, 248, 0.65)',
              backgroundColor: 'rgba(37, 99, 235, 0.14)',
              duration: 0.24,
            },
            '<'
          )
          .to(
            '[data-rr-token="1"]',
            { opacity: 1, scale: 1, duration: 0.3 },
            '<'
          )

          .to('[data-rr-cursor]', { x: 162, y: 126, duration: 0.46 }, '+=0.08')
          .set('[data-rr-ripple]', {
            x: 168,
            y: 130,
            opacity: 0.9,
            scale: 0.35,
          })
          .to('[data-rr-ripple]', { scale: 1.6, opacity: 0, duration: 0.45 })
          .to(
            '[data-rr-submit]',
            {
              borderColor: 'rgba(248, 113, 113, 0.78)',
              scale: 1.015,
              duration: 0.22,
              yoyo: true,
              repeat: 1,
            },
            '<'
          )
          .to('[data-rr-cursor]', { opacity: 0, duration: 0.25 }, '+=0.08')

          // 阶段 2：生成可复用脚本并点亮中枢节点
          .call(() => setPhaseIndex(1))
          .to('[data-rr-script]', {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
          })
          .to(
            '[data-rr-hub]',
            { scale: 1.1, duration: 0.28, yoyo: true, repeat: 1 },
            '<0.12'
          )

          // 阶段 3：脚本沿 3 条光轨扇出并并发回放
          .call(() => setPhaseIndex(2))
          .to('[data-rr-beam]', {
            opacity: 1,
            strokeDashoffset: 0,
            duration: 0.78,
            stagger: 0.1,
            ease: 'power2.inOut',
          })
          .to('[data-rr-beam]', { opacity: 0.22, duration: 0.25 }, '>-0.18')
          .to(
            '[data-rr-target]',
            {
              borderColor: 'rgba(96, 165, 250, 0.45)',
              duration: 0.24,
              stagger: 0.08,
            },
            '<-0.32'
          )
          .to(
            '[data-rr-bar]',
            {
              scaleX: 1,
              duration: 1.05,
              stagger: 0.14,
              ease: 'power2.out',
            },
            '<'
          )

          // 阶段 4：业务证据逐端校验通过
          .call(() => setPhaseIndex(3))
          .to('[data-rr-target]', {
            borderColor: 'rgba(52, 211, 153, 0.48)',
            duration: 0.28,
            stagger: 0.12,
          })
          .to(
            '[data-rr-status]',
            {
              opacity: 1,
              scale: 1,
              duration: 0.34,
              stagger: 0.12,
              ease: 'back.out(1.7)',
            },
            '<'
          );

        // 底部总时间轴与整个剧本总时长保持 1:1 同步
        const total = tl.duration();
        tl.to(
          '[data-rr-progress]',
          { scaleX: 1, duration: total, ease: 'none' },
          0
        );

        timelineRef.current = tl;
        if (!isInView || paused) tl.pause();
      });

      return () => {
        timelineRef.current = null;
        media.revert();
      };
    },
    { scope: rootRef, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  // 滚出视口自动暂停，滚入视口继续，避免屏幕外空转 GPU
  useEffect(() => {
    const tl = timelineRef.current;
    if (!tl || !motionAllowed) return;
    if (isInView && !paused) {
      tl.play();
    } else {
      tl.pause();
    }
  }, [isInView, paused, motionAllowed]);

  function handleTogglePause() {
    const tl = timelineRef.current;
    if (!tl) return;
    if (paused) {
      setPaused(false);
      tl.play();
    } else {
      setPaused(true);
      tl.pause();
    }
  }

  function handleReplay() {
    const tl = timelineRef.current;
    if (!tl) return;
    setPaused(false);
    tl.restart();
  }

  const currentPhase = motionAllowed ? phases[phaseIndex] : phases[3];

  return (
    <div
      ref={rootRef}
      className={styles.theater}
      role="region"
      aria-label="一次录制、多平台并发回放核心能力演示"
    >
      <div className={styles.topBar}>
        <div className={styles.topLeft}>
          <span className={styles.phaseBadge}>
            <span className={styles.phaseDot} aria-hidden="true" />
            {currentPhase.badge}
          </span>
          <p className={styles.phaseSummary}>
            <strong>录制 1 次，自动回放 3 端</strong> · {currentPhase.summary}
          </p>
        </div>

        <div className={styles.topRight}>
          <span className={styles.savingsChip}>
            <Sparkles size={13} aria-hidden="true" />
            告别重复粘贴与传图
          </span>
          {motionAllowed ? (
            <>
              <button
                type="button"
                className={styles.controlBtn}
                onClick={handleTogglePause}
                aria-label={
                  paused ? '继续播放录制回放演示' : '暂停录制回放演示'
                }
                aria-pressed={paused}
                title={paused ? '继续播放' : '暂停演示'}
              >
                {paused ? (
                  <Play size={13} aria-hidden="true" />
                ) : (
                  <Pause size={13} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                className={styles.controlBtn}
                onClick={handleReplay}
                aria-label="重播录制回放演示"
                title="重播动画"
              >
                <RotateCcw size={13} aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      </div>

      <div className={styles.stage}>
        {/* 左：一次录制模拟浏览器 */}
        <div className={styles.recordPane}>
          <div className={styles.paneHeader}>
            <span className={styles.paneDots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span>受管浏览器 · 只需示范一次</span>
            <span className={styles.recTag}>
              <i aria-hidden="true" />
              REC
            </span>
          </div>

          <div className={styles.formCanvas}>
            <div className={styles.formField} data-rr-field="0">
              <span className={styles.fieldLabel}>
                <FileText size={13} aria-hidden="true" />
                文章标题栏
              </span>
              <code className={styles.fieldToken} data-rr-token="0">
                {'{{ title }}'}
              </code>
            </div>

            <div className={styles.formField} data-rr-field="1">
              <span className={styles.fieldLabel}>
                <ImageIcon size={13} aria-hidden="true" />
                正文与本地配图
              </span>
              <code className={styles.fieldToken} data-rr-token="1">
                {'{{ content }}'}
              </code>
            </div>

            <div className={styles.submitTarget} data-rr-submit="">
              <span className={styles.fieldLabel}>
                <Send size={13} aria-hidden="true" />
                点击平台「发布」按钮
              </span>
              <span className={styles.submitBadge}>提交边界</span>
            </div>

            {/* 模拟鼠标光标与点击水波纹 */}
            <span
              className={styles.ripple}
              data-rr-ripple=""
              aria-hidden="true"
            />
            <svg
              className={styles.cursor}
              data-rr-cursor=""
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 3L19 12.2L12.1 13.7L8.6 20L5 3Z"
                fill="#ffffff"
                stroke="#0b1120"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className={styles.scriptOutput} data-rr-script="">
            <span className={styles.fieldLabel}>
              <FileCode2 size={14} aria-hidden="true" />
              沉淀为可复用脚本
            </span>
            <code>publish_flow.json</code>
          </div>
        </div>

        {/* 中：1 -> 3 能量扇出总线 */}
        <div className={styles.bridgePane} aria-hidden="true">
          <svg
            className={styles.bridgeSvg}
            viewBox="0 0 120 264"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="rrBeamGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="55%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
            </defs>
            <path
              className={styles.bridgeBasePath}
              d="M 0 132 H 56 M 64 132 C 88 132 90 42 120 42 M 64 132 H 120 M 64 132 C 88 132 90 222 120 222"
            />
            <path
              className={styles.bridgePulsePath}
              data-rr-beam=""
              pathLength={100}
              d="M 0 132 H 64 C 88 132 90 42 120 42"
            />
            <path
              className={styles.bridgePulsePath}
              data-rr-beam=""
              pathLength={100}
              d="M 0 132 H 120"
            />
            <path
              className={styles.bridgePulsePath}
              data-rr-beam=""
              pathLength={100}
              d="M 0 132 H 64 C 88 132 90 222 120 222"
            />
          </svg>
          <div className={styles.bridgeHub} data-rr-hub="">
            <Workflow size={20} strokeWidth={1.9} />
          </div>
        </div>

        {/* 右：多平台并发回放与业务确认 */}
        <div className={styles.replayPane}>
          {targets.map((target) => (
            <div
              key={target.id}
              className={styles.targetCard}
              data-rr-target=""
            >
              <div className={styles.targetTop}>
                <span className={styles.targetInfo}>
                  <span
                    className={`${styles.targetDot} ${target.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className={styles.targetName}>{target.name}</span>
                  <span className={styles.targetMode}>{target.mode}</span>
                </span>
                <span className={styles.targetStatus} data-rr-status="">
                  <CheckCircle2 size={12} aria-hidden="true" />
                  已确认发布
                </span>
              </div>
              <span className={styles.targetTrack} aria-hidden="true">
                <span className={styles.targetBar} data-rr-bar="" />
              </span>
              <div className={styles.targetMeta}>
                <span>{target.meta}</span>
                <span>AUTO</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.timelineBar} aria-hidden="true">
        <div className={styles.timelineTrack}>
          <span className={styles.timelineFill} data-rr-progress="" />
        </div>
        <div className={styles.timelineSteps}>
          {phases.map((item, index) => (
            <span
              key={item.badge}
              className={
                (motionAllowed ? phaseIndex : 3) === index
                  ? styles.timelineStepActive
                  : undefined
              }
            >
              {item.badge}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
