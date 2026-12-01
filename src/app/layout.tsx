import type { Metadata, Viewport } from 'next';
import './experience.css';
import { generateMetadata } from '@/lib/metadata';
import { site } from '@/lib/site-content';
import { SiteStructuredData } from '@/components/seo/structured-data';
import { MotionProvider } from '@/components/site/motion-provider';
import { SiteHeader } from '@/components/site/site-header';
import { SiteFooter } from '@/components/site/site-footer';

export const metadata: Metadata = generateMetadata({
  title: 'Tpus｜面向内容创作者的内容与多平台发布工作台',
  description: site.description,
  canonicalUrl: site.url,
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f8ff',
  colorScheme: 'light',
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" data-type="software">
      <head>
        <meta name="page-type" content="software" />
        <meta name="site-kind" content="software" />
        <link
          rel="preload"
          href="/fonts/manrope-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          跳至主要内容
        </a>
        <MotionProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </MotionProvider>
        <SiteStructuredData />
      </body>
    </html>
  );
}
