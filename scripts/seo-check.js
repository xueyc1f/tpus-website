#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports -- 独立运行并导出检查函数的 CommonJS 脚本。 */

/**
 * 检查 Tpus 静态导出的可验证 SEO 条件，不请求线上站点或生成额外报告文件。
 * 此脚本检查 HTML 与 JSON-LD 结构，不替代搜索引擎的语义验证。
 */
const fs = require('node:fs');
const path = require('node:path');

const BASE_URL = 'https://www.turbopush.top';
const ROUTES = ['/', '/guide/', '/privacy/', '/terms/'];
const REQUIRED_TYPES = ['WebSite', 'Organization', 'SoftwareApplication'];
const failUnless = (condition, message) => (condition ? [] : [message]);

function decodeHtml(value) {
  const entities = {
    amp: '&',
    quot: '"',
    apos: "'",
    lt: '<',
    gt: '>',
    nbsp: ' ',
  };
  return value.replace(
    /&(?:#(x[\da-f]+|\d+)|([a-z]+));/gi,
    (match, numeric, name) => {
      if (!numeric) return entities[name.toLowerCase()] ?? match;
      const point =
        numeric[0].toLowerCase() === 'x'
          ? Number.parseInt(numeric.slice(1), 16)
          : Number.parseInt(numeric, 10);
      return point >= 0 && point <= 0x10ffff
        ? String.fromCodePoint(point)
        : match;
    }
  );
}

function attributes(source) {
  const pattern =
    /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  return Object.fromEntries(
    Array.from(source.matchAll(pattern), (match) => [
      match[1].toLowerCase(),
      decodeHtml(match[2] ?? match[3] ?? match[4] ?? ''),
    ])
  );
}

function withoutCode(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
}

function textContent(html) {
  return decodeHtml(withoutCode(html).replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function tags(html, name) {
  const pattern = new RegExp(`<${name}\\b((?:"[^"]*"|'[^']*'|[^'">])*)>`, 'gi');
  return Array.from(html.matchAll(pattern), (match) => attributes(match[1]));
}

function parsePage(html, route) {
  const markup = withoutCode(html);
  const head = markup.match(/<head\b[^>]*>([\s\S]*?)<\/head\s*>/i)?.[1] ?? '';
  const titles = Array.from(
    head.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/gi),
    (match) => textContent(match[1])
  );
  const scripts = Array.from(
    html.matchAll(
      /<script\b((?:"[^"]*"|'[^']*'|[^'">])*)>([\s\S]*?)<\/script\s*>/gi
    )
  )
    .filter((match) => attributes(match[1]).type === 'application/ld+json')
    .map((match, index) => {
      try {
        return { data: JSON.parse(match[2]), index: index + 1 };
      } catch (error) {
        return { error: error.message, index: index + 1 };
      }
    });
  const ids = Array.from(
    markup.matchAll(/<[a-z][\w:-]*\b((?:"[^"]*"|'[^']*'|[^'">])*)>/gi)
  )
    .map((match) => attributes(match[1]).id)
    .filter(Boolean);
  return {
    route,
    markup,
    head,
    titles,
    scripts,
    ids,
    meta: tags(head, 'meta'),
  };
}

const metaValues = (page, key, attribute = 'name') =>
  page.meta
    .filter((meta) => meta[attribute]?.toLowerCase() === key)
    .map((meta) => meta.content ?? '');

