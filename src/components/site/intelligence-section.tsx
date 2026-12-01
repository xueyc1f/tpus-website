'use client';

import { useRef } from 'react';
import { useInView } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  FileText,
  Layers3,
  Rss,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import styles from './closing-sections.module.css';
import motionStyles from './intelligence-motion.module.css';

const graphPaths = [
  'M 180 75 C 330 75 340 190 500 190',
  'M 180 190 H 500',
  'M 180 305 C 330 305 340 190 500 190',
  'M 500 190 H 830',
];

export function IntelligenceSection() {
  const graphRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(graphRef, { amount: 0.2 });
  const { motionAllowed } = useMotionPreferences();

  return (
    <section
      className={`${styles.intelligence} section-space`}
      id="intelligence"
      aria-labelledby="intelligence-title"
    >
      <div className="site-container wrap">
        <div className={styles.intelligenceHeading}>
          <div>
            <h2 id="intelligence-title">知识库与 AI 创作</h2>
          </div>
          <div className={styles.intelligenceIntro}>
            <p>
              导入文本、网页与 RSS/Atom 订阅。
              <br />
              检索相关内容，再连接你配置的 AI 模型
              <br className={styles.desktopBreak} />
              辅助下一次创作。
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
          className={`${styles.graph} ${motionStyles.graph}`}
          data-motion-active={motionAllowed && isInView}
          role="group"
          aria-label="内容、知识库与订阅汇入 Tpus，再连接用户配置的模型"
        >
          <svg
            className={styles.staticPaths}
            viewBox="0 0 1000 380"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d={graphPaths.join(' ')}
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
            {graphPaths.map((path, index) => (
              <path
                key={path}
                className={motionStyles.flowPulse}
                data-flow-index={index}
                d={path}
                pathLength="100"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          <ul className={styles.sources} aria-label="你的创作素材来源">
            <li className={`${styles.sourceNode} ${motionStyles.source}`}>
              <span className={`${styles.sourceIcon} ${styles.contentIcon}`}>
                <FileText size={19} strokeWidth={1.4} aria-hidden="true" />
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
            <li className={`${styles.sourceNode} ${motionStyles.source}`}>
              <span className={`${styles.sourceIcon} ${styles.knowledgeIcon}`}>
                <BookOpen size={19} strokeWidth={1.4} aria-hidden="true" />
              </span>
              <div>
                <h3>知识库</h3>
                <p>导入、分块与语义检索</p>
              </div>
              <ArrowRight
                size={13}
                className={styles.sourceArrow}
                aria-hidden="true"
              />
            </li>
            <li className={`${styles.sourceNode} ${motionStyles.source}`}>
              <span className={`${styles.sourceIcon} ${styles.rssIcon}`}>
                <Rss size={19} strokeWidth={1.4} aria-hidden="true" />
              </span>
              <div>
                <h3>RSS 订阅</h3>
                <p>持续收进值得关注的内容</p>
              </div>
              <ArrowRight
                size={13}
                className={styles.sourceArrow}
                aria-hidden="true"
              />
            </li>
          </ul>

          <div className={`${styles.hubGroup} ${motionStyles.hubGroup}`}>
            <div className={`${styles.hub} ${motionStyles.hub}`}>
              <Layers3 size={30} strokeWidth={1.3} aria-hidden="true" />
              <span translate="no">Tpus</span>
            </div>
            <p>你的创作上下文</p>
          </div>

          <div className={`${styles.model} ${motionStyles.model}`}>
            <div className={styles.modelHeading}>
              <span>
                <Sparkles size={19} strokeWidth={1.4} aria-hidden="true" />
              </span>
              <div>
                <h3>你配置的模型</h3>
                <p>由你选择，按需连接</p>
              </div>
            </div>
            <ul
              className={`${styles.outputs} ${motionStyles.outputs}`}
              aria-label="可按需使用的 AI 创作能力"
            >
              <li>
                <span>把想法搭成提纲</span>
                <span aria-hidden="true">↗</span>
              </li>
              <li>
                <span>为文字找到新表达</span>
                <span aria-hidden="true">↗</span>
              </li>
              <li>
                <span>为内容准备配图</span>
                <span aria-hidden="true">↗</span>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.intelligenceNotes}>
          <p>
            <span className={styles.noteMarker} />
            知识库原文与检索索引分别保存。
          </p>
          <p>
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              模型调用会向你选择的服务发送相关内容。部分 AI
              创作能力需要会员权限。
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
