import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { generateMetadata } from '@/lib/metadata';
import { site } from '@/lib/site-content';

export const metadata: Metadata = generateMetadata({
  title: '开始使用 Tpus · 从第一篇内容到第一次发布',
  description:
    '了解 Tpus 的安装入口、内容准备、账号与脚本配置，以及如何检查发布结果。从官方操作手册开始建立自己的内容工作流。',
  canonicalUrl: `${site.url}/guide/`,
});

export default function GuidePage() {
  return (
    <main id="main-content" className="document-page">
      <div className="site-container document-container">
        <Link href="/" className="text-link document-back">
          <ArrowLeft size={16} aria-hidden="true" />
          返回首页
        </Link>
        <p className="eyebrow">从你的第一篇内容开始</p>
        <h1>把工作台，变成你的工作流。</h1>
        <p className="document-lead">
          先整理内容，再连接账号与发布脚本。你可以按自己的节奏，逐步建立可复用的创作与发布流程。
        </p>

        <div className="document-content">
          <article className="guide-step">
            <p className="eyebrow">第一步 · 准备工作台</p>
            <h2>获取适合你环境的 Tpus</h2>
            <p>
              Tpus 提供 macOS、Windows、Linux 桌面运行方式，也支持 HTTP
              服务端部署。请先阅读官方手册，确认当前分发方式、系统要求和浏览器配置，再按对应平台的步骤安装。
            </p>
            <p>
              <a href={site.gettingStartedUrl} target="_blank" rel="noreferrer">
                阅读初次使用手册
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </p>
          </article>

          <article className="guide-step">
            <p className="eyebrow">第二步 · 准备一篇内容</p>
            <h2>让内容和素材先有一个家</h2>
            <p>
              登录 Tpus 产品账号，在内容库中创建文章、图文或视频。文章可以使用
              Markdown
              编辑、排版与预览；你也可以逐步导入知识素材，为后续创作积累参考。
            </p>
            <p>
              如果需要 AI
              提纲、改写或配图，先配置相应的模型服务并测试连接。部分创作能力需要会员权限，以应用内当前说明为准。
            </p>
          </article>

          <article className="guide-step">
            <p className="eyebrow">第三步 · 建立发布流程</p>
            <h2>先测试一次，再放心复用</h2>
            <p>
              添加发布平台与账号，通过受管理浏览器完成登录。录制或导入适用于当前页面的脚本，检查内容变量、预设和提交条件，并先进行测试。
            </p>
            <p>
              平台目录中的条目不等于已验证的自动发布脚本。平台页面变化后，原有脚本也可能需要重新检查和调整。
            </p>
            <p>
              <a
                href={site.publishingGuideUrl}
                target="_blank"
                rel="noreferrer"
              >
                查看第一次发布指南
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </p>
          </article>

          <aside className="document-note">
            <h2>看见完成，也看清待核实</h2>
            <p>
              操作步骤结束不等于发布成功。任务取得匹配的作品链接、平台回执等业务证据后才会报告成功；无法确认时会保留待核实状态。请到任务记录中检查结果，再决定后续操作。
            </p>
          </aside>

          <h2>继续了解你的工作台</h2>
          <p>
            <a href={site.docsUrl} target="_blank" rel="noreferrer">
              浏览完整操作手册
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            ，了解内容管理、模型配置与发布流程的详细操作。
          </p>
        </div>
      </div>
    </main>
  );
}
