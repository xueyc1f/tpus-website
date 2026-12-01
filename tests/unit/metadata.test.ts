import { describe, expect, it } from 'vitest';
import { generateMetadata, generateStructuredData } from '@/lib/metadata';

describe('SEO 元数据', () => {
  it('输出页面标题、描述与正确 canonical', () => {
    const result = generateMetadata({
      title: 'Tpus 使用指南',
      description: '从整理内容到确认发布结果，开始使用 Tpus。',
      canonicalUrl: 'https://www.turbopush.top/guide/',
    });

    expect(result.title).toBe('Tpus 使用指南');
    expect(result.description).toContain('确认发布结果');
    expect(result.alternates?.canonical).toBe(
      'https://www.turbopush.top/guide/'
    );
    expect(result.openGraph).toMatchObject({
      title: 'Tpus 使用指南',
      url: 'https://www.turbopush.top/guide/',
      siteName: 'Tpus',
    });
  });

  it('保留调用方提供的分享图片和索引选择', () => {
    const result = generateMetadata({
      title: '测试页面',
      description: '测试描述',
      keywords: ['Tpus', '内容管理'],
      ogImage: '/test-share.png',
      twitterCard: 'summary',
      noIndex: true,
    });

    expect(JSON.stringify(result.openGraph?.images)).toContain(
      '/test-share.png'
    );
    expect(JSON.stringify(result.twitter)).toContain('summary');
    expect(JSON.stringify(result.robots)).toMatch(/noindex|"index":false/);
    expect(JSON.stringify(result.keywords)).toContain('内容管理');
  });

  it('默认元数据不注入占位站点验证码或旧品牌信息', () => {
    const result = generateMetadata({ title: 'Tpus', description: '产品介绍' });
    const serialized = JSON.stringify(result);

    expect(serialized).not.toMatch(
      /your-.*verification|TurboPush Team|@turbopush/
    );
  });

  it('文章分享类型与允许索引的设置按调用方要求保留', () => {
    const result = generateMetadata({
      title: '发布工作流说明',
      description: '如何录制、复用并核实发布流程。',
      ogType: 'article',
      keywords: [],
      noIndex: false,
    });

    expect(result.openGraph).toMatchObject({ type: 'article' });
    expect(result.robots).toBe('index, follow');
    expect(result.keywords).toEqual([]);
  });
});

describe('可信结构化数据', () => {
  const types = [
    'WebSite',
    'Organization',
    'SoftwareApplication',
    'Product',
    'Article',
  ] as const;

  it.each(types)('%s 使用正确类型，不生成虚构评价或库存', (type) => {
    const result = generateStructuredData(type);

    expect(result).toMatchObject({
      '@context': 'https://schema.org',
      '@type': type,
    });
    expect(JSON.stringify(result)).not.toMatch(
      /aggregateRating|reviewCount|ratingValue|SearchAction|InStock|0\.0\.1/
    );
  });

  it('软件条目允许显式提供已确认的产品说明', () => {
    const result = generateStructuredData('SoftwareApplication', {
      name: 'Tpus',
      description: '内容与发布工作台',
      url: 'https://www.turbopush.top/',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'macOS, Windows, Linux',
    });

    expect(result).toMatchObject({
      name: 'Tpus',
      description: '内容与发布工作台',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'macOS, Windows, Linux',
    });
  });

  it('组织条目保留显式给出的官方项目链接', () => {
    const result = generateStructuredData('Organization', {
      sameAs: ['https://github.com/xueyc1f/tpus-project'],
    });

    expect(result).toMatchObject({
      sameAs: ['https://github.com/xueyc1f/tpus-project'],
    });
  });

  it('组织条目支持明确提供的官方图标', () => {
    const result = generateStructuredData('Organization', {
      logo: 'https://www.turbopush.top/tpus.svg',
    });

    expect(result).toMatchObject({
      logo: 'https://www.turbopush.top/tpus.svg',
    });
  });

  it('仅在调用方明确提供时输出软件价格，且不修改配置', () => {
    const offers = Object.freeze({
      price: '29',
      priceCurrency: 'CNY',
      availability: 'https://schema.org/PreOrder',
    });
    const config = Object.freeze({ name: '产品配置测试', offers });
    const result = generateStructuredData('SoftwareApplication', config);

    expect(result).toMatchObject({ name: '产品配置测试', offers });
    expect(config).toEqual({ name: '产品配置测试', offers });
    expect(generateStructuredData('SoftwareApplication')).not.toHaveProperty(
      'offers'
    );
  });

  it('产品条目按显式素材和报价配置输出，不自行补齐缺失值', () => {
    const offers = {
      price: '29',
      priceCurrency: 'CNY',
      availability: 'https://schema.org/PreOrder',
    };
    const configured = generateStructuredData('Product', {
      logo: '/product.png',
      offers,
    });

    expect(configured).toMatchObject({ image: '/product.png', offers });
    expect(generateStructuredData('Product')).not.toHaveProperty('image');
    expect(generateStructuredData('Product')).not.toHaveProperty('offers');
  });

  it('文章标题与描述使用显式内容，且不杜撰发布时间', () => {
    const result = generateStructuredData('Article', {
      name: '第一次发布',
      description: '确认内容、账号、脚本与最终发布结果。',
      url: 'https://www.turbopush.top/guide/',
    });

    expect(result).toMatchObject({
      headline: '第一次发布',
      description: '确认内容、账号、脚本与最终发布结果。',
      url: 'https://www.turbopush.top/guide/',
    });
    expect(result).not.toHaveProperty('datePublished');
  });
});
