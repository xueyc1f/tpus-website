'use client';

import { useRef, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  Cpu,
  Link2,
  MousePointer2,
  ScanLine,
  ShieldCheck,
} from 'lucide-react';
import { site, workflowSteps } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import { RecordReplayShowcase } from './record-replay-showcase';
import styles from './workflow-section.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SceneProps {
  motionAllowed: boolean;
}

const sceneEase = [0.16, 1, 0.3, 1] as const;

function RecordingScene({ motionAllowed }: SceneProps) {
  const fields = [
    { label: '标题输入框', token: '{{ title }}' },
    { label: '正文与本地图片注入', token: '{{ content }}' },
    { label: '封面与话题预设', token: '{{ cover }}' },
  ];

  return (
    <div>
      <div className={styles.sceneBar}>
        <span className={styles.sceneBarTitle}>
          <ShieldCheck size={14} aria-hidden="true" />
          受管理的 Chrome / Chromium 浏览器
        </span>
        <span className={`${styles.sceneChip} ${styles.sceneChipLive}`}>
          <i aria-hidden="true" />
          录制模式
        </span>
      </div>
      <h3 className={styles.sceneHeadline}>走一遍真实页面，变量自动留位</h3>
      <p className={styles.sceneSub}>
        录制器记录稳定的控件事实、媒体上传路径与显式提交边界，生成可在工作台检查和编辑的脚本。
      </p>
      <div className={styles.captureStack}>
        {fields.map((field, index) => (
          <m.div
            key={field.token}
            className={styles.captureField}
            initial={motionAllowed ? { opacity: 0, x: -12 } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              duration: motionAllowed ? 0.36 : 0,
              delay: motionAllowed ? 0.06 + index * 0.08 : 0,
              ease: sceneEase,
            }}
          >
            <span>{field.label}</span>
            <code>{field.token}</code>
          </m.div>
        ))}
      </div>
      <m.div
        className={styles.boundaryBanner}
        initial={motionAllowed ? { opacity: 0, y: 10 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: motionAllowed ? 0.4 : 0,
          delay: motionAllowed ? 0.3 : 0,
          ease: sceneEase,
        }}
      >
        <span>
          <MousePointer2
            size={14}
            style={{ display: 'inline', marginRight: 6 }}
            aria-hidden="true"
          />
          显式标记最终提交边界，杜绝中间步骤误判
        </span>
        <ArrowRight size={14} aria-hidden="true" />
      </m.div>
    </div>
  );
}

function ReplayScene({ motionAllowed }: SceneProps) {
  const lanes = [
    {
      name: '微信公众号 · A',
      width: '82%',
      badge: '执行中 · 04/05',
      queued: false,
    },
    {
      name: '小红书 · B',
      width: '64%',
      badge: '执行中 · 03/05',
      queued: false,
    },
    {
      name: '微信公众号 · A',
      width: '22%',
      badge: '同账号串行排队',
      queued: true,
    },
  ];

  return (
    <div>
      <div className={styles.sceneBar}>
        <span className={styles.sceneBarTitle}>
          <Cpu size={14} aria-hidden="true" />
          多账号执行调度器
        </span>
        <span className={styles.sceneChip}>先测试 · 再回放</span>
      </div>
      <h3 className={styles.sceneHeadline}>不同账号并发执行，同账号严格串行</h3>
      <p className={styles.sceneSub}>
        按有效并发上限调度不同平台账号；同一账号的多个任务顺序排队，避免会话互抢或页面覆盖。
      </p>
      <div className={styles.laneList}>
        {lanes.map((lane, index) => (
          <m.div
            key={`${lane.name}-${index}`}
            className={styles.laneRow}
            initial={motionAllowed ? { opacity: 0, y: 10 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: motionAllowed ? 0.36 : 0,
              delay: motionAllowed ? 0.05 + index * 0.08 : 0,
              ease: sceneEase,
            }}
          >
            <span className={styles.laneName}>{lane.name}</span>
            <span className={styles.laneTrack} aria-hidden="true">
              <m.span
                className={`${styles.laneProgress} ${
                  lane.queued ? styles.laneProgressQueued : ''
                }`}
                style={{ width: lane.width }}
                initial={motionAllowed ? { scaleX: 0 } : false}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: motionAllowed ? 0.72 : 0,
                  delay: motionAllowed ? 0.14 + index * 0.1 : 0,
                  ease: sceneEase,
                }}
              />
            </span>
            <span
              className={`${styles.laneBadge} ${
                lane.queued ? styles.laneBadgeQueued : ''
              }`}
            >
              {lane.badge}
            </span>
          </m.div>
        ))}
      </div>
      <div className={styles.replayMeta}>
        <Check size={14} aria-hidden="true" />
        <span>本地图片走编辑器原生上传，无法证明写入完整则显式报错。</span>
      </div>
    </div>
  );
}

