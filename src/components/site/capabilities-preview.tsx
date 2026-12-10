'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { useInView } from 'motion/react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Braces,
  Check,
  FileText,
  Image as ImageIcon,
  Layers3,
  Link2,
  MousePointer2,
  Play,
  Rss,
  Search,
  Workflow,
} from 'lucide-react';
import { useMotionPreferences } from './motion-provider';
import styles from './capabilities-preview.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP);

type PreviewKind = 'content' | 'knowledge' | 'script';

function PreviewScene({
  kind,
  className,
  children,
}: {
  kind: PreviewKind;
  className: string;
  children: ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const canPlayRef = useRef(false);
  const isInView = useInView(rootRef, { amount: 0.2 });
  const { motionAllowed } = useMotionPreferences();

  useGSAP(
    () => {
      if (!motionAllowed) return;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const timeline = gsap.timeline({
          paused: true,
          delay: 0.8,
          repeat: -1,
          repeatDelay: 1.6,
          defaults: { ease: 'power2.inOut' },
        });

        // 循环只控制内层装饰，外层卡片继续由一次性入场管理，正文始终可读。
        if (kind === 'content') {
          timeline
            .addLabel('write', 0)
            .fromTo(
              '[data-loop-line]',
              { scaleX: 0.25 },
              {
                scaleX: 1,
                duration: 0.9,
                stagger: 0.25,
                immediateRender: false,
              },
              'write'
            )
            .to(
              '[data-loop-caret]',
              {
                opacity: 1,
                duration: 0.16,
                repeat: 5,
                yoyo: true,
                repeatDelay: 0.2,
              },
              'write'
            )
            .to(
              '[data-loop-document]',
              {
                y: -4,
                duration: 1.3,
                repeat: 1,
                yoyo: true,
                ease: 'sine.inOut',
              },
              'write'
            )
            .addLabel('media', 2)
            .to(
              '[data-loop-swatch]',
              { y: -4, duration: 0.4, stagger: 0.18, repeat: 1, yoyo: true },
              'media'
            )
            .fromTo(
              '[data-loop-scan]',
              { xPercent: -110, opacity: 0 },
              {
                xPercent: 400,
                opacity: 1,
                duration: 1.6,
                immediateRender: false,
              },
              'media'
            )
            .to('[data-loop-scan]', { opacity: 0, duration: 0.2 }, 'media+=1.4')
            .to(
              '[data-loop-play]',
              { scale: 1.12, duration: 0.4, repeat: 1, yoyo: true },
              'media+=0.6'
            )
            .addLabel('organize', 4.1)
            .to(
              '[data-loop-badge]',
              { y: -3, duration: 0.6, repeat: 1, yoyo: true },
              'organize'
            )
            .to(
              '[data-loop-highlight]',
              { opacity: 1, duration: 0.4 },
              'organize'
            )
            .to(
              '[data-loop-highlight]',
              { opacity: 0, duration: 0.5 },
              'organize+=1.1'
            );
        } else if (kind === 'knowledge') {
          timeline
            .addLabel('sources', 0)
            .to(
              '[data-loop-source]',
              {
                y: -3,
                scale: 1.12,
                duration: 0.35,
                stagger: 0.2,
                repeat: 1,
                yoyo: true,
              },
              'sources'
            )
            .to(
              '[data-loop-connector]',
              { y: 5, duration: 0.4, repeat: 1, yoyo: true },
              'sources+=0.65'
            )
            .addLabel('search', 1.5)
            .set(
              '[data-loop-search-progress]',
              { opacity: 1, scaleX: 0 },
              'search'
            )
            .to(
              '[data-loop-search-progress]',
              { scaleX: 1, duration: 1.6 },
              'search'
            )
            .to(
              '[data-loop-submit]',
              { x: 3, duration: 0.3, repeat: 1, yoyo: true },
              'search'
            )
            .to(
              '[data-loop-caret]',
              {
                opacity: 1,
                duration: 0.15,
                repeat: 3,
                yoyo: true,
                repeatDelay: 0.2,
              },
              'search'
            )
            .addLabel('results', 3.2)
            .to(
              '[data-loop-search-progress]',
              { opacity: 0, duration: 0.4 },
              'results'
            )
            .to(
              '[data-loop-highlight]',
              { opacity: 1, duration: 0.45, stagger: 0.4 },
              'results'
            )
            .to(
              '[data-loop-result-icon]',
              {
                scale: 1.15,
                duration: 0.4,
                stagger: 0.4,
                repeat: 1,
                yoyo: true,
              },
              'results'
            )
            .to(
              '[data-loop-highlight]',
              { opacity: 0, duration: 0.5, stagger: 0.4 },
              'results+=1.6'
            );
        } else {
          timeline
            .addLabel('steps', 0)
            .set('[data-loop-flow]', { scaleY: 0, opacity: 1 }, 'steps')
            .to(
              '[data-loop-flow]',
              { scaleY: 1, duration: 3.2, ease: 'none' },
              'steps+=0.4'
            );
          for (let index = 0; index < 3; index += 1) {
            timeline
              .to(
                `[data-loop-highlight="step-${index}"]`,
                { opacity: 1, duration: 0.4 },
                index * 1.3
              )
              .to(
                `[data-loop-step="${index}"]`,
                { scale: 1.16, duration: 0.45, repeat: 1, yoyo: true },
                index * 1.3
              )
              .to(
                `[data-loop-highlight="step-${index}"]`,
                { opacity: 0, duration: 0.5 },
                index * 1.3 + 1.1
              );
          }
          timeline
            .to(
              '[data-loop-binding]',
              { x: 3, duration: 0.3, stagger: 0.2, repeat: 1, yoyo: true },
              'steps+=1.6'
            )
            .addLabel('review', 4.2)
            .to('[data-loop-flow]', { opacity: 0, duration: 0.4 }, 'review')
            .to(
              '[data-loop-review]',
              { x: 3, duration: 0.5, stagger: 0.5, repeat: 1, yoyo: true },
              'review'
            );
        }

        const duration = timeline.duration();
        timeline
          .set('[data-loop-progress]', { scaleX: 0, opacity: 0.65 }, 0)
          .to('[data-loop-progress]', { scaleX: 1, duration, ease: 'none' }, 0)
          .to(
            '[data-loop-progress]',
            { opacity: 0, duration: 0.3 },
            duration - 0.3
          );
        timelineRef.current = timeline;
        timeline.paused(!canPlayRef.current);
        return () => {
          timelineRef.current = null;
        };
      });
      return () => media.revert();
    },
    {
      scope: rootRef,
      dependencies: [kind, motionAllowed],
      revertOnUpdate: true,
    }
  );

  useEffect(() => {
    // 离屏与切到后台都冻结当前位置；返回后继续，不重播外层入场。
    const syncPlayback = () => {
      canPlayRef.current = isInView && document.visibilityState === 'visible';
      timelineRef.current?.paused(!canPlayRef.current);
    };
    syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    return () => document.removeEventListener('visibilitychange', syncPlayback);
  }, [isInView]);

  return (
    <div ref={rootRef} className={className} data-preview-scene={kind}>
      {children}
      <span className={styles.loopTrack} aria-hidden="true">
        <span data-loop-progress="" />
      </span>
    </div>
  );
}

