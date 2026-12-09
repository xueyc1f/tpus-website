import type { Metadata } from 'next';
import { seoConfig } from './seo-config';

export interface SEOConfig {
  title: string;
  description: string;
  keywords?: readonly string[];
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'article';
  twitterCard?: 'summary' | 'summary_large_image';
  noIndex?: boolean;
}

export function generateMetadata({
  title,
  description,
  keywords = seoConfig.defaultKeywords,
  canonicalUrl = seoConfig.baseUrl,
  ogImage = seoConfig.ogImage,
  ogType = 'website',
  twitterCard = 'summary_large_image',
  noIndex = false,
}: SEOConfig): Metadata {
  return {
    metadataBase: new URL(seoConfig.baseUrl),
    title,
    description,
    applicationName: seoConfig.siteName,
    keywords: [...keywords],
    authors: [{ name: seoConfig.author, url: seoConfig.social.github }],
    creator: seoConfig.creator,
    publisher: seoConfig.publisher,
    robots: noIndex ? 'noindex, nofollow' : 'index, follow',
    alternates: { canonical: canonicalUrl },
    icons: { icon: { url: '/tpus.svg', type: 'image/svg+xml' } },
    openGraph: {
      title,
      description,
      type: ogType,
      url: canonicalUrl,
      siteName: seoConfig.siteName,
      locale: 'zh_CN',
      images: [
        {
          url: ogImage,
          width: seoConfig.ogImageWidth,
          height: seoConfig.ogImageHeight,
          alt: `${seoConfig.siteName} · 内容创作与多平台发布工作台`,
        },
      ],
    },
    twitter: {
      card: twitterCard,
      title,
      description,
      images: [ogImage],
    },
    formatDetection: { telephone: false },
  };
}

export interface StructuredDataConfig {
  type:
    'WebSite' | 'Organization' | 'SoftwareApplication' | 'Product' | 'Article';
  name?: string;
  description?: string;
  url?: string;
  logo?: string;
  sameAs?: string[];
  applicationCategory?: string;
  operatingSystem?: string;
  offers?: {
    price: string;
    priceCurrency: string;
    availability: string;
  };
}

export function generateStructuredData(
  type: StructuredDataConfig['type'],
  config: Partial<StructuredDataConfig> = {}
) {
  const common = {
    '@context': 'https://schema.org',
    '@type': type,
    name: config.name ?? seoConfig.siteName,
    description: config.description ?? seoConfig.defaultDescription,
    url: config.url ?? seoConfig.baseUrl,
  };

  switch (type) {
    case 'WebSite':
      return { ...common, inLanguage: 'zh-CN' };
    case 'Organization':
      return {
        ...common,
        logo: config.logo ?? seoConfig.organization.logo,
        sameAs: config.sameAs ?? seoConfig.organization.sameAs,
        contactPoint: {
          '@type': 'ContactPoint',
          ...seoConfig.organization.contactPoint,
        },
      };
    case 'SoftwareApplication':
      return {
        ...common,
        applicationCategory:
          config.applicationCategory ?? seoConfig.application.category,
        operatingSystem:
          config.operatingSystem ?? seoConfig.application.operatingSystem,
        // 价格、版本和安装包仅在有正式分发信息时声明。
        ...(config.offers ? { offers: config.offers } : {}),
      };
    case 'Product':
      return {
        ...common,
        brand: { '@type': 'Brand', name: seoConfig.siteName },
        ...(config.logo ? { image: config.logo } : {}),
        ...(config.offers ? { offers: config.offers } : {}),
      };
    case 'Article':
      return {
        ...common,
        headline: config.name ?? seoConfig.siteName,
        inLanguage: 'zh-CN',
        publisher: { '@id': `${seoConfig.baseUrl}/#organization` },
      };
  }
}
