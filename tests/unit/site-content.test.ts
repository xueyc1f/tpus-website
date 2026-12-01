import { describe, expect, it } from 'vitest';
import { faqs, navigation, site, workflowSteps } from '@/lib/site-content';

describe('产品事实与官网链接', () => {
  it('使用当前产品名称及可追溯的内容说明', () => {
    expect(site.name).toBe('Tpus');
    expect(site.description.length).toBeGreaterThan(30);
    expect(site.description).not.toMatch(/Tauri|Rust|永久免费|互动指标统计/);
  });

  it('核心入口使用正式 HTTPS 地址，而非占位域名或旧安装包', () => {
    const urls = [
      site.url,
      site.docsUrl,
      site.repositoryUrl,
      site.gettingStartedUrl,
      site.publishingGuideUrl,
    ];

    for (const address of urls) {
      const url = new URL(address);
      expect(url.protocol).toBe('https:');
      expect(url.hostname).not.toMatch(/example\.|localhost/);
      expect(address).not.toMatch(/Turbo\.Push_|\/releases\/latest\/download/);
    }

    expect(site.repositoryUrl).toBe('https://github.com/xueyc1f/tpus-project');
    expect(site.docsUrl).toBe('https://docs.turbopush.top');
    expect(navigation.find((item) => item.label === '使用指南')?.href).toBe(
      site.docsUrl
    );
    expect(site.gettingStartedUrl).toBe(
      'https://docs.turbopush.top/guide/getting-started'
    );
    expect(site.publishingGuideUrl).toBe(
      'https://docs.turbopush.top/guide/publishing'
    );
    expect(site.contactEmail).toMatch(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  });

  it('三阶段工作流有稳定、唯一的锚点和完整说明', () => {
    expect(workflowSteps).toHaveLength(3);
    expect(new Set(workflowSteps.map((step) => step.id)).size).toBe(3);

    for (const step of workflowSteps) {
      expect(step.id).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(step.title.trim()).not.toBe('');
      expect(step.description.trim()).not.toBe('');
    }
  });

  it('FAQ 内容唯一且不使用虚构的用户评价', () => {
    expect(faqs.length).toBeGreaterThanOrEqual(4);
    expect(new Set(faqs.map((faq) => faq.question)).size).toBe(faqs.length);

    for (const faq of faqs) {
      expect(faq.question.trim()).not.toBe('');
      expect(faq.answer.trim()).not.toBe('');
      expect(faq.answer).not.toMatch(/1250\s*条评价|4\.8\s*分|永久免费/);
    }
  });
});