function EvidenceScene({ motionAllowed }: SceneProps) {
  return (
    <div>
      <div className={styles.sceneBar}>
        <span className={styles.sceneBarTitle}>
          <ScanLine size={14} aria-hidden="true" />
          业务证据核验层
        </span>
        <span className={styles.sceneChip}>拒绝虚报成功</span>
      </div>
      <h3 className={styles.sceneHeadline}>任务接纳 ≠ 步骤跑完 ≠ 发布成功</h3>
      <p className={styles.sceneSub}>
        仅当校验到匹配的作品链接、页面结果或提交链路回执时标记成功；证据不足则保留待核实，绝不自动盲目重发。
      </p>
      <m.div
        className={styles.evidenceCardOk}
        initial={motionAllowed ? { opacity: 0, y: 12, scale: 0.98 } : false}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: motionAllowed ? 0.4 : 0,
          delay: motionAllowed ? 0.05 : 0,
          ease: sceneEase,
        }}
      >
        <span className={styles.evidenceIconOk} aria-hidden="true">
          <CheckCheck size={17} />
        </span>
        <div>
          <strong>已确认发布</strong>
          <p>校验通过：目标主文档地址与发布请求回执一致。</p>
        </div>
        <span className={styles.evidenceTagOk}>有据可查</span>
      </m.div>
      <m.div
        className={styles.evidenceProof}
        initial={motionAllowed ? { opacity: 0, x: -10 } : false}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: motionAllowed ? 0.36 : 0,
          delay: motionAllowed ? 0.16 : 0,
          ease: sceneEase,
        }}
      >
        <span>
          <Link2
            size={12}
            style={{ display: 'inline', marginRight: 6 }}
            aria-hidden="true"
          />
          observed_url + result_request_evidence
        </span>
        <span>VERIFIED</span>
      </m.div>
      <m.div
        className={styles.evidenceCardWarn}
        initial={motionAllowed ? { opacity: 0, y: 12 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: motionAllowed ? 0.4 : 0,
          delay: motionAllowed ? 0.26 : 0,
          ease: sceneEase,
        }}
      >
        <span className={styles.evidenceIconWarn} aria-hidden="true">
          <AlertCircle size={17} />
        </span>
        <div>
          <strong>待核实（needs_verification）</strong>
          <p>
            已触达提交边界但未拿到充分证据，保留真实状态供你核对，避免重复发文。
          </p>
        </div>
      </m.div>
    </div>
  );
}

const scenes = [RecordingScene, ReplayScene, EvidenceScene];

