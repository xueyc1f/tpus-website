import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { generateMetadata } from '@/lib/metadata';
import { site } from '@/lib/site-content';

export const metadata: Metadata = generateMetadata({
  title: '使用说明与适用边界 · Tpus',
  description:
    '了解 Tpus 官网演示、软件获取、平台工作流、AI 服务及发布结果的适用边界，按官方手册使用内容创作与发布工作台。',
  canonicalUrl: `${site.url}/terms/`,
});

export default function TermsPage() {
  return (
    <main id="main-content" className="document-page">
      <div className="site-container document-container">
        <Link href="/" className="text-link document-back">
          <ArrowLeft size={16} aria-hidden="true" />
          返回首页
        </Link>
        <p className="eyebrow">在开始使用之前</p>
        <h1>让工具辅助创作，让每次操作有据可循。</h1>
        <p className="document-lead">
          Tpus
          帮助你管理内容与复用发布流程。以下说明覆盖官网展示与主要使用边界；软件许可及具体服务约定，以所获取版本的随附文件和应用内说明为准。
        </p>

        <div className="document-content">
          <h2>从已确认的官方渠道开始</h2>
          <p>
            请通过
            <a href={site.docsUrl} target="_blank" rel="noreferrer">
              官方操作手册
            </a>
            核对当前可用的安装与部署方式。官网不将源码构建基准当作最新已发布版本，也不提供未经核实的二进制下载链接。
          </p>

          <h2>使用你有权管理的内容和账号</h2>
          <p>
            创建内容、接入平台账号和发起发布前，请确认你拥有相应权限，并遵守目标平台对内容、账号和自动化操作的规则。发布任务会向所选平台执行真实操作，提交前应检查内容、目标账号与脚本配置。
          </p>

          <h2>脚本适用性需要实际检查</h2>
          <p>
            平台目录不是自动发布可用性的保证。工作流依赖当前页面、账号状态、脚本和变量；平台改版或登录状态变化后，原有流程可能需要调整。请先测试，再用于后续内容。
          </p>

          <h2>用业务证据确认发布结果</h2>
          <p>
            任务接纳、操作步骤结束和发布成功是不同阶段。只有匹配的作品链接、平台回执等业务证据可以确认成功；待核实结果应进一步检查，避免在状态不明确时重复提交相同内容。
          </p>

          <h2>外部服务与功能范围</h2>
          <p>
            AI、平台发布与部分网络能力依赖你配置或使用的相应服务。产品账号、会员权限、模型费用与可用功能，以应用内当前说明及对应服务的约定为准。官网交互演示不代表实际账号、任务或已发生的发布结果。
          </p>

          <h2>帮助与反馈</h2>
          <p>
            操作问题请先查看
            <Link href="/guide/">开始使用指南</Link>
            ；需要进一步帮助时，可发送邮件至
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>。
          </p>
        </div>
      </div>
    </main>
  );
}