function metadataIssues(page) {
  const canonical = tags(page.head, 'link').filter(
    (link) => link.rel === 'canonical'
  );
  const descriptions = metaValues(page, 'description');
  const expected = `${BASE_URL}${page.route}`;
  const og = (key) => metaValues(page, key, 'property');
  return [
    ...failUnless(
      page.titles.length === 1 && page.titles[0].includes('Tpus'),
      '需要唯一且包含 Tpus 的 title'
    ),
    ...failUnless(
      descriptions.length === 1 && descriptions[0].includes('Tpus'),
      '需要唯一且包含 Tpus 的 description'
    ),
    ...failUnless(
      canonical.length === 1 &&
        canonical[0].href?.replace(/\/$/, '') === expected.replace(/\/$/, ''),
      `canonical 应唯一指向 ${expected}`
    ),
    ...failUnless(tags(page.markup, 'h1').length === 1, '需要且只能有一个 H1'),
    ...failUnless(
      tags(page.markup, 'main').length === 1,
      '需要且只能有一个 main'
    ),
    ...failUnless(
      tags(page.markup, 'html')[0]?.lang === 'zh-CN',
      'html lang 应为 zh-CN'
    ),
    ...failUnless(
      !metaValues(page, 'robots').some((value) => /noindex/i.test(value)),
      '正式页面不能标记 noindex'
    ),
    ...failUnless(
      og('og:title').length === 1 && og('og:title')[0] === page.titles[0],
      'og:title 应与 title 一致且不重复'
    ),
    ...failUnless(
      og('og:description').length === 1 &&
        og('og:description')[0] === descriptions[0],
      'og:description 应与 description 一致且不重复'
    ),
    ...failUnless(
      og('og:site_name').length === 1 && og('og:site_name')[0] === 'Tpus',
      'og:site_name 应为 Tpus'
    ),
    ...failUnless(
      og('og:url').length === 1 &&
        og('og:url')[0].replace(/\/$/, '') === expected.replace(/\/$/, ''),
      'og:url 应指向当前页面'
    ),
    ...failUnless(
      og('og:image').length === 1 &&
        [BASE_URL + '/og-image.png', '/og-image.png'].includes(
          og('og:image')[0]
        ),
      'og:image 应指向本地 /og-image.png'
    ),
    ...failUnless(
      og('og:image:width')[0] === '1200' && og('og:image:height')[0] === '630',
      'OG 尺寸元数据应为 1200×630'
    ),
    ...failUnless(
      !page.meta.some(
        (meta) =>
          /verification/i.test(meta.name ?? meta.property ?? '') &&
          /your[-_]|placeholder|replace[-_ ]?me|example/i.test(
            meta.content ?? ''
          )
      ),
      '仍包含占位站点验证码'
    ),
    ...failUnless(
      !/\bTurboPush\b|Turbo\.Push_/.test(textContent(page.markup)),
      '可见内容仍包含旧品牌或旧安装包名'
    ),
    ...failUnless(
      !/Turbo\.Push_/i.test(page.markup),
      '仍包含旧 Turbo.Push_* 安装包链接'
    ),
    ...failUnless(
      new Set(page.ids).size === page.ids.length,
      '页面中有重复 DOM id，锚点可能不明确'
    ),
  ];
}

function graphEntities(value) {
  if (Array.isArray(value)) return value.flatMap(graphEntities);
  if (!value || typeof value !== 'object') return [];
  return [
    ...(value['@type'] ? [value] : []),
    ...(Array.isArray(value['@graph'])
      ? value['@graph'].flatMap(graphEntities)
      : []),
  ];
}

function visibleFaqEntries(markup) {
  return Array.from(
    markup.matchAll(/<(details|article)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi)
  )
    .filter(
      (match) =>
        match[1].toLowerCase() === 'details' ||
        (attributes(match[2]).class ?? '').split(/\s+/).includes('faq-item')
    )
    .map((match) => {
      const headingTag =
        match[1].toLowerCase() === 'details' ? 'summary' : 'h3';
      const headingPattern = new RegExp(
        `<${headingTag}\\b[^>]*>([\\s\\S]*?)<\\/${headingTag}\\s*>`,
        'i'
      );
      const heading = match[3].match(headingPattern);
      return {
        question: textContent(heading?.[1] ?? ''),
        answer: textContent(match[3].replace(headingPattern, '')),
      };
    });
}