export function WorkflowSection() {
  const rootRef = useRef<HTMLElement>(null);
  const railFillRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const { motionAllowed } = useMotionPreferences();
  const ActiveScene = scenes[active];

  useGSAP(
    () => {
      if (!motionAllowed) return;
      const media = gsap.matchMedia();

      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-wf-reveal]', {
          opacity: 0,
          y: 22,
          duration: 0.72,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 76%',
            once: true,
          },
        });
      });

      media.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          const items = gsap.utils.toArray<HTMLElement>('[data-wf-step]');
          items.forEach((item, index) => {
            ScrollTrigger.create({
              trigger: item,
              start: 'top 58%',
              end: 'bottom 42%',
              onEnter: () => setActive(index),
              onEnterBack: () => setActive(index),
            });
          });

          if (railFillRef.current) {
            gsap.fromTo(
              railFillRef.current,
              { scaleY: 0.16 },
              {
                scaleY: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: '[data-wf-list]',
                  start: 'top 64%',
                  end: 'bottom 48%',
                  scrub: 0.25,
                },
              }
            );
          }
        }
      );

      return () => media.revert();
    },
    { scope: rootRef, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  return (
    <section
      ref={rootRef}
      id="workflow"
      className={styles.section}
      data-motion={motionAllowed ? 'on' : 'off'}
      aria-labelledby="workflow-title"
    >
      <div className="site-container">
        <div className={styles.header} data-wf-reveal="">
          <div>
            <p className="eyebrow eyebrow-dark">
              <span className="eyebrow-dot" aria-hidden="true" />
              可靠发布内核
            </p>
            <h2 id="workflow-title">录制一次，测试验证，凭据收尾</h2>
          </div>
          <p className={styles.headerLead}>
            在受管理的浏览器中录制一次真实发布流程，将重复点击沉淀为可复用脚本。
            <strong>执行结束不等于发布成功</strong>
            ，Tpus 会继续核对业务证据，让每一次发布都有迹可循。
          </p>
        </div>

        <RecordReplayShowcase />

        <div className={styles.stageGrid}>
          <div className={styles.stepsColumn} data-wf-list="">
            <div className={styles.railTrack} aria-hidden="true">
              <span
                ref={railFillRef}
                className={styles.railFill}
                style={
                  motionAllowed
                    ? undefined
                    : {
                        transform: `scaleY(${(active + 1) / workflowSteps.length})`,
                      }
                }
              />
            </div>

            <ol className={styles.stepList} aria-label="发布工作流步骤">
              {workflowSteps.map((step, index) => (
                <li
                  key={step.id}
                  data-wf-step=""
                  className={active === index ? styles.stepActive : undefined}
                >
                  <button
                    type="button"
                    className={styles.stepButton}
                    onClick={() => setActive(index)}
                    aria-pressed={active === index}
                    aria-controls="workflow-visual"
                    aria-label={`查看第 ${index + 1} 步：${step.title}`}
                  >
                    <span className={`${styles.stepNumber} tabular-nums`}>
                      0{index + 1}
                    </span>
                    <span>
                      <strong className={styles.stepTitle}>{step.title}</strong>
                      <span className={styles.stepDescription}>
                        {step.description}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={16}
                      className={styles.stepArrow}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              ))}
            </ol>

            <a
              className={`text-link ${styles.guideLink}`}
              href={site.publishingGuideUrl}
              target="_blank"
              rel="noreferrer"
            >
              了解第一次发布 <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>

          <div className={styles.visualColumn}>
            <div
              className={styles.visualFrame}
              id="workflow-visual"
              data-step={active}
              aria-label="三阶段发布流程演示"
            >
              <AnimatePresence initial={false} mode="wait">
                <m.div
                  key={active}
                  className={styles.scenePanel}
                  initial={motionAllowed ? { opacity: 0, y: 8 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={motionAllowed ? { opacity: 0, y: -6 } : undefined}
                  transition={{
                    duration: motionAllowed ? 0.16 : 0,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <ActiveScene motionAllowed={motionAllowed} />
                </m.div>
              </AnimatePresence>

              <div className={styles.visualCounter} aria-hidden="true">
                <span>{workflowSteps[active]?.title}</span>
                <strong className="tabular-nums">0{active + 1} / 03</strong>
              </div>
            </div>

            <p className={styles.footnote}>
              发布需要有效登录账号与适配当前页面的已测试脚本；平台目录仅表示内置配置入口，不代表无条件发布成功。
            </p>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <span className={styles.bottomFact}>
            <ShieldCheck size={15} aria-hidden="true" />
            任务接纳、步骤完成与业务确认分离记录，不隐藏真实不确定性。
          </span>
          <a href="#intelligence" className={styles.bottomLink}>
            查看知识库、AI 与系统架构 <ArrowDown size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
