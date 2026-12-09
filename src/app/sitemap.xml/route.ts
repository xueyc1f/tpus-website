import { site } from '@/lib/site-content';

export const dynamic = 'force-static';

export function GET() {
  const paths = ['/', '/guide/', '/privacy/', '/terms/'];
  const urls = paths
    .map((path) => `  <url><loc>${site.url}${path}</loc></url>`)
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
}
