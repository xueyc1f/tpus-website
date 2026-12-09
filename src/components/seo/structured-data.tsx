import { generateStructuredData } from '@/lib/metadata';
import { faqs, site } from '@/lib/site-content';

function serialize(value: unknown) {
  // 转义小于号，避免内容中的结束标签突破 JSON-LD 脚本边界。
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

export function SiteStructuredData() {
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        ...generateStructuredData('WebSite'),
        '@id': `${site.url}/#website`,
        publisher: { '@id': `${site.url}/#organization` },
      },
      {
        ...generateStructuredData('Organization'),
        '@id': `${site.url}/#organization`,
      },
      {
        ...generateStructuredData('SoftwareApplication'),
        '@id': `${site.url}/#application`,
        author: { '@id': `${site.url}/#organization` },
      },
    ],
  };

  return (
    <script
      id="site-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialize(schema) }}
    />
  );
}

export function FAQStructuredData() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${site.url}/#faq`,
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };

  return (
    <script
      id="faq-schema"
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialize(schema) }}
    />
  );
}
