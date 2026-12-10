'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from 'react';
import { useInView } from 'motion/react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  FileText,
  Layers3,
  Monitor,
  Pause,
  Play,
  Plus,
  Workflow,
} from 'lucide-react';
import { site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import {
  ContentPreview,
  KnowledgePreview,
  ScriptPreview,
} from './capabilities-preview';
import styles from './capabilities-section.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP);

const AUTO_ROTATE_INTERVAL_MS = 8000;

const chapters = [
  {
    id: 'content-library',
    kicker: '内容编辑',
    summary: '让灵感有处安放',
    title: '从一个想法，到一篇好内容。',
    description: '文章、图文、视频统一整理，专注创作本身。',
    points: ['Markdown 排版', '图文与视频', '本地媒体托管'],
    illustration:
      '内容编辑示意：文章与排版预览居中，图文素材和视频卡片分列两侧。',
    icon: FileText,
    preview: ContentPreview,
  },
  {
    id: 'knowledge-library',
    kicker: '知识素材',
    summary: '让积累再次带来灵感',
    title: '需要的参考，就在你的积累里。',
    description: '导入资料与订阅，用语义检索找回相关素材。',
    points: ['RSS / Atom 订阅', '本地向量索引', '语义召回'],
    illustration:
      '知识素材示意：Markdown、网页与 RSS 资料汇入知识库，按语义检索相关摘录。',
    icon: BookOpen,
    preview: KnowledgePreview,
  },
  {
    id: 'publishing-scripts',
    kicker: '发布脚本',
    summary: '让重复操作成为流程',
    title: '操作录一次，发布有章可循。',
    description: '录制发布动作，绑定内容，检查与测试后复用。',
    points: ['可视化工作台', '变量预设绑定', '脚本检查与测试'],
    illustration:
      '发布脚本示意：打开页面、填入内容、提交并核对结果形成步骤链；检查、测试和启用是独立操作。',
    icon: Workflow,
    preview: ScriptPreview,
  },
] as const;

export function CapabilitiesSection() {
  const showcaseRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const hasEnteredRef = useRef(false);
  const lastShownChapterRef = useRef<number | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rotationButtonRef = useRef<HTMLButtonElement>(null);
  const rotationPointerRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isCompact, setIsCompact] = useState(false);
  const [rotationPaused, setRotationPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [pageVisible, setPageVisible] = useState(false);
  const [systemMotionAllowed, setSystemMotionAllowed] = useState(false);
  const { motionAllowed, isPaused } = useMotionPreferences();
  const isShowcaseInView = useInView(showcaseRef, { amount: 0.18, once: true });
  const isStageInView = useInView(stageRef, { amount: 0.4 });
  // useReducedMotion 只读取初始化偏好；轮播直接跟随实时系统媒体查询。
  const rotationAllowed = !isPaused && systemMotionAllowed;
  const isRotating =
    rotationAllowed &&
    isStageInView &&
    pageVisible &&
    !rotationPaused &&
    !isHovered;
  const activeChapter = chapters[activeIndex];
  const Preview = activeChapter.preview;

  useEffect(() => {
    const media = window.matchMedia('(max-width: 900px)');
    const update = () => setIsCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncVisibility = () =>
      setPageVisible(document.visibilityState === 'visible');
    const syncMotion = () => setSystemMotionAllowed(!media.matches);
    syncVisibility();
    syncMotion();
    document.addEventListener('visibilitychange', syncVisibility);
    media.addEventListener('change', syncMotion);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      media.removeEventListener('change', syncMotion);
    };
  }, []);

  useEffect(() => {
    if (!isRotating) return;
    // 每次只安排下一次切换；暂停、离屏、手动选择和卸载都清理旧计时器。
    const timer = window.setTimeout(() => {
      if (
        document.visibilityState !== 'visible' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      )
        return;
      setActiveIndex((index) => (index + 1) % chapters.length);
    }, AUTO_ROTATE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [activeIndex, isRotating]);

  useGSAP(
    () => {
      if (!isShowcaseInView || hasEnteredRef.current) return;
      // 首次可见即消费入场机会，暂停或系统减动效后恢复也不重播。
      if (
        !motionAllowed ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        hasEnteredRef.current = true;
        return;
      }
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        if (hasEnteredRef.current) return;
        hasEnteredRef.current = true;
        const isDesktop = window.matchMedia('(min-width: 901px)').matches;
        const timeline = gsap.timeline({
          defaults: { ease: 'power3.out' },
        });

        timeline
          .addLabel('showcase')
          .from(
            '[data-showcase-nav]',
            {
              opacity: 0,
              x: isDesktop ? -16 : 0,
              y: isDesktop ? 0 : -10,
              duration: 0.42,
            },
            'showcase'
          )
          .from(
            '[data-showcase-stage]',
            {
              opacity: 0,
              x: isDesktop ? 16 : 0,
              y: isDesktop ? 0 : 14,
              duration: 0.48,
            },
            'showcase+=0.07'
          )
          .from(
            '[data-showcase-tab]',
            {
              opacity: 0,
              y: 8,
              duration: 0.24,
              stagger: 0.06,
              ease: 'power2.out',
            },
            'showcase+=0.16'
          );
      });
      return () => media.revert();
    },
    {
      scope: showcaseRef,
      dependencies: [isShowcaseInView, motionAllowed],
      revertOnUpdate: true,
    }
  );

  useGSAP(
    () => {
      if (!isShowcaseInView || lastShownChapterRef.current === activeIndex)
        return;
      if (
        !motionAllowed ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        lastShownChapterRef.current = activeIndex;
        return;
      }
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        if (lastShownChapterRef.current === activeIndex) return;
        lastShownChapterRef.current = activeIndex;
        // 切换与偏好变化会还原时间线，恢复后仅在下一次切换时播放。
        gsap
          .timeline({ defaults: { ease: 'power3.out' } })
          .addLabel('scene')
          .from(
            '[data-scene-part]',
            {
              opacity: 0,
              y: 14,
              duration: 0.38,
              stagger: 0.055,
            },
            'scene'
          );
      });
      return () => media.revert();
    },
    {
      scope: stageRef,
      dependencies: [activeIndex, motionAllowed, isShowcaseInView],
      revertOnUpdate: true,
    }
  );

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let next = index;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = chapters.length - 1;
    else if (event.key === (isCompact ? 'ArrowRight' : 'ArrowDown'))
      next = (index + 1) % chapters.length;
    else if (event.key === (isCompact ? 'ArrowLeft' : 'ArrowUp'))
      next = (index - 1 + chapters.length) % chapters.length;
    else return;
    event.preventDefault();
    setRotationPaused(true);
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
      data-motion={motionAllowed}
    >
      <div className="site-container">
        <div className={styles.platformStrip}>
          <span className={styles.platformLabel}>内置与可扩展平台目录</span>
          <div className={styles.platformPills}>
            <span>微信公众号</span>
            <span>小红书</span>
            <span>知乎</span>
            <span>哔哩哔哩</span>
            <span className={styles.platformCustom}>
              更多自定义平台 <Plus size={12} aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className={styles.header}>
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              创作工作台
            </p>
            <h2 id="experience-title">内容、知识与脚本，各归其位</h2>
          </div>
          <p className={styles.headerLead}>
            整理创作，找回灵感，复用发布流程。
            <br />
            点选一个模块，看看它如何融入你的日常。
          </p>
        </div>

        <div
          ref={showcaseRef}
          className={styles.showcase}
          role="group"
          aria-roledescription="轮播"
          aria-label="工作台能力预览"
          data-rotating={isRotating}
          style={
            {
              '--rotation-duration': `${AUTO_ROTATE_INTERVAL_MS}ms`,
            } as CSSProperties
          }
          onPointerEnter={(event) => {
            if (event.pointerType !== 'touch') setIsHovered(true);
          }}
          onPointerLeave={() => setIsHovered(false)}
          onFocusCapture={(event) => {
            // 点击播放控件时保留按下前的动作；键盘进入或操作内容时停在当前项。
            if (
              event.nativeEvent.target !== rotationButtonRef.current ||
              !rotationPointerRef.current
            ) {
              setRotationPaused(true);
            }
          }}
        >
          <div className={styles.navigator} data-showcase-nav="">
            <div className={styles.navigatorHeading}>
              <span>探索工作台</span>
              <button
                ref={rotationButtonRef}
                className={styles.rotationControl}
                type="button"
                disabled={!rotationAllowed}
                aria-label={
                  !rotationAllowed
                    ? '动态效果已关闭，手动切换工作台'
                    : rotationPaused
                      ? '继续工作台轮播'
                      : '暂停工作台轮播'
                }
                onPointerDown={() => {
                  rotationPointerRef.current = true;
                }}
                onPointerCancel={() => {
                  rotationPointerRef.current = false;
                }}
                onBlur={() => {
                  rotationPointerRef.current = false;
                }}
                onClick={() => {
                  rotationPointerRef.current = false;
                  if (rotationPaused) {
                    setRotationPaused(false);
                    setIsHovered(false);
                    return;
                  }
                  setRotationPaused(true);
                }}
              >
                {!rotationAllowed || rotationPaused ? (
                  <Play size={13} aria-hidden="true" />
                ) : (
                  <Pause size={13} aria-hidden="true" />
                )}
                <span>
                  {!rotationAllowed
                    ? '手动切换'
                    : rotationPaused
                      ? '继续轮播'
                      : '暂停轮播'}
                </span>
              </button>
            </div>
            <div
              className={styles.chapterList}
              role="tablist"
              aria-label="核心工作台能力"
              aria-orientation={isCompact ? 'horizontal' : 'vertical'}
            >
              {chapters.map((chapter, index) => {
                const Icon = chapter.icon;
                return (
                  <button
                    key={chapter.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`experience-tab-${chapter.id}`}
                    type="button"
                    role="tab"
                    className={styles.chapterCard}
                    data-showcase-tab=""
                    aria-label={chapter.kicker}
                    aria-selected={activeIndex === index}
                    aria-controls="experience-preview"
                    tabIndex={activeIndex === index ? 0 : -1}
                    onClick={() => {
                      setRotationPaused(true);
                      setActiveIndex(index);
                    }}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                  >
                    <span className={styles.chapterIcon}>
                      <Icon size={21} aria-hidden="true" />
                    </span>
                    <span className={styles.chapterCopy}>
                      <span className={styles.chapterKicker}>
                        {chapter.kicker}
                      </span>
                      <span className={styles.chapterSummary}>
                        {chapter.summary}
                      </span>
                      <span className={styles.chapterDescription}>
                        {chapter.description}
                      </span>
                    </span>
                    {activeIndex === index && (
                      <span
                        key={index}
                        className={styles.rotationTrack}
                        aria-hidden="true"
                      >
                        <span className={styles.rotationProgress} />
                      </span>
                    )}
                    <ArrowUpRight
                      className={styles.chapterArrow}
                      size={17}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
            <div className={styles.navigatorNote}>
              <Monitor size={15} aria-hidden="true" />
              <span>留一处空间，专注自己的创作。</span>
            </div>
          </div>

          <div ref={stageRef} className={styles.stage} data-showcase-stage="">
            <div className={styles.stageToolbar}>
              <span>
                <Layers3 size={16} aria-hidden="true" /> Tpus 工作空间
              </span>
              <span className={styles.previewLabel}>能力示意</span>
            </div>
            <div
              id="experience-preview"
              className={styles.preview}
              role="tabpanel"
              aria-live={isRotating ? 'off' : 'polite'}
              tabIndex={0}
              aria-labelledby={`experience-tab-${activeChapter.id}`}
            >
              <div className={styles.previewHeading}>
                <h3>{activeChapter.title}</h3>
                <p>{activeChapter.description}</p>
              </div>
              <div
                className={styles.scene}
                role="img"
                aria-label={activeChapter.illustration}
              >
                <div aria-hidden="true">
                  <Preview />
                </div>
              </div>
              <ul className={styles.featureList}>
                {activeChapter.points.map((point) => (
                  <li key={point}>
                    <Check size={13} aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className={styles.bottomRow}>
          <p className={styles.bottomNote}>以上为演示内容绘制的能力示意。</p>
          <a
            className="text-link"
            href={site.docsUrl}
            target="_blank"
            rel="noreferrer"
          >
            在使用手册中查看全部能力{' '}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
