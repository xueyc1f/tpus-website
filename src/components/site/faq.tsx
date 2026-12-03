'use client';

import { useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  BookOpen,
  CloudCog,
  FileText,
  HardDrive,
} from 'lucide-react';
import { faqs, site } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import styles from './faq.module.css';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

const dataPath = [
  { label: '本地内容与配置', icon: HardDrive },
  { label: 'Tpus 工作区', icon: FileText },
  { label: '按需连接服务', icon: CloudCog },
] as const;

export function FAQ() {
  const rootRef = useRef<HTMLElement>(null);
  const { motionAllowed } = useMotionPreferences();

  useGSAP(
    () => {
      if (!motionAllowed) return;
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-faq-item]', {
          opacity: 0,
          y: 18,
          duration: 0.62,
          stagger: 0.07,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: rootRef.current,
            start: 'top 78%',
            once: true,
          },
        });
      });
      return () => media.revert();
    },
    { scope: rootRef, dependencies: [motionAllowed], revertOnUpdate: true }
  );

  return (
    <section
      ref={rootRef}
      className={styles.section}
      data-motion={motionAllowed ? 'on' : 'off'}
      id="faq"
      aria-labelledby="faq-title"
    >
      <div className={`site-container ${styles.layout}`}>
        <div className={styles.intro}>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            透明边界
          </p>
          <h2 id="faq-title">常见问题</h2>
          <p className={styles.introLead}>
            在下载前，先了解平台脚本机制、发布结果确认规则与数据保存边界。
          </p>
          <div
            className={styles.dataPathCard}
            role="img"
            aria-label="内容和配置主要保存在本地，产品登录、平台发布和模型调用按需连接对应服务"
          >
            <div className={styles.dataNodes}>
              {dataPath.map(({ label, icon: Icon }, index) => (
                <div key={label} style={{ display: 'contents' }}>
                  <div className={styles.dataNode}>
                    <span className={styles.dataIcon}>
                      <Icon size={17} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <strong>{label}</strong>
                  </div>
                  {index < dataPath.length - 1 ? (
                    <ArrowRight
                      className={styles.dataArrow}
                      size={15}
                      aria-hidden="true"
                    />
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          <a
            className="text-link"
            href={site.docsUrl}
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen size={15} aria-hidden="true" />
            阅读完整手册 <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className={styles.list} aria-label="Tpus 常见问题">
          {faqs.map((faq) => (
            <article
              key={faq.question}
              className={`faq-item ${styles.item}`}
              data-faq-item=""
            >
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
