'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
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
import { useGSAP } from '@gsap/react';
import { WorkspaceDemo } from './workspace-demo';
import { useMotionPreferences } from './motion-provider';

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP);

export function HeroSection() {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const hasEntered = useRef(false);
  const { motionAllowed } = useMotionPreferences();

  useGSAP(
    () => {
      if (!motionAllowed) {
        hasEntered.current = true;
        return;
      }
      if (hasEntered.current) return;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        // 标题、工作台与背景依次落位，静态 HTML 无需脚本即可阅读。
        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: () => {
            hasEntered.current = true;
          },
        });
        timeline
          .addLabel('words', 0.08)
          .from('.hero-eyebrow', { opacity: 0, duration: 0.5 }, 'words')
          .from(
            '.hero-copy h1 > span',
            { yPercent: 112, duration: 1.05, stagger: 0.13 },
            'words+=0.05'
          )
          .from(
            '.hero-copy-detail',
            { opacity: 0, x: -12, duration: 0.65, stagger: 0.1 },
            'words+=0.45'
          )
          .addLabel('workspace', 0.32)
          .from(
            '.hero-workspace',
            {
              opacity: 0,
              y: 42,
              scale: 0.96,
              rotationX: 7,
              duration: 1.35,
              transformOrigin: '50% 100%',
            },
            'workspace'
          )
          .from(
            '.hero-visual-tag',
            { opacity: 0, y: 12, duration: 0.65 },
            'workspace+=0.8'
          )
          .from('.hero-bottom', { opacity: 0, duration: 0.7 }, 1.05);
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  function moveSpotlight(event: PointerEvent<HTMLDivElement>) {
    if (!motionAllowed || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    event.currentTarget.style.setProperty('--spot-x', `${x}%`);
    event.currentTarget.style.setProperty('--spot-y', `${y}%`);
  }

  function clearSpotlight() {
    visual.current?.style.removeProperty('--spot-x');
    visual.current?.style.removeProperty('--spot-y');
  }

  return (
    <section ref={root} className="hero-section" aria-labelledby="hero-title">
      <div className="site-container wrap hero-layout">
        <div className="hero-copy">
          <h1 id="hero-title">
            <span>内容与多平台</span>
            <span>发布工作台</span>
          </h1>
          <p className="hero-description hero-copy-detail">
            面向内容创作者和运营人员，管理文章、图文、视频三类内容，并连接知识素材、账号与发布脚本。
          </p>
          <div className="hero-actions hero-copy-detail">
            <a className="button button-primary" href="#download">
              下载安装程序 <ArrowDown size={17} aria-hidden="true" />
            </a>
            <a className="button button-quiet" href="#workflow">
              查看发布流程 <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
          <div className="hero-compatible hero-copy-detail">
            <span>
              <Command size={13} aria-hidden="true" />
              macOS
            </span>
            <i />
            <span>
              <Monitor size={13} aria-hidden="true" />
              Windows
            </span>
            <i />
            <span>
              <Terminal size={13} aria-hidden="true" />
              Linux
            </span>
            <span className="hero-local-label">另支持 HTTP 服务端</span>
          </div>
        </div>
        <div
          ref={visual}
          className="hero-visual"
          data-moment="cursor-spotlight"
          role="group"
          aria-label="Tpus 内容工作台演示"
          onPointerMove={moveSpotlight}
          onPointerLeave={clearSpotlight}
        >
          <div className="hero-workspace">
            <WorkspaceDemo />
          </div>
          <WorkflowCard />
        </div>
      </div>
      <div className="site-container hero-bottom">
        <a href="#experience" className="hero-scroll">
          <ArrowDown size={14} aria-hidden="true" />
          查看内容工作台
        </a>
        <span>从内容整理，到核验发布结果。</span>
      </div>
    </section>
  );
}

function WorkflowCard() {
  const [step, setStep] = useState(2);
  const [paused, setPaused] = useState(false);
  const { motionAllowed } = useMotionPreferences();
  const steps = ['选择账号和脚本', '复用已测试流程', '核验链接或回执'];

  useEffect(() => {
    if (!motionAllowed || paused) return;
    const timer = window.setInterval(() => {
      setStep((current) => (current + 1) % steps.length);
    }, 950);
    return () => window.clearInterval(timer);
  }, [motionAllowed, paused, steps.length]);

  function restart() {
    if (motionAllowed && !paused) setStep(0);
  }

  return (
    <div
      className="hero-visual-tag"
      aria-label="发布流程演示，不会触发真实发布"
      onPointerEnter={restart}
      onFocus={restart}
    >
      <div className="hero-card-heading">
        <span className="tag-signal" />
        <span>发布流程演示</span>
        <span className="hero-step-count">0{step + 1} / 03</span>
      </div>
      <div className="hero-step-label">{steps[step]}</div>
      <div className="hero-step-track" aria-hidden="true">
        {steps.map((label, index) => (
          <span className={index <= step ? 'is-current' : ''} key={label} />
        ))}
      </div>
      <button
        type="button"
        className="hero-loop-toggle"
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
