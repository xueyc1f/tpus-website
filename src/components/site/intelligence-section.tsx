'use client';

import { useRef, type PointerEvent } from 'react';
import { useInView } from 'motion/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  HardDrive,
  Layers3,
  PlugZap,
  Rss,
  Server,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import styles from './intelligence-section.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

const graphPaths = [
  'M 250 92 C 380 92 390 190 495 190',
  'M 250 190 H 495',
  'M 250 288 C 380 288 390 190 495 190',
  'M 525 190 H 735',
];

export function IntelligenceSection() {
  const rootRef = useRef<HTMLElement>(null);
  const graphRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(graphRef, { amount: 0.2 });
  const { motionAllowed } = useMotionPreferences();

  useGSAP(
    () => {
      if (!motionAllowed) return;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-intel-reveal]', {
          opacity: 0,
          y: 22,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 76%',
            once: true,
          },
        });
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  function handleCardSpotlight(event: PointerEvent<HTMLElement>) {
    if (!motionAllowed || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      '--mx',
      `${Math.round(event.clientX - rect.left)}px`
    );
    event.currentTarget.style.setProperty(
      '--my',
      `${Math.round(event.clientY - rect.top)}px`
    );
  }

  return (
    <section
      ref={rootRef}
      id="intelligence"
      className={styles.section}
      aria-labelledby="intelligence-title"
    >
      <div className="site-container">
        <div className={styles.header} data-intel-reveal="">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              知识、AI 与本地架构
            </p>
            <h2 id="intelligence-title">把积累变成上下文，而不是孤岛</h2>
          </div>
          <div className={styles.headerIntro}>
            <p>
              导入文章、网页与 RSS/Atom
              订阅，在本地建立向量检索索引；按需接入你自己的 OpenAI
              兼容模型辅助创作，数据和运行边界始终由你掌握。
            </p>
            <a
              className="text-link"
              href={site.docsUrl}
              target="_blank"
              rel="noreferrer"
            >
              阅读知识库与 AI 指南 <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>

        <div
          ref={graphRef}
          className={styles.graphCard}
          data-motion-active={motionAllowed && isInView}
          data-intel-reveal=""
          role="group"
          aria-label="内容、知识库与订阅汇入 Tpus，再连接用户配置的模型"
        >
          <svg
            className={styles.graphSvg}
            viewBox="0 0 1000 380"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d={graphPaths.join(' ')}
              stroke="currentColor"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            {graphPaths.map((path, index) => (
              <path
                key={path}
                className={styles.flowPulse}
                data-flow-index={index}
                d={path}
                pathLength="100"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          <ul className={styles.sources} aria-label="你的创作素材来源">
            <li className={styles.sourceNode}>
              <span className={`${styles.sourceIcon} ${styles.iconBlue}`}>
                <FileText size={18} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <h3>你的内容</h3>
                <p>写过的文章与创作笔记</p>
              </div>
              <ArrowRight
                size={13}
                className={styles.sourceArrow}
                aria-hidden="true"
              />
            </li>
            <li className={styles.sourceNode}>
              <span className={`${styles.sourceIcon} ${styles.iconCyan}`}>
                <BookOpen size={18} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <h3>本地知识库</h3>
                <p>导入、分块与语义检索</p>
              </div>
              <ArrowRight
                size={13}
                className={styles.sourceArrow}
                aria-hidden="true"
              />
            </li>
            <li className={styles.sourceNode}>
              <span className={`${styles.sourceIcon} ${styles.iconIndigo}`}>
                <Rss size={18} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <div>
                <h3>RSS / Atom 订阅</h3>
                <p>持续收进值得关注的资料</p>
              </div>
              <ArrowRight
                size={13}
                className={styles.sourceArrow}
                aria-hidden="true"
              />
            </li>
          </ul>

          <div className={styles.hubGroup}>
            <div className={styles.hubRing}>
              <Layers3 size={28} strokeWidth={1.5} aria-hidden="true" />
              <span translate="no">Tpus</span>
            </div>
            <p>你的创作上下文</p>
          </div>

          <div className={styles.modelCard}>
            <div className={styles.modelHeading}>
              <span className={styles.modelIcon} aria-hidden="true">
                <Sparkles size={18} strokeWidth={1.6} />
              </span>
              <div>
                <h3>你配置的模型</h3>
                <p>由你选择，按需连接</p>
              </div>
            </div>
            <ul
              className={styles.outputs}
              aria-label="可按需使用的 AI 创作能力"
            >
              <li>
                <span>把零散资料搭成写作提纲</span>
                <span aria-hidden="true">↗</span>
              </li>
              <li>
                <span>为正文段落润色与换视角表达</span>
                <span aria-hidden="true">↗</span>
              </li>
              <li>
                <span>结合内容语境准备配图素材</span>
                <span aria-hidden="true">↗</span>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.notesRow} data-intel-reveal="">
          <p className={styles.noteItem}>
            <span className={styles.noteDot} aria-hidden="true" />
            知识库原文与向量索引独立保存，更换嵌入模型时显式重建。
          </p>
          <p className={styles.noteItem}>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              模型调用仅在触发时向你配置的服务发送相关上下文，部分 AI 能力需要
              VIP 权限。
            </span>
          </p>
        </div>

        <div className={styles.archGrid}>
          <article
            className={`${styles.archCard} ${styles.archCardPrimary}`}
            data-intel-reveal=""
            onPointerMove={handleCardSpotlight}
          >
            <span className={styles.archIcon} aria-hidden="true">
              <Server size={18} />
            </span>
            <h3>桌面端与 HTTP 服务端共用内核</h3>
            <p>
              日常创作可直接在 macOS、Windows、Linux
              桌面端运行；需要自动化调度或团队部署时，也可切换到无界面 HTTP
              服务端，共享同一套业务规则与状态模型。
            </p>
            <span className={styles.archTag}>Desktop App + /api/v1 HTTP</span>
          </article>

          <article
            className={styles.archCard}
            data-intel-reveal=""
            onPointerMove={handleCardSpotlight}
          >
            <span className={styles.archIcon} aria-hidden="true">
              <PlugZap size={18} />
            </span>
            <h3>产品 MCP 分级授权</h3>
            <p>
              内置产品 MCP
              服务，按只读查询（read）、准备草稿（prepare）与触发发布（publish）分级授权，安全连接外部
              AI 工作流。
            </p>
            <span className={styles.archTag}>read / prepare / publish</span>
          </article>

          <article
            className={styles.archCard}
            data-intel-reveal=""
            onPointerMove={handleCardSpotlight}
          >
            <span className={styles.archIcon} aria-hidden="true">
              <HardDrive size={18} />
            </span>
            <h3>本地存储与同账号加密迁移</h3>
            <p>
              内容、脚本与凭据优先保存在本地数据库并加密保护；换机时导出同账号加密迁移包，完整恢复数据与知识库快照。
            </p>
            <span className={styles.archTag}>SQLite + Encrypted Transfer</span>
          </article>
        </div>
      </div>
    </section>
  );
}
