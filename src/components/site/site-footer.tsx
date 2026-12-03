import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { site } from '@/lib/site-content';
import { FooterContact } from './footer-contact';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-top">
          <div className="footer-brand-block">
            <div className="footer-wordmark" aria-hidden="true">
              Tpus<span>.</span>
            </div>
            <p className="footer-tagline">
              本地内容库、向量知识库与可验证的多平台发布工作台。
            </p>
          </div>
          <nav aria-label="页脚导航" className="footer-nav">
            <a href={site.docsUrl} target="_blank" rel="noreferrer">
              使用手册 <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <a href={site.gettingStartedUrl} target="_blank" rel="noreferrer">
              阅读安装指南 <ArrowUpRight size={14} aria-hidden="true" />
            </a>
            <FooterContact />
            <Link href="/privacy/">隐私说明</Link>
            <Link href="/terms/">使用说明</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Tpus.</p>
          <div className="filing-links">
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noreferrer"
            >
              蜀ICP备2025159691号
            </a>
            <Image
              className="filing-icon"
              src="/police.png"
              alt="公安备案"
              width={16}
              height={16}
            />
            <a
              href="https://beian.mps.gov.cn/#/query/webSearch?code=51010702043662"
              target="_blank"
              rel="noreferrer"
            >
              川公网安备51010702043662号
            </a>
          </div>
          <a href="#main-content" className="back-top">
            返回首页 <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
