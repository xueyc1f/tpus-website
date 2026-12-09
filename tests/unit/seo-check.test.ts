import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const { faqIssues } = require('../../scripts/seo-check.js') as {
  faqIssues: (page: { markup: string }, faq: unknown) => string[];
};

const entries = Array.from({ length: 4 }, (_, index) => ({
  question: `问题 ${index + 1}`,
  answer: `回答 ${index + 1}：内容 & 素材。`,
}));

const faq = {
  mainEntity: entries.map(({ question, answer }) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: { '@type': 'Answer', text: answer },
  })),
};

function articleMarkup(items = entries) {
  return items
    .map(
      ({ question, answer }) =>
        `<article class="extra faq-item"><h3>${question}</h3><p>${answer.replace('&', '&amp;')}</p></article>`
    )
    .join('\n');
}

describe('静态导出 FAQ 检查', () => {
  it('匹配文章式问答及 HTML 实体，忽略其他 article', () => {
    const markup = `${articleMarkup()}<article><h3>其他内容</h3><p>说明</p></article>`;

    expect(faqIssues({ markup }, faq)).toEqual([]);
  });

  it('保留原生 details 与 summary 问答的兼容性', () => {
    const markup = entries
      .map(
        ({ question, answer }) =>
          `<details><summary>${question}</summary><p>${answer}</p></details>`
      )
      .join('\n');

    expect(faqIssues({ markup }, faq)).toEqual([]);
  });

  it('结构化答案与可见答案不一致时报告具体条目', () => {
    const mismatched = {
      mainEntity: faq.mainEntity.map((question, index) =>
        index === 0
          ? {
              ...question,
              acceptedAnswer: { '@type': 'Answer', text: '不一致的回答' },
            }
          : question
      ),
    };

    expect(faqIssues({ markup: articleMarkup() }, mismatched)).toEqual([
      'FAQ 第 1 条与可见问答不一致',
    ]);
  });

  it('可见问答与结构化数据条数不一致时报告错误', () => {
    const issues = faqIssues(
      { markup: articleMarkup(entries.slice(0, 3)) },
      faq
    );

    expect(issues.some((issue) => issue.includes('数量'))).toBe(true);
    expect(issues).toContain('FAQ 第 4 条与可见问答不一致');
  });
});
