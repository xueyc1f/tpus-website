import {
  ArrowRight,
  BookOpen,
  CloudCog,
  FileText,
  HardDrive,
} from 'lucide-react';
import { faqs, site } from '@/lib/site-content';

const dataPath = [
  { label: '本地内容与配置', icon: HardDrive },
  { label: 'Tpus 工作区', icon: FileText },
  { label: '按需连接服务', icon: CloudCog },
] as const;

export function FAQ() {
  return (
    <section
      className="faq-section section-space"
      id="faq"
      aria-labelledby="faq-title"
    >
      <div className="site-container wrap faq-layout">
        <div className="faq-intro">
          <h2 id="faq-title">常见问题</h2>
          <p>先了解平台脚本、发布确认与数据处理方式。</p>
          <div
            className="faq-data-path"
            role="img"
            aria-label="内容和配置主要保存在本地，产品登录、平台发布和模型调用按需连接对应服务"
          >
            <div className="faq-data-nodes">
              {dataPath.map(({ label, icon: Icon }, index) => (
                <div className="faq-data-node" key={label}>
                  <span className="faq-data-icon">
                    <Icon size={19} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <strong>{label}</strong>
                  {index < dataPath.length - 1 ? (
                    <ArrowRight
                      className="faq-data-arrow"
                      size={16}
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
            <BookOpen size={16} aria-hidden="true" />
            阅读完整手册 <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="faq-list" aria-label="Tpus 常见问题">
          {faqs.map((faq) => (
            <article key={faq.question} className="faq-item">
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