function PreviewHighlight({ step = '' }: { step?: string }) {
  return (
    <span
      className={styles.loopHighlight}
      data-loop-highlight={step}
      aria-hidden="true"
    />
  );
}

export function ContentPreview() {
  return (
    <PreviewScene kind="content" className={styles.contentScene}>
      <div className={styles.documentStack} data-scene-part="">
        <div className={styles.document} data-loop-document="">
          <div className={styles.documentToolbar}>
            <span>
              <FileText size={14} /> 文章
            </span>
            <span className={styles.documentFormat}>Markdown</span>
          </div>
          <div className={styles.documentBody}>
            <span className={styles.documentEyebrow}>创作笔记</span>
            <h4>
              把日常的灵感，
              <br />
              写成值得分享的内容。
              <i
                className={styles.caret}
                data-loop-caret=""
                aria-hidden="true"
              />
            </h4>
            <p>
              记下一个想法，留住一段风景。
              <br />
              让零散的素材，慢慢长成自己的作品。
            </p>
            <div className={styles.editorialArt}>
              <span className={styles.artSun} />
              <span className={styles.artArch} />
              <span className={styles.artPlane} />
              <span className={styles.artCaption}>灵感，正在成形。</span>
              <span
                className={styles.artScan}
                data-loop-scan=""
                aria-hidden="true"
              />
            </div>
            <div className={styles.documentLines}>
              <i data-loop-line="" />
              <i data-loop-line="" />
            </div>
          </div>
        </div>
      </div>
      <div className={styles.imageNote} data-scene-part="">
        <div className={styles.imageSwatches}>
          <i data-loop-swatch="" />
          <i data-loop-swatch="" />
          <i data-loop-swatch="" />
        </div>
        <span className={styles.noteLabel}>
          <ImageIcon size={14} /> 图文素材
        </span>
        <strong>收集沿途的色彩</strong>
      </div>
      <div className={styles.videoNote} data-scene-part="">
        <div className={styles.videoArt}>
          <span data-loop-play="">
            <Play size={17} fill="currentColor" />
          </span>
        </div>
        <div>
          <span className={styles.noteLabel}>视频</span>
          <strong>记录创作片段</strong>
        </div>
      </div>
      <div className={styles.contentBadge} data-scene-part="">
        <PreviewHighlight />
        <Layers3 size={15} data-loop-badge="" /> 内容与媒体，一起整理
      </div>
    </PreviewScene>
  );
}

