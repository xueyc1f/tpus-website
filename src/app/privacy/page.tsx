import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { generateMetadata } from '@/lib/metadata';
import { site } from '@/lib/site-content';

export const metadata: Metadata = generateMetadata({
  title: '隐私与数据说明 · Tpus',
  description:
    '了解 Tpus 的本地内容存储、加密凭据、模型调用与平台发布的数据边界，以及官网交互演示的作用。',
  canonicalUrl: `${site.url}/privacy/`,
});

export default function PrivacyPage() {
  return (
    <main id="main-content" className="document-page">
      <div className="site-container document-container">
        <Link href="/" className="text-link document-back">
          <ArrowLeft size={16} aria-hidden="true" />
          返回首页
        </Link>
        <p className="eyebrow">关于你的内容与数据</p>
        <h1>知道内容在哪里，也知道它去向哪里。</h1>
        <p className="document-lead">
          本页说明官网演示与 Tpus
          产品的主要数据边界。具体配置、服务状态和操作方式，请结合当前版本的官方手册查看。
        </p>

        <div className="document-content">
          <h2>官网交互是产品流程演示</h2>
          <p>
            官网中的工作台、内容类型切换和发布流程用于介绍产品，不会连接你的平台账号或触发真实发布。演示不要求你输入平台密码、模型密钥或个人内容。
          </p>

          <h2>内容与配置主要保存在本地</h2>
          <p>
            Tpus
            的内容、配置和任务记录主要存储在运行环境的数据目录中，敏感凭据采用加密保护。知识库使用独立的数据与索引存储。HTTP
            服务端部署的数据位于相应服务端环境，而非访问网页的设备中。
          </p>

          <h2>联网操作会涉及相应服务</h2>
          <p>
            产品登录、平台发布、RSS
            获取和模型调用需要访问对应网络服务。发布时，选定内容与素材会按任务发送到相应内容平台；调用模型时，相关提示和内容会发送给你配置的模型服务。
          </p>
          <p>
            请在使用外部服务前了解其数据处理规则，并仅提交你有权处理的内容。本地存储不表示产品的所有功能都可以离线使用。
          </p>

          <h2>迁移和备份由你确认</h2>
          <p>
            更换设备时，可以按手册使用同账号的加密迁移包，预览替换范围后确认导入。恢复后的账号状态与知识索引需要重新检查；不要在多个运行实例之间同时写入同一数据目录。
          </p>

          <h2>联系与进一步说明</h2>
          <p>
            如需反馈数据相关问题，可联系
            <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
            。请描述问题与运行环境，并避免在邮件中直接发送密码、令牌或完整的私人数据文件。
          </p>
          <p>
            更多操作细节见
            <a href={site.docsUrl} target="_blank" rel="noreferrer">
              官方操作手册
            </a>
            。
          </p>
        </div>
      </div>
    </main>
  );
}