function faqIssues(page, faq) {
  const visible = visibleFaqEntries(page.markup);
  const questions = Array.isArray(faq?.mainEntity) ? faq.mainEntity : [];
  return [
    ...failUnless(
      questions.length >= 4 && questions.length === visible.length,
      'FAQ JSON-LD 数量应与可见问答一致，且不少于 4 条'
    ),
    ...questions.flatMap((question, index) => {
      if (!question || typeof question !== 'object') {
        return [`FAQ 第 ${index + 1} 条不是有效的 Question 对象`];
      }
      const match = visible.find(
        (item) => item.question === textContent(String(question.name ?? ''))
      );
      return failUnless(
        question['@type'] === 'Question' &&
          question.acceptedAnswer?.['@type'] === 'Answer' &&
          match?.answer ===
            textContent(String(question.acceptedAnswer?.text ?? '')),
        `FAQ 第 ${index + 1} 条与可见问答不一致`
      );
    }),
  ];
}

function schemaIssues(page) {
  const entities = page.scripts
    .filter((script) => !script.error)
    .flatMap((script) => graphEntities(script.data));
  const types = entities.flatMap((entity) =>
    Array.isArray(entity['@type']) ? entity['@type'] : [entity['@type']]
  );
  const expectedTypes = [
    ...REQUIRED_TYPES,
    ...(page.route === '/' ? ['FAQPage'] : []),
  ];
  const ids = entities.map((entity) => entity['@id']);
  const serialized = JSON.stringify(entities);
  const forbidden =
    /"(?:aggregateRating|ratingValue|ratingCount|reviewCount|review|reviews)"\s*:|"@type"\s*:\s*"(?:Review|AggregateRating|SearchAction)"|https:\/\/schema\.org\/InStock/i;
  return [
    ...failUnless(page.scripts.length > 0, '缺少 JSON-LD'),
    ...page.scripts
      .filter((script) => script.error)
      .map((script) => `JSON-LD ${script.index} 解析失败：${script.error}`),
    ...expectedTypes.flatMap((type) =>
      failUnless(
        types.filter((value) => value === type).length === 1,
        `${type} 应且只能声明一次`
      )
    ),
    ...failUnless(
      types.every((type) => expectedTypes.includes(type)),
      '包含不在当前页面事实模型中的额外顶层实体'
    ),
    ...failUnless(
      ids.every(
        (id) => typeof id === 'string' && id.startsWith(`${BASE_URL}/#`)
      ) && new Set(ids).size === ids.length,
      'JSON-LD 实体需要唯一的本站绝对 @id'
    ),
    ...failUnless(
      !forbidden.test(serialized) && !serialized.includes('"InStock"'),
      'JSON-LD 包含虚构评价、库存或不存在的站内搜索'
    ),
    ...(page.route === '/'
      ? faqIssues(
          page,
          entities.find((entity) => entity['@type'] === 'FAQPage')
        )
      : []),
  ];
}

function loadPage(root, route) {
  const filename = path.join(root, route.slice(1), 'index.html');
  try {
    return parsePage(fs.readFileSync(filename, 'utf8'), route);
  } catch (error) {
    return {
      route,
      error: `无法读取 ${path.relative(root, filename)}：${error.code ?? error.message}`,
    };
  }
}

function anchorIssues(page, pages, root) {
  return tags(page.markup, 'a')
    .filter((anchor) => anchor.href)
    .flatMap((anchor) => {
      let url;
      try {
        url = new URL(anchor.href, `${BASE_URL}${page.route}`);
      } catch {
        return [`链接不是有效 URL：${anchor.href}`];
      }
      if (url.origin !== BASE_URL) return [];
      const route = url.pathname.endsWith('/')
        ? url.pathname
        : `${url.pathname}/`;
      const target = pages.find(
        (candidate) => candidate.route === route && !candidate.error
      );
      const filename = path.resolve(root, `.${url.pathname}`);
      const insideRoot =
        filename === root || filename.startsWith(root + path.sep);
      const exists =
        Boolean(target) ||
        (insideRoot &&
          fs.existsSync(filename) &&
          fs.statSync(filename).isFile());
      if (!exists) return [`站内链接目标不存在：${anchor.href}`];
      if (!url.hash) return [];
      let fragment;
      try {
        fragment = decodeURIComponent(url.hash.slice(1));
      } catch {
        return [`锚点编码无效：${anchor.href}`];
      }
      return failUnless(
        Boolean(target) && target.ids.includes(fragment),
        `锚点目标不存在：${anchor.href}`
      );
    });
}

