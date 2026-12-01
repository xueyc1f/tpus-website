import { expect, test } from '@playwright/test';

test('静态 HTML 包含完整产品文案及唯一、可信的 SEO 数据', async ({
  page,
  request,
}) => {
  const response = await request.get('/');
  expect(response.ok()).toBeTruthy();
  const html = await response.text();
  expect(html).toMatch(/<h1[\s>]/);
  expect(html).toContain('Tpus');
  expect(html).not.toMatch(
    /your-google-verification-code|your-baidu-verification-code/
  );

  await page.goto('/');
  await expect(page).toHaveTitle(/Tpus/);
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /^https:\/\/www\.turbopush\.top\/?$/
  );

  const schemas = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts.flatMap((script) => {
        const parsed = JSON.parse(script.textContent ?? '{}');
        return parsed['@graph'] ?? [parsed];
      })
    );

  for (const type of ['WebSite', 'Organization', 'SoftwareApplication']) {
    expect(schemas.filter((schema) => schema['@type'] === type)).toHaveLength(
      1
    );
  }
  expect(JSON.stringify(schemas)).not.toMatch(
    /aggregateRating|reviewCount|ratingValue|SearchAction|Turbo\.Push_|InStock/
  );

  const faqSchema = schemas.find((schema) => schema['@type'] === 'FAQPage');
  expect(faqSchema?.mainEntity.length).toBeGreaterThanOrEqual(4);
  for (const question of faqSchema.mainEntity) {
    await expect(
      page.getByRole('heading', { name: question.name })
    ).toHaveCount(1);
  }
});

test('页面内导航锚点都存在，工作流入口可以定位', async ({ page }) => {
  await page.goto('/');
  const missingAnchors = await page
    .locator('a[href*="#"]')
    .evaluateAll((links) =>
      links.flatMap((link) => {
        const url = new URL((link as HTMLAnchorElement).href);
        if (
          url.origin !== location.origin ||
          url.pathname !== location.pathname ||
          !url.hash
        ) {
          return [];
        }
        return document.getElementById(decodeURIComponent(url.hash.slice(1)))
          ? []
          : [url.hash];
      })
    );
  expect(missingAnchors).toEqual([]);
  await page.locator('a[href$="#workflow"]').first().click();
  await expect(page).toHaveURL(/#workflow$/);
  await expect(page.locator('#workflow')).toBeVisible();
});

test('工作台演示可切换内容，发布预览明确保持只读', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: '内容类型' });
  await tabs.getByRole('tab', { name: '视频' }).click();
  await expect(page.getByRole('tabpanel', { name: '视频预览' })).toBeVisible();
  await page.getByRole('button', { name: '预览发布流程' }).click();
  await expect(page.getByText('演示预览，不会提交内容。')).toBeVisible();
  await page.getByRole('button', { name: '返回内容预览' }).click();
  await expect(page.getByRole('tabpanel', { name: '视频预览' })).toBeVisible();
});

test('FAQ 回答默认可见，指南页面可以访问并返回首页', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#faq .faq-item h3').first()).toBeVisible();
  await expect(page.locator('#faq .faq-item p').first()).toBeVisible();
  await expect(
    page.getByRole('link', { name: '使用指南', exact: true }).first()
  ).toHaveAttribute('href', 'https://docs.turbopush.top');
  await page.goto('/guide/');
  await expect(page).toHaveURL(/\/guide\/$/);
  await expect(page.locator('h1')).toBeVisible();
  await page.locator('header a[href="/"]').first().click();
  await expect(page).toHaveURL(/\/$/);
});

test('移动菜单支持键盘关闭、焦点恢复和链接收起', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: '打开导航菜单' });
  const menuId = await trigger.getAttribute('aria-controls');
  expect(menuId).toBeTruthy();
  await trigger.click();
  await expect(
    page.getByRole('button', { name: '关闭导航菜单' })
  ).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await trigger.click();
  await page.locator(`[id="${menuId}"] a[href*="#"]`).first().click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
});

for (const width of [390, 768, 1440]) {
  test(`${width}px 下页面不横向溢出且没有运行时错误`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.locator('footer')).toBeVisible();

    const dimensions = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    }));
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
    expect(errors).toEqual([]);
  });
}

