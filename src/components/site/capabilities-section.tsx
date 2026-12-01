import { ArrowUpRight, Plus } from 'lucide-react';
import Image from 'next/image';
import { site } from '@/lib/site-content';
import styles from './capabilities.module.css';

export function CapabilitiesSection() {
  return (
    <section
      id="experience"
      className={`section-space ${styles.capabilities}`}
      aria-labelledby="experience-title"
    >
      <div className="site-container wrap">
        <div className={styles.platformIntro}>
          <span>平台目录</span>
          <div className={styles.platformNames}>
            <span>微信公众号</span>
            <span>小红书</span>
            <span>知乎</span>
            <span>哔哩哔哩</span>
            <span>
              更多自定义平台 <Plus size={12} aria-hidden="true" />
            </span>
          </div>
        </div>
        <div className={styles.featureHeading}>
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" />
              内容管理
            </p>
            <h2 id="experience-title">内容、素材与账号</h2>
          </div>
          <p>
            管理文章、图文和视频，整理知识素材并连接平台账号。
            <br />
            内容准备好后，再选择账号和适用的发布脚本。
          </p>
        </div>
        <div className={styles.contentRoute} aria-hidden="true">
          <span />
          <i />
          <b />
          <em />
        </div>
        <div className={styles.capabilityGrid}>
          <article className={styles.editorFeature}>
            <div className={styles.productImage}>
              <Image
                src="/product/content-library.jpg"
                alt="Tpus 内容管理页面，展示文章列表和文章、图文、视频筛选"
                width={840}
                height={509}
                sizes="(max-width: 699px) 100vw, (max-width: 1023px) 50vw, 33vw"
                loading="lazy"
              />
            </div>
            <div className={styles.featureCaption}>
              <span>内容编辑</span>
              <h3>文章、图文与视频</h3>
              <p>统一管理文章、图文与视频，并使用 Markdown 编辑和排版主题。</p>
            </div>
          </article>
          <article className={styles.libraryFeature}>
            <div className={styles.productImage}>
              <Image
                src="/product/knowledge-library.jpg"
                alt="Tpus 知识库页面，展示资料条目与检索状态"
                width={840}
                height={538}
                sizes="(max-width: 699px) 100vw, (max-width: 1023px) 50vw, 33vw"
                loading="lazy"
              />
            </div>
            <div className={styles.featureCaption}>
              <span>知识素材</span>
              <h3>导入并检索资料</h3>
              <p>导入文本、网页和 RSS/Atom 订阅，再用语义检索找回相关内容。</p>
            </div>
          </article>
          <article className={styles.mediaFeature}>
            <div className={styles.productImage}>
              <Image
                src="/product/publishing-scripts.jpg"
                alt="Tpus 发布脚本列表，展示脚本的检查与测试状态"
                width={840}
                height={519}
                sizes="(max-width: 699px) 100vw, (max-width: 1023px) 50vw, 33vw"
                loading="lazy"
              />
            </div>
            <div className={styles.featureCaption}>
              <span>发布脚本</span>
              <h3>录制后先检查与测试</h3>
              <p>把浏览器操作保存为脚本，配置变量，再检查并测试当前版本。</p>
            </div>
          </article>
        </div>
        <a
          className={`text-link ${styles.featureMore}`}
          href={site.docsUrl}
          target="_blank"
          rel="noreferrer"
        >
          在使用手册中查看全部能力 <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
