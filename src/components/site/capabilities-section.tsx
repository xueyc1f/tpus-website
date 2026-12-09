'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, BookOpen, FileText, Plus, Workflow } from 'lucide-react';
import { site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import styles from './capabilities-section.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

const chapters = [
  {
    id: 'content-library',
    kicker: '内容编辑',
    title: '文章、图文与视频统一整理',
    description:
      '在同一座内容库中管理长文、图文与视频，内置 Markdown 编辑器与排版主题，本地图片随正文一并沉淀。',
    points: ['Markdown 排版', '图文与视频', '本地媒体托管'],
    path: 'Tpus / 内容管理',
    image: '/product/content-library.jpg',
    width: 840,
    height: 509,
    alt: 'Tpus 内容管理页面，展示文章列表和文章、图文、视频筛选',
    icon: FileText,
  },
  {
    id: 'knowledge-library',
    kicker: '知识素材',
    title: '导入资料并做本地语义检索',
    description:
      '支持导入文本、Markdown、网页链接与 RSS/Atom 订阅，本地分块建索引，随时按语义召回过往参考素材。',
    points: ['RSS / Atom 订阅', '本地向量索引', '语义召回'],
    path: 'Tpus / 知识库',
    image: '/product/knowledge-library.jpg',
    width: 840,
    height: 538,
    alt: 'Tpus 知识库页面，展示资料条目与检索状态',
    icon: BookOpen,
  },
  {
    id: 'publishing-scripts',
    kicker: '发布脚本',
    title: '录制操作，先检查测试再复用',
    description:
      '在受管理的浏览器中录制目标平台的发布动作并绑定变量，检查步骤链与测试结果后再投入日常发布。',
    points: ['可视化工作台', '变量预设绑定', '脚本检查与测试'],
    path: 'Tpus / 发布脚本',
    image: '/product/publishing-scripts.jpg',
    width: 840,
    height: 519,
    alt: 'Tpus 发布脚本列表，展示脚本的检查与测试状态',
    icon: Workflow,
  },
] as const;

export function CapabilitiesSection() {
  const rootRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { motionAllowed } = useMotionPreferences();
  const activeChapter = chapters[activeIndex];

  useGSAP(
    () => {
      if (!motionAllowed) return;
      const media = gsap.matchMedia();

      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-cap-reveal]', {
          opacity: 0,
          y: 26,
          duration: 0.78,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 78%',
            once: true,
          },
        });

        gsap.from('[data-cap-pill]', {
          opacity: 0,
          y: 12,
          scale: 0.94,
          duration: 0.52,
          stagger: 0.055,
          ease: 'back.out(1.6)',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      });

      media.add(
        '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          const items = gsap.utils.toArray<HTMLElement>('[data-cap-chapter]');
          items.forEach((item, index) => {
            ScrollTrigger.create({
              trigger: item,
              start: 'top 56%',
              end: 'bottom 44%',
              onEnter: () => setActiveIndex(index),
              onEnterBack: () => setActiveIndex(index),
            });
          });

          gsap.fromTo(
            '[data-cap-frame]',
            { scale: 0.96, y: 24 },
            {
              scale: 1,
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: rootRef.current,
                start: 'top 75%',
                end: 'top 25%',
                scrub: 0.35,
              },
            }
          );
        }
      );

      return () => media.revert();
    },
    { scope: rootRef, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  return (
    <section
      ref={rootRef}
      id="experience"
      className={styles.section}
      aria-labelledby="experience-title"
    >
      <div className="site-container">
        <div className={styles.platformStrip} data-cap-reveal="">
          <span className={styles.platformLabel}>内置与可扩展平台目录</span>
          <div className={styles.platformPills}>
            <span data-cap-pill="">微信公众号</span>
            <span data-cap-pill="">小红书</span>
            <span data-cap-pill="">知乎</span>
            <span data-cap-pill="">哔哩哔哩</span>
            <span className={styles.platformCustom} data-cap-pill="">
              更多自定义平台 <Plus size={12} aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className={styles.header} data-cap-reveal="">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              工作台实景
            </p>
            <h2 id="experience-title">内容、知识与脚本，各归其位</h2>
          </div>
          <p className={styles.headerLead}>
            从文章排版、知识素材沉淀到平台脚本测试，核心工作流都在本地桌面与服务端之间保持一致。滚动或点选左侧模块，预览真实工作台界面。
          </p>
        </div>

        <div className={styles.showcase}>
          <div
            className={styles.chapterList}
            role="list"
            aria-label="核心工作台能力"
          >
            {chapters.map((chapter, index) => {
              const Icon = chapter.icon;
              const isActive = activeIndex === index;
              return (
                <article key={chapter.id} role="listitem" data-cap-chapter="">
                  <button
                    type="button"
                    className={`${styles.chapterCard} ${
                      isActive ? styles.chapterCardActive : ''
                    }`}
                    aria-pressed={isActive}
                    onClick={() => setActiveIndex(index)}
                  >
                    <span
                      className={styles.chapterAccentBar}
                      aria-hidden="true"
                    />
                    <div className={styles.chapterTop}>
                      <span className={styles.chapterKicker}>
                        <Icon size={14} aria-hidden="true" />
                        {chapter.kicker}
                      </span>
                      <span className={`${styles.chapterIndex} tabular-nums`}>
                        0{index + 1}
                      </span>
                    </div>
                    <h3>{chapter.title}</h3>
                    <p>{chapter.description}</p>
                    <ul className={styles.chapterPoints}>
                      {chapter.points.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <div className={styles.mobileShot}>
                      <Image
                        src={chapter.image}
                        alt={chapter.alt}
                        width={chapter.width}
                        height={chapter.height}
                        sizes="100vw"
                        loading="lazy"
                      />
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          <div className={styles.stickyStage}>
            <div className={styles.frame} data-cap-frame="">
              <div className={styles.frameChrome}>
                <div className={styles.frameDots} aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <span className={styles.framePath}>{activeChapter.path}</span>
                <span aria-hidden="true">桌面实景</span>
              </div>
              <div className={styles.frameViewport}>
                <AnimatePresence initial={false} mode="wait">
                  <m.div
                    key={activeChapter.id}
                    className={styles.frameImageWrap}
                    initial={
                      motionAllowed
                        ? {
                            opacity: 0,
                            scale: 1.03,
                            clipPath: 'inset(6% 0% 0% 0% round 12px)',
                          }
                        : false
                    }
                    animate={{
                      opacity: 1,
                      scale: 1,
                      clipPath: 'inset(0% 0% 0% 0% round 12px)',
                    }}
                    exit={
                      motionAllowed
                        ? {
                            opacity: 0,
                            scale: 0.985,
                            clipPath: 'inset(0% 0% 6% 0% round 12px)',
                          }
                        : undefined
                    }
                    transition={{
                      duration: motionAllowed ? 0.36 : 0,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  >
                    <Image
                      src={activeChapter.image}
                      alt={activeChapter.alt}
                      width={activeChapter.width}
                      height={activeChapter.height}
                      sizes="(max-width: 1023px) 100vw, 56vw"
                      className={styles.frameImage}
                      loading="lazy"
                    />
                  </m.div>
                </AnimatePresence>
              </div>
              <div className={styles.frameFooter}>
                <p className={styles.frameCaption}>
                  <strong>{activeChapter.kicker}</strong>
                  {activeChapter.title}
                </p>
                <span className={`${styles.frameCounter} tabular-nums`}>
                  0{activeIndex + 1} / 0{chapters.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.bottomRow} data-cap-reveal="">
          <p className={styles.bottomNote}>
            截图取自 Tpus 当前真实桌面工作台界面。
          </p>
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