test.describe('安装包下载', () => {
  const installers = [
    {
      id: 'windows-amd64',
      platform: 'windows',
      arch: 'amd64',
      install_kind: 'windows_installer',
      filename: 'windows-amd64-installer.exe',
    },
    {
      id: 'darwin-arm64',
      platform: 'darwin',
      arch: 'arm64',
      install_kind: 'macos_dmg',
      filename: 'darwin-arm64.dmg',
    },
    {
      id: 'darwin-amd64',
      platform: 'darwin',
      arch: 'amd64',
      install_kind: 'macos_dmg',
      filename: 'darwin-amd64.dmg',
    },
    {
      id: 'linux-amd64-appimage',
      platform: 'linux',
      arch: 'amd64',
      install_kind: 'linux_appimage',
      filename: 'linux-amd64.AppImage',
    },
    {
      id: 'linux-amd64-portable',
      platform: 'linux',
      arch: 'amd64',
      install_kind: 'linux_portable',
      filename: 'linux-amd64-portable.tar.gz',
    },
    {
      id: 'linux-amd64-deb',
      platform: 'linux',
      arch: 'amd64',
      install_kind: 'linux_deb',
      filename: 'linux-amd64.deb',
    },
    {
      id: 'linux-amd64-rpm',
      platform: 'linux',
      arch: 'amd64',
      install_kind: 'linux_rpm',
      filename: 'linux-amd64.rpm',
    },
    {
      id: 'linux-amd64-arch',
      platform: 'linux',
      arch: 'amd64',
      install_kind: 'linux_arch',
      filename: 'linux-amd64.pkg.tar.zst',
    },
  ].map((target, index) => ({
    ...target,
    url: `https://downloads.example.org/${target.filename}`,
    size: [
      36_768_456, 34_155_009, 36_940_751, 118_434_296, 36_048_570, 36_421_474,
      37_819_224, 35_602_653,
    ][index],
  }));
  // 同平台更新包继续存在，官网必须选择 installers 中的独立安装程序。
  const payload = {
    installers,
    releases: installers.map((installer) => ({
      ...installer,
      install_kind:
        installer.platform === 'darwin'
          ? 'macos_app'
          : installer.platform === 'windows'
            ? 'windows_user'
            : installer.install_kind,
      filename: `${installer.id}-update.zip`,
      url: `https://downloads.example.org/${installer.id}-update.zip`,
      size: 1_000_000,
    })),
  };

  for (const device of [
    {
      platform: 'Windows',
      architecture: 'x86',
      targetId: 'windows-amd64',
      size: '36.8 MB',
    },
    {
      platform: 'macOS',
      architecture: 'arm',
      targetId: 'darwin-arm64',
      size: '34.2 MB',
    },
    {
      platform: 'macOS',
      architecture: 'x86',
      targetId: 'darwin-amd64',
      size: '36.9 MB',
    },
    {
      platform: 'Linux',
      architecture: 'x86',
      targetId: 'linux-amd64-appimage',
      size: '118.4 MB',
    },
  ]) {
    test(`自动推荐 ${device.targetId} 并显示 MB 大小`, async ({ page }) => {
      await page.addInitScript(({ platform, architecture }) => {
        Object.defineProperty(navigator, 'userAgentData', {
          configurable: true,
          value: {
            platform,
            mobile: false,
            getHighEntropyValues: async () => ({ architecture, bitness: '64' }),
          },
        });
      }, device);
      await page.route(
        'https://tpus.turbopush.top/stable/manifest.json',
        (route) =>
          route.fulfill({
            contentType: 'application/json',
            headers: { 'Access-Control-Allow-Origin': '*' },
            body: JSON.stringify({ payload }),
          })
      );
      await page.goto('/#download');
      await expect(
        page.getByRole('combobox', { name: '系统与架构' })
      ).toHaveValue(device.targetId);
      await expect(
        page.getByRole('button', { name: /下载安装程序/ })
      ).toContainText(device.size);
    });
  }

  test('各平台先读取清单，再下载精确匹配的安装包', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'userAgentData', {
        configurable: true,
        value: {
          platform: 'Windows',
          mobile: false,
          getHighEntropyValues: async () => ({
            architecture: 'x86',
            bitness: '64',
          }),
        },
      });
    });
    let manifestRequests = 0;
    await page.route(
      'https://tpus.turbopush.top/stable/manifest.json',
      (route) => {
        manifestRequests += 1;
        return route.fulfill({
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify({ payload }),
        });
      }
    );
    await page.route('https://downloads.example.org/**', (route) => {
      const filename = new URL(route.request().url()).pathname.slice(1);
      return route.fulfill({
        contentType: 'application/octet-stream',
        headers: {
          'Content-Disposition': `attachment; filename="${filename}"`,
        },
        body: 'test installer',
      });
    });
    await page.goto('/');
    await page.locator('.hero-actions a[href="#download"]').click();
    await expect(page).toHaveURL(/#download$/);
    await expect(
      page.getByRole('combobox', { name: '系统与架构' })
    ).toHaveValue('windows-amd64');
    await expect(
      page.getByRole('button', { name: /下载安装程序/ })
    ).toContainText('36.8 MB');
    expect(manifestRequests).toBe(1);
    for (const release of installers) {
      await page
        .getByRole('combobox', { name: '系统与架构' })
        .selectOption(release.id);
      const button = page.getByRole('button', { name: /下载安装程序/ });
      await expect(button).toContainText(
        `${(release.size / 1_000_000).toFixed(1)} MB`
      );
      const beforeDownload = manifestRequests;
      const downloadEvent = page.waitForEvent('download');
      await button.click();
      if (release.platform === 'darwin') {
        const dialog = page.getByRole('dialog', { name: 'macOS 安装提示' });
        await expect(dialog).toBeVisible();
        expect(manifestRequests).toBe(beforeDownload);
        await dialog
          .getByRole('button', { name: '继续下载', exact: true })
          .click();
      }
      const download = await downloadEvent;
      expect(download.url()).toBe(release.url);
      expect(download.suggestedFilename()).toBe(release.filename);
      expect(manifestRequests).toBe(beforeDownload + 1);
      await expect(page.getByRole('status')).toContainText('已发起下载');
    }
    await expect(
      page.locator('footer a').filter({ hasText: '使用手册' })
    ).toHaveAttribute('href', 'https://docs.turbopush.top');
    await expect(
      page.locator('a[href*="github.com/xueyc1f/tpus-docs"]')
    ).toHaveCount(0);
  });

  test('清单请求失败后保留安装指南，并允许重试', async ({ page }) => {
    let attempts = 0;
    let fail = true;
    await page.route(
      'https://tpus.turbopush.top/stable/manifest.json',
      (route) => {
        attempts += 1;
        return route.fulfill({
          status: fail ? 503 : 200,
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify({ payload }),
        });
      }
    );
    await page.route('https://downloads.example.org/**', (route) =>
      route.fulfill({
        contentType: 'application/octet-stream',
        headers: {
          'Content-Disposition':
            'attachment; filename="windows-amd64-installer.exe"',
        },
        body: 'test installer',
      })
    );
    await page.goto('/#download');
    await page
      .getByRole('combobox', { name: '系统与架构' })
      .selectOption('windows-amd64');
    await page
      .getByRole('button', { name: '下载安装程序', exact: true })
      .click();
    await expect(page.locator('#download').getByRole('alert')).toContainText(
      '下载服务暂时不可用'
    );
    await expect(
      page.locator('#download').getByRole('link', { name: /阅读安装指南/ })
    ).toHaveAttribute(
      'href',
      'https://docs.turbopush.top/guide/getting-started'
    );
    fail = false;
    const beforeRetry = attempts;
    const downloadEvent = page.waitForEvent('download');
    await page.getByRole('button', { name: '重新下载', exact: true }).click();
    expect((await downloadEvent).suggestedFilename()).toBe(
      'windows-amd64-installer.exe'
    );
    expect(attempts).toBe(beforeRetry + 1);
    await expect(page.locator('#download').getByRole('alert')).toHaveCount(0);
  });

  test('移动端与桌面端下载控件均可完整操作', async ({ page }) => {
    await page.route(
      'https://tpus.turbopush.top/stable/manifest.json',
      (route) =>
        route.fulfill({
          contentType: 'application/json',
          headers: { 'Access-Control-Allow-Origin': '*' },
          body: JSON.stringify({ payload }),
        })
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/#download');
      await page
        .getByRole('combobox', { name: '系统与架构' })
        .selectOption('darwin-arm64');
      await expect(
        page.getByRole('button', { name: /下载安装程序.*34\.2 MB/ })
      ).toBeEnabled();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth + 1
        )
      ).toBe(true);
      await page
        .locator('#download')
        .screenshot({ path: `artifacts/download-${width}.png` });
    }
  });
});

test('减少动态模式不固定滚动场景，所有核心内容仍可访问', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.pin-spacer')).toHaveCount(0);
  await page.locator('a[href$="#workflow"]').first().click();
  await expect(page.locator('#workflow')).toBeVisible();
  await page.getByRole('tab', { name: '图文' }).click();
  await expect(page.getByRole('tabpanel', { name: '图文预览' })).toBeVisible();
});

test('禁用 JavaScript 时产品说明、指南入口和 FAQ 仍可使用', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    baseURL,
  });
  const page = await context.newPage();
  try {
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await expect(
      page.getByRole('link', { name: '使用指南', exact: true }).first()
    ).toBeVisible();
    await expect(page.locator('#faq .faq-item h3').first()).toBeVisible();
    await expect(page.locator('#faq .faq-item p').first()).toBeVisible();
  } finally {
    await context.close();
  }
});
