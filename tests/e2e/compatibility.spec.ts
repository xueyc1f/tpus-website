import {
  expect,
  test as base,
  type Request,
  type Response,
} from '@playwright/test';

const test = base.extend<{ runtimeGuard: void }>({
  runtimeGuard: [
    async ({ page, baseURL }, use) => {
      let errors: readonly string[] = [];
      let resourceErrors: readonly string[] = [];
      const origin = new URL(baseURL!).origin;
      const recordError = (error: Error) => {
        errors = [...errors, error.message];
      };
      const recordResponse = (response: Response) => {
        if (
          response.url().startsWith(`${origin}/`) &&
          response.status() >= 400
        ) {
          resourceErrors = [
            ...resourceErrors,
            `${response.status()} ${response.url()}`,
          ];
        }
      };
      const recordRequestFailure = (request: Request) => {
        const failure = request.failure()?.errorText ?? '';
        if (
          request.url().startsWith(`${origin}/`) &&
          !/abort|cancel/i.test(failure)
        ) {
          resourceErrors = [...resourceErrors, `${failure} ${request.url()}`];
        }
      };
      page.on('pageerror', recordError);
      page.on('response', recordResponse);
      page.on('requestfailed', recordRequestFailure);
      await use();
      page.off('pageerror', recordError);
      page.off('response', recordResponse);
      page.off('requestfailed', recordRequestFailure);
      expect(errors, '浏览器运行时不应产生异常').toEqual([]);
      expect(resourceErrors, '页面及同源资源不应请求失败').toEqual([]);
    },
    { auto: true },
  ],
});

for (const path of ['/', '/guide/', '/privacy/', '/terms/']) {
  test(`${path} 静态页面具有标题、单个 H1 与正确 canonical`, async ({
    page,
  }) => {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    expect(await response!.text()).toMatch(/<h1[\s>]/);
    await expect(page).toHaveTitle(/Tpus/);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const canonical = await page
      .locator('link[rel="canonical"]')
      .getAttribute('href');
    expect(canonical).toBeTruthy();
    expect(new URL(canonical!).pathname).toBe(path);
  });
}

test('移动导航可关闭并归还焦点，FAQ 内容默认全部可见', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: '打开导航菜单' });
  await trigger.click();
  await expect(
    page.getByRole('button', { name: '关闭导航菜单' })
  ).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();

  await trigger.click();
  await page
    .getByRole('navigation', { name: '移动导航' })
    .getByRole('link', { name: '常见问题' })
    .click();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#faq .faq-item h3').first()).toBeVisible();
  await expect(page.locator('#faq details')).toHaveCount(0);
});

test('减少动态效果时工作台仍可使用且不创建滚动固定容器', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(
    page.getByRole('button', { name: '系统已启用减少动态效果' })
  ).toBeDisabled();
  await expect(page.locator('.pin-spacer')).toHaveCount(0);
  await page.getByRole('tab', { name: '图文' }).click();
  await expect(page.getByRole('tabpanel', { name: '图文预览' })).toBeVisible();
  await page.locator('#workflow').scrollIntoViewIfNeeded();
  await expect(page.locator('#workflow')).toBeVisible();
  await expect(page.locator('.pin-spacer')).toHaveCount(0);
});

test('macOS 安装提示可复制命令，Escape 关闭并归还焦点', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgentData', {
      configurable: true,
      value: {
        platform: 'macOS',
        mobile: false,
        getHighEntropyValues: async () => ({
          architecture: 'arm',
          bitness: '64',
        }),
      },
    });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          sessionStorage.setItem('macos-install-command', text);
        },
      },
    });
  });
  await page.route('https://tpus.turbopush.top/stable/manifest.json', (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'Access-Control-Allow-Origin': '*' },
      body: JSON.stringify({
        payload: {
          installers: [
            {
              platform: 'darwin',
              arch: 'arm64',
              install_kind: 'macos_dmg',
              filename: 'Tpus-arm64.dmg',
              url: 'https://downloads.example.org/Tpus-arm64.dmg',
              size: 34_155_009,
            },
          ],
        },
      }),
    })
  );
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/#download');
    const trigger = page.getByRole('button', {
      name: /下载安装程序.*34\.2 MB/,
    });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'macOS 安装提示' });
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole('heading', { name: 'macOS 安装提示' })
    ).toBeFocused();
    await expect(dialog.locator('pre code')).toHaveText(
      'sudo xattr -rd com.apple.quarantine "/Applications/Tpus.app"'
    );
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      'hidden'
    );
    expect(
      await dialog.evaluate(
        (element) => element.scrollWidth <= element.clientWidth + 1
      )
    ).toBe(true);
    await dialog.getByRole('button', { name: '复制命令', exact: true }).click();
    await expect(
      dialog.getByRole('button', { name: '已复制', exact: true })
    ).toBeVisible();
    expect(
      await page.evaluate(() => sessionStorage.getItem('macos-install-command'))
    ).toBe('sudo xattr -rd com.apple.quarantine "/Applications/Tpus.app"');
    await dialog.getByRole('button', { name: '继续下载', exact: true }).focus();
    await page.keyboard.press('Tab');
    // 原生 dialog 可先经过浏览器工具栏；背景页面中的控件仍须保持不可聚焦。
    if (await page.evaluate(() => document.activeElement === document.body)) {
      await page.keyboard.press('Tab');
    }
    expect(
      await dialog.evaluate((element) =>
        element.contains(document.activeElement)
      )
    ).toBe(true);
    await dialog.getByRole('button', { name: '继续下载', exact: true }).focus();
    await page
      .locator('header .brand')
      .evaluate((element) => (element as HTMLElement).focus());
    await expect(
      dialog.getByRole('button', { name: '继续下载', exact: true })
    ).toBeFocused();
    await dialog.screenshot({
      path: `artifacts/macos-install-${testInfo.project.name}-${width}.png`,
    });
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('');
    await trigger.click();
    await expect(
      dialog.getByRole('button', { name: '复制命令', exact: true })
    ).toBeVisible();
    await dialog.getByRole('button', { name: '暂不下载', exact: true }).click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});

for (const width of [390, 768, 1440]) {
  test(`${width}px 下首屏和页尾均无横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
    expect(await overflow()).toBeLessThanOrEqual(1);
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(page.locator('footer')).toBeVisible();
    expect(await overflow()).toBeLessThanOrEqual(1);
  });
}