function assetIssues(root) {
  const filename = path.join(root, 'og-image.png');
  try {
    const image = fs.readFileSync(filename);
    const isPng =
      image.length >= 24 &&
      image.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
    return failUnless(
      isPng &&
        image.readUInt32BE(16) === 1200 &&
        image.readUInt32BE(20) === 630,
      'out/og-image.png 必须是实际 1200×630 的 PNG 文件'
    );
  } catch (error) {
    return [`无法读取 out/og-image.png：${error.code ?? error.message}`];
  }
}

function discoveryIssues(root) {
  try {
    const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
    const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
    const urls = Array.from(
      sitemap.matchAll(/<loc\b[^>]*>([\s\S]*?)<\/loc\s*>/gi),
      (match) => decodeHtml(match[1].trim())
    );
    const expected = ROUTES.map((route) => `${BASE_URL}${route}`);
    return [
      ...failUnless(
        new RegExp(
          `^Sitemap:\\s*${BASE_URL.replaceAll('.', '\\.')}/sitemap\\.xml\\s*$`,
          'mi'
        ).test(robots),
        'robots.txt 必须指向本站 /sitemap.xml'
      ),
      ...failUnless(
        !/^Disallow:\s*\/\s*$/im.test(robots),
        'robots.txt 不能屏蔽整站'
      ),
      ...failUnless(
        /<urlset\b[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/.test(
          sitemap
        ),
        'sitemap 缺少标准 urlset 命名空间'
      ),
      ...failUnless(
        urls.length === ROUTES.length &&
          new Set(urls).size === ROUTES.length &&
          expected.every((url) => urls.includes(url)),
        'sitemap 必须且只能列出 4 个实际页面的 canonical URL'
      ),
      ...failUnless(
        urls.every((url) => !url.includes('#')),
        'sitemap 不应包含页面锚点'
      ),
    ];
  } catch (error) {
    return [
      `无法读取 robots.txt 或 sitemap.xml：${error.code ?? error.message}`,
    ];
  }
}

function inspectExport(rootDirectory) {
  const root = path.resolve(rootDirectory);
  const pages = ROUTES.map((route) => loadPage(root, route));
  const reports = pages.map((page) => ({
    route: page.route,
    issues: page.error
      ? [page.error]
      : [
          ...metadataIssues(page),
          ...schemaIssues(page),
          ...anchorIssues(page, pages, root),
        ],
  }));
  const loaded = pages.filter((page) => !page.error);
  const titles = loaded.map((page) => page.titles[0]);
  const descriptions = loaded.map((page) => metaValues(page, 'description')[0]);
  const issues = [
    ...assetIssues(root),
    ...discoveryIssues(root),
    ...failUnless(
      new Set(titles).size === titles.length,
      '不同页面应有独立的 title'
    ),
    ...failUnless(
      new Set(descriptions).size === descriptions.length,
      '不同页面应有独立的 description'
    ),
  ];
  return {
    root,
    reports,
    issues,
    failed: reports.some((report) => report.issues.length) || issues.length > 0,
  };
}

function main() {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 2 || args[0] !== '--root')) {
    console.error('用法：node scripts/seo-check.js [--root 静态导出目录]');
    process.exitCode = 2;
    return;
  }
  const result = inspectExport(args[1] ?? path.join(__dirname, '..', 'out'));
  console.log(`Tpus 静态导出 SEO 检查：${result.root}`);
  for (const report of result.reports) {
    console.log(`${report.issues.length ? 'FAIL' : 'PASS'} ${report.route}`);
    for (const issue of report.issues) console.error(`  - ${issue}`);
  }
  for (const issue of result.issues) console.error(`FAIL ${issue}`);
  console.log(
    result.failed
      ? 'SEO 检查未通过。请修复后重新构建静态导出。'
      : 'SEO 静态检查通过：4 个页面、结构化数据、站内链接、站点地图及分享图片。'
  );
  console.log(
    '范围：本地导出结构检查，不包含外部 URL 可用性或搜索引擎语义认证。'
  );
  process.exitCode = result.failed ? 1 : 0;
}

if (require.main === module) main();
module.exports = { inspectExport, parsePage, faqIssues };
