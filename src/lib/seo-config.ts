import { site } from './site-content';

const keywords = [
  'Tpus',
  '多平台发布',
  '内容管理',
  '内容创作',
  '浏览器工作流',
  'Markdown 编辑器',
  '知识库',
  'AI 创作',
] as const;

export const seoConfig = {
  baseUrl: site.url,
  siteName: site.name,
  defaultTitle: 'Tpus · 内容创作与多平台发布工作台',
  defaultDescription: site.description,
  defaultKeywords: keywords,
  author: site.name,
  creator: site.name,
  publisher: site.name,
  social: {
    github: site.docsUrl,
    email: site.contactEmail,
  },
  ogImage: '/og-image.png',
  ogImageWidth: 1200,
  ogImageHeight: 630,
  organization: {
    name: site.name,
    url: site.url,
    logo: `${site.url}/tpus.svg`,
    description: site.description,
    contactPoint: {
      contactType: 'customer support',
      email: site.contactEmail,
    },
    sameAs: [site.docsUrl],
  },
  application: {
    name: site.name,
    category: 'BusinessApplication',
    operatingSystem: 'macOS, Windows, Linux',
  },
  pages: {
    home: {
      title: 'Tpus · 把创作的时间，还给创作',
      description: site.description,
      keywords,
    },
  },
} as const;
