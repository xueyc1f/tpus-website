export const site = {
  name: 'Tpus',
  url: 'https://www.turbopush.top',
  description:
    'Tpus 是面向内容创作者和运营人员的内容与多平台发布工作台，支持文章、图文和视频管理、知识素材整理、AI 辅助创作，以及可复用的浏览器发布流程。',
  docsUrl: 'https://docs.turbopush.top',
  repositoryUrl: 'https://github.com/xueyc1f/tpus-project',
  gettingStartedUrl: 'https://docs.turbopush.top/guide/getting-started',
  publishingGuideUrl: 'https://docs.turbopush.top/guide/publishing',
  contactEmail: 'kube.call@gmail.com',
} as const;

export const navigation = [
  { label: '内容工作台', href: '/#experience' },
  { label: '发布流程', href: '/#workflow' },
  { label: '知识库与 AI', href: '/#intelligence' },
  { label: '常见问题', href: '/#faq' },
  { label: '使用指南', href: site.docsUrl },
] as const;

export const workflowSteps = [
  {
    id: 'record',
    title: '录制一次发布流程',
    description:
      '在受管理的浏览器中操作平台，录下填写、上传与提交步骤，再配置变量和提交条件。',
  },
  {
    id: 'replay',
    title: '选择内容、账号和脚本',
    description:
      '选择内容、目标账号、适用脚本与变量预设。不同账号可受限并发，同一账号按顺序执行。',
  },
  {
    id: 'verify',
    title: '核对作品链接与回执',
    description:
      '用匹配的作品链接或平台回执确认结果。证据不足时保留待核实状态，供你继续检查。',
  },
] as const;

export const faqs = [
  {
    question: 'Tpus 适合什么样的创作者？',
    answer:
      '适合需要维护多个内容账号、整理文章和素材，或希望复用发布流程的内容创作者与运营人员。',
  },
  {
    question: '平台目录都能直接自动发布吗？',
    answer:
      '平台目录用于管理发布目标，不代表每个平台都有已验证脚本。实际发布需要有效账号，以及适用于当前页面的脚本；页面变化后，应先测试流程。',
  },
  {
    question: 'Tpus 如何确认发布成功？',
    answer:
      '任务会核对匹配的作品链接、平台回执等业务证据。无法确认时，结果会保留为待核实，供你进一步检查。',
  },
  {
    question: '内容和模型数据如何处理？',
    answer:
      '内容与配置主要保存在本地，敏感凭据会加密保护。模型调用会把相关内容发送给你配置的模型服务；产品登录和平台发布也需要网络服务。',
  },
] as const;