export function KnowledgePreview() {
  return (
    <PreviewScene kind="knowledge" className={styles.knowledgeScene}>
      <div className={styles.sourceRow} data-scene-part="">
        <span>
          <FileText size={15} data-loop-source="" /> Markdown
        </span>
        <span>
          <Link2 size={15} data-loop-source="" /> 网页
        </span>
        <span>
          <Rss size={15} data-loop-source="" /> RSS / Atom
        </span>
      </div>
      <div className={styles.sourceConnector} data-scene-part="">
        <ArrowDown size={18} data-loop-connector="" />
      </div>
      <div className={styles.searchCard} data-scene-part="">
        <Search size={20} />
        <span>
          如何把灵感整理成内容？
          <i className={styles.caret} data-loop-caret="" aria-hidden="true" />
        </span>
        <span className={styles.searchSubmit}>
          <ArrowRight size={18} data-loop-submit="" />
        </span>
        <span
          className={styles.searchProgress}
          data-loop-search-progress=""
          aria-hidden="true"
        />
      </div>
      <div className={styles.searchResults}>
        <div className={styles.resultHeading} data-scene-part="">
          <span>在自己的知识库里寻找</span>
          <span>语义关联</span>
        </div>
        <div className={styles.searchResult} data-scene-part="">
          <PreviewHighlight />
          <span className={styles.resultIcon}>
            <BookOpen size={18} data-loop-result-icon="" />
          </span>
          <div>
            <strong>建立自己的灵感收集箱</strong>
            <p>
              把随手记录的想法与参考资料，按主题整理，
              <mark>让素材成为创作的起点</mark>。
            </p>
            <span className={styles.resultSource}>创作方法 / 笔记.md</span>
          </div>
        </div>
        <div className={styles.searchResult} data-scene-part="">
          <PreviewHighlight />
          <span className={styles.resultIcon}>
            <Rss size={18} data-loop-result-icon="" />
          </span>
          <div>
            <strong>从日常观察到一篇文章</strong>
            <p>从一个具体问题出发，串联已有的素材，找到自己的表达角度。</p>
            <span className={styles.resultSource}>灵感周刊 / RSS 订阅</span>
          </div>
        </div>
      </div>
    </PreviewScene>
  );
}

export function ScriptPreview() {
  return (
    <PreviewScene kind="script" className={styles.scriptScene}>
      <div className={styles.scriptHeading} data-scene-part="">
        <span>
          <Workflow size={16} /> 文章发布流程
        </span>
        <span>流程示意</span>
      </div>
      <div className={styles.flowSteps}>
        <span
          className={styles.flowBeam}
          data-loop-flow=""
          aria-hidden="true"
        />
        <div className={styles.flowStep} data-scene-part="">
          <PreviewHighlight step="step-0" />
          <span className={styles.stepIcon}>
            <MousePointer2 size={19} data-loop-step="0" />
          </span>
          <div>
            <strong>打开编辑页面</strong>
            <p>从录制的入口开始</p>
          </div>
          <span className={styles.stepType}>页面操作</span>
        </div>
        <div
          className={`${styles.flowStep} ${styles.flowStepContent}`}
          data-scene-part=""
        >
          <PreviewHighlight step="step-1" />
          <span className={styles.stepIcon}>
            <Braces size={19} data-loop-step="1" />
          </span>
          <div>
            <strong>填入这次的内容</strong>
            <div className={styles.variableBindings}>
              <span>
                标题 <ArrowRight size={12} data-loop-binding="" /> 文章标题
              </span>
              <span>
                正文 <ArrowRight size={12} data-loop-binding="" /> 文章正文
              </span>
            </div>
          </div>
        </div>
        <div className={styles.flowStep} data-scene-part="">
          <PreviewHighlight step="step-2" />
          <span className={styles.stepIcon}>
            <Check size={19} data-loop-step="2" />
          </span>
          <div>
            <strong>提交并核对结果</strong>
            <p>依据本次发布的业务证据确认</p>
          </div>
        </div>
      </div>
      <div className={styles.scriptReview} data-scene-part="">
        <span>投入使用前</span>
        <strong>
          检查 <ArrowRight size={13} data-loop-review="" /> 测试{' '}
          <ArrowRight size={13} data-loop-review="" /> 启用
        </strong>
      </div>
    </PreviewScene>
  );
}
