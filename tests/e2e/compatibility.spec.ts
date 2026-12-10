import {
  expect,
  test as base,
  type Locator,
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

test('工作台能力支持键盘切换，滚动保留选择且示意与选项一致', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const section = page.locator('#experience');
  const tabs = section.getByRole('tablist', { name: '核心工作台能力' });
  await expect(tabs).toHaveAttribute('aria-orientation', 'vertical');
  await section.getByRole('tab', { name: '内容编辑' }).focus();
  await page.keyboard.press('ArrowDown');
  await expect(section.getByRole('tab', { name: '知识素材' })).toBeFocused();
  await expect(
    section.getByRole('tabpanel', { name: '知识素材' })
  ).toBeVisible();
  await expect(
    section.getByRole('heading', { name: '需要的参考，就在你的积累里。' })
  ).toBeVisible();
  await page.keyboard.press('End');
  await expect(section.getByRole('tab', { name: '发布脚本' })).toBeFocused();
  await expect(
    section.getByRole('tabpanel', { name: '发布脚本' })
  ).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(section.getByRole('tab', { name: '内容编辑' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(section.getByRole('tab', { name: '发布脚本' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(section.getByRole('tab', { name: '内容编辑' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(
    section.getByRole('tabpanel', { name: '内容编辑' })
  ).toBeFocused();

  for (const name of ['发布脚本', '知识素材', '内容编辑', '发布脚本']) {
    await section.getByRole('tab', { name }).click();
    await expect(
      section.getByRole('tab', { selected: true })
    ).toHaveAccessibleName(name);
    await expect(section.getByRole('tabpanel', { name })).toBeVisible();
  }
  await page.locator('#faq').scrollIntoViewIfNeeded();
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole('tab', { name: '发布脚本' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(
    section.getByRole('img', { name: /发布脚本示意/ })
  ).toBeVisible();
  await expect(
    section.getByText('以上为演示内容绘制的能力示意。')
  ).toBeVisible();
});

for (const width of [1440, 390]) {
  test(`工作台能力自动轮播在 ${width}px 下每 8 秒同步预览且不移动键盘焦点`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width,
      height: width === 390 ? 844 : 1000,
    });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.clock.install({ time: new Date('2026-12-10T00:00:00Z') });
    await page.goto('/');

    const section = page.locator('#experience');
    const showcase = section.getByRole('group', { name: '工作台能力预览' });
    await section.scrollIntoViewIfNeeded();
    await expect(showcase).toHaveAttribute('data-rotating', 'true');
    await expect(section.getByRole('tablist')).toHaveAttribute(
      'aria-orientation',
      width <= 900 ? 'horizontal' : 'vertical'
    );
    await page.evaluate(() => {
      const heading = document.querySelector<HTMLElement>('#experience-title')!;
      heading.tabIndex = -1;
      heading.focus();
    });

    await page.clock.fastForward(8000);
    await expect(
      section.getByRole('tab', { name: '知识素材' })
    ).toHaveAttribute('aria-selected', 'true');
    await expect(
      section.getByRole('heading', { name: '需要的参考，就在你的积累里。' })
    ).toBeVisible();
    await expect(section.getByRole('img')).toHaveAttribute(
      'aria-label',
      '知识素材示意：Markdown、网页与 RSS 资料汇入知识库，按语义检索相关摘录。'
    );
    await expect(section.locator('#experience-title')).toBeFocused();

    await page.clock.fastForward(8000);
    await expect(
      section.getByRole('tab', { name: '发布脚本' })
    ).toHaveAttribute('aria-selected', 'true');
    await expect(
      section.getByRole('heading', { name: '操作录一次，发布有章可循。' })
    ).toBeVisible();
    await expect(section.locator('#experience-title')).toBeFocused();
  });
}

test('工作台能力悬停和手动选择时暂停，悬停中继续可恢复轮播', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-10T00:00:00Z') });
  await page.goto('/');

  const section = page.locator('#experience');
  const showcase = section.getByRole('group', { name: '工作台能力预览' });
  await section.scrollIntoViewIfNeeded();
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await showcase.hover();
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '内容编辑' })).toHaveAttribute(
    'aria-selected',
    'true'
  );

  await section.getByRole('tab', { name: '知识素材' }).click();
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '知识素材' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(
    section.getByRole('button', { name: '继续工作台轮播' })
  ).toBeVisible();

  await section.getByRole('button', { name: '继续工作台轮播' }).click();
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await page.clock.fastForward(8000);
  await expect(section.getByRole('tab', { name: '发布脚本' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(
    section.getByRole('heading', { name: '操作录一次，发布有章可循。' })
  ).toBeVisible();

  await section.getByRole('tab', { name: '发布脚本' }).focus();
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '发布脚本' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await section.getByRole('button', { name: '继续工作台轮播' }).focus();
  await page.keyboard.press('Space');
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await page.clock.fastForward(8000);
  await expect(section.getByRole('tab', { name: '内容编辑' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
});

test('工作台能力在减动效、全局暂停、离屏和后台时停止自动轮播', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: new Date('2026-12-10T00:00:00Z') });
  await page.goto('/');

  const section = page.locator('#experience');
  const showcase = section.getByRole('group', { name: '工作台能力预览' });
  await section.scrollIntoViewIfNeeded();
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await page.getByRole('button', { name: '暂停动态效果' }).click();
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await section.scrollIntoViewIfNeeded();
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '内容编辑' })).toHaveAttribute(
    'aria-selected',
    'true'
  );

  await page.getByRole('button', { name: '开启动态效果' }).click();
  await section.scrollIntoViewIfNeeded();
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '内容编辑' })).toHaveAttribute(
    'aria-selected',
    'true'
  );

  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'visibilityState');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await page.locator('#faq').scrollIntoViewIfNeeded();
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '内容编辑' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
});

test('工作台能力从系统减动效切回后恢复自动轮播', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: new Date('2026-12-10T00:00:00Z') });
  await page.goto('/');

  const section = page.locator('#experience');
  const showcase = section.getByRole('group', { name: '工作台能力预览' });
  await section.scrollIntoViewIfNeeded();
  await expect(showcase).toHaveAttribute('data-rotating', 'false');
  await page.clock.fastForward(9000);
  await expect(section.getByRole('tab', { name: '内容编辑' })).toHaveAttribute(
    'aria-selected',
    'true'
  );

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(showcase).toHaveAttribute('data-rotating', 'true');
  await page.clock.fastForward(8000);
  await expect(section.getByRole('tab', { name: '知识素材' })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await expect(
    section.getByRole('heading', { name: '需要的参考，就在你的积累里。' })
  ).toBeVisible();
});

test('工作台能力在窄屏和桌面均完整显示，窄屏使用横向键盘导航', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const section = page.locator('#experience');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(section.getByRole('tablist')).toHaveAttribute(
      'aria-orientation',
      width <= 900 ? 'horizontal' : 'vertical'
    );
    for (const name of ['内容编辑', '知识素材', '发布脚本']) {
      await section.getByRole('tab', { name }).click();
      await expect(section.getByRole('tabpanel', { name })).toBeVisible();
      // 卡片可以叠放，但示意中的文字不能被舞台边界裁切。
      const clipped = await section.getByRole('img').evaluate((root) => {
        const bounds = root.getBoundingClientRect();
        return Array.from(root.querySelectorAll('h4, p, strong, span'))
          .filter((element) => {
            if (!element.textContent?.trim() || element.children.length > 0)
              return false;
            const rect = element.getBoundingClientRect();
            return (
              rect.height > 0 &&
              (rect.bottom > bounds.bottom + 1 ||
                rect.right > bounds.right + 1 ||
                rect.left < bounds.left - 1)
            );
          })
          .map((element) => element.textContent);
      });
      expect(clipped, `${width}px 下的${name}应完整显示`).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth
        )
      ).toBe(true);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(section.getByRole('tablist')).toHaveAttribute(
    'aria-orientation',
    'horizontal'
  );
  await section.getByRole('tab', { name: '内容编辑' }).click();
  await page.keyboard.press('ArrowRight');
  await expect(section.getByRole('tab', { name: '知识素材' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(section.getByRole('tab', { name: '内容编辑' })).toBeFocused();
});

// 连续观察一整个入场周期，避免最终状态断言漏掉恢复偏好时的短暂重播。
async function expectShowcaseRemainsVisible(section: Locator) {
  const minimumOpacity = await section.evaluate(
    (root) =>
      new Promise<number>((resolve) => {
        let minimum = 1;
        const deadline = performance.now() + 800;
        const sample = () => {
          for (const element of root.querySelectorAll(
            '[data-showcase-nav], [data-showcase-stage], [data-showcase-tab], [data-scene-part]'
          )) {
            minimum = Math.min(
              minimum,
              Number(getComputedStyle(element).opacity)
            );
          }
          if (performance.now() >= deadline) resolve(minimum);
          else requestAnimationFrame(sample);
        };
        sample();
      })
  );
  expect(minimumOpacity, '恢复偏好或滚动回来时不应重播已展示的画面').toBe(1);
}

for (const width of [1440, 390]) {
  test(`工作台能力在 ${width}px 入场中可暂停，恢复偏好与重新滚入不重播`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.clock.install({ time: new Date('2026-12-10T12:00:00Z') });
    await page.goto('/');
    // 先确认水合已完成，再控制时钟，避免机器负载让短入场直接跨过中间帧。
    await page
      .getByRole('button', { name: '暂停动态效果', exact: true })
      .click();
    await page
      .getByRole('button', { name: '开启动态效果', exact: true })
      .click();
    await page.clock.pauseAt(new Date('2026-12-10T12:01:00Z'));
    const section = page.locator('#experience');
    await section.evaluate((root) =>
      root.scrollIntoView({ block: 'center', behavior: 'instant' })
    );
    await expect
      .poll(
        async () => {
          await page.clock.runFor(16);
          return section.locator('[data-showcase-stage]').evaluate((stage) => {
            const opacity = Number(getComputedStyle(stage).opacity);
            return opacity > 0 && opacity < 0.95;
          });
        },
        { intervals: [16] }
      )
      .toBe(true);
    const interrupted = await section.evaluate((root) => {
      const style = getComputedStyle(
        root.querySelector('[data-showcase-stage]')!
      );
      const opacity = Number(style.opacity);
      const transform = new DOMMatrixReadOnly(style.transform);
      document
        .querySelector<HTMLButtonElement>('button[aria-label="暂停动态效果"]')!
        .click();
      return { opacity, x: transform.m41, y: transform.m42 };
    });
    await page.clock.resume();
    expect(interrupted.opacity).toBeGreaterThan(0);
    expect(interrupted.opacity).toBeLessThan(1);
    expect(width > 900 ? interrupted.x : interrupted.y).toBeGreaterThan(0);
    expect(width > 900 ? interrupted.y : interrupted.x).toBe(0);
    const showcaseAtRest = () =>
      section
        .locator(
          '[data-showcase-nav], [data-showcase-stage], [data-showcase-tab]'
        )
        .evaluateAll((elements) =>
          elements.every(
            (element) =>
              getComputedStyle(element).opacity === '1' &&
              getComputedStyle(element).transform === 'none'
          )
        );
    const isComplete = () =>
      section
        .locator('[data-scene-part]')
        .evaluateAll((elements) =>
          elements.every((element) => getComputedStyle(element).opacity === '1')
        );
    await expect.poll(showcaseAtRest).toBe(true);
    await expect.poll(isComplete).toBe(true);
    await section.getByRole('tab', { name: '发布脚本' }).click();
    await expect(
      section.getByRole('tabpanel', { name: '发布脚本' })
    ).toBeVisible();
    await expect.poll(isComplete).toBe(true);
    await page
      .getByRole('button', { name: '开启动态效果', exact: true })
      .click();
    await expectShowcaseRemainsVisible(section);

    await section.getByRole('tab', { name: '内容编辑' }).click();
    await expect.poll(isComplete, { intervals: [10] }).toBe(false);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect.poll(isComplete).toBe(true);
    await section.getByRole('tab', { name: '知识素材' }).click();
    await expect.poll(isComplete).toBe(true);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expectShowcaseRemainsVisible(section);

    await section.getByRole('tab', { name: '发布脚本' }).click();
    await expect.poll(isComplete, { intervals: [10] }).toBe(false);
    await expect.poll(isComplete).toBe(true);
    await expect.poll(showcaseAtRest).toBe(true);
    await page.locator('#faq').scrollIntoViewIfNeeded();
    await section.scrollIntoViewIfNeeded();
    await expectShowcaseRemainsVisible(section);
    await expect(
      section.getByRole('tab', { name: '发布脚本' })
    ).toHaveAttribute('aria-selected', 'true');
  });
}

for (const preference of ['paused', 'reduced'] as const) {
  test(`工作台能力首次以 ${preference} 查看，开启动效后保持完整画面`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({
      reducedMotion: preference === 'reduced' ? 'reduce' : 'no-preference',
    });
    await page.goto('/');
    if (preference === 'paused') {
      await page
        .getByRole('button', { name: '暂停动态效果', exact: true })
        .click();
    }
    const section = page.locator('#experience');
    await section.scrollIntoViewIfNeeded();
    await expectShowcaseRemainsVisible(section);
    if (preference === 'paused') {
      await page
        .getByRole('button', { name: '开启动态效果', exact: true })
        .click();
    } else {
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    }
    await expectShowcaseRemainsVisible(section);
  });
}

async function sampleLoopProgress(scene: Locator) {
  return scene.locator('[data-loop-progress]').evaluate(
    (element) =>
      new Promise<number>((resolve) => {
        const frames = new Set<string>();
        const deadline = performance.now() + 240;
        const sample = () => {
          const style = getComputedStyle(element);
          frames.add(`${style.transform}/${style.opacity}`);
          if (performance.now() >= deadline) resolve(frames.size);
          else requestAnimationFrame(sample);
        };
        sample();
      })
  );
}

for (const width of [1440, 390]) {
  for (const [name, kind] of [
    ['内容编辑', 'content'],
    ['知识素材', 'knowledge'],
    ['发布脚本', 'script'],
  ] as const) {
    test(`工作台能力 ${name} 在 ${width}px 持续循环，离屏冻结且暂停后恢复静态`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 1000 });
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.goto('/');
      const section = page.locator('#experience');
      await section.getByRole('tab', { name, exact: true }).click();
      const scene = section.locator(`[data-preview-scene="${kind}"]`);
      await scene.scrollIntoViewIfNeeded();
      await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);

      // 跨越完整周期，确认循环重新开始且实际场景元素也发生变化。
      const loop = await scene.evaluate(
        (root) =>
          new Promise<{ repeated: boolean; animated: boolean }>((resolve) => {
            const progress = root.querySelector('[data-loop-progress]')!;
            const actors = root.querySelectorAll(
              '[data-loop-document], [data-loop-source], [data-loop-step]'
            );
            const frames = new Set<string>();
            let previous = 0;
            const deadline = performance.now() + 10000;
            const sample = () => {
              const current = new DOMMatrixReadOnly(
                getComputedStyle(progress).transform
              ).m11;
              frames.add(
                Array.from(
                  actors,
                  (actor) => getComputedStyle(actor).transform
                ).join('/')
              );
              const repeated = previous > 0.8 && current < 0.15;
              if (repeated || performance.now() >= deadline) {
                resolve({ repeated, animated: frames.size > 1 });
              } else {
                previous = current;
                requestAnimationFrame(sample);
              }
            };
            sample();
          })
      );
      expect(loop).toEqual({ repeated: true, animated: true });
      await expect(
        section.getByRole('tab', { name, exact: true })
      ).toHaveAttribute('aria-selected', 'true');

      await page.locator('#faq').scrollIntoViewIfNeeded();
      await expect.poll(() => sampleLoopProgress(scene)).toBe(1);
      await scene.scrollIntoViewIfNeeded();
      await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);

      await page
        .getByRole('button', { name: '暂停动态效果', exact: true })
        .click();
      await expect(scene.locator('[data-loop-progress]')).toHaveCSS(
        'opacity',
        '0'
      );
      await expect.poll(() => sampleLoopProgress(scene)).toBe(1);
      await expectShowcaseRemainsVisible(section);
      await page
        .getByRole('button', { name: '开启动态效果', exact: true })
        .click();
      await scene.scrollIntoViewIfNeeded();
      await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect(scene.locator('[data-loop-progress]')).toHaveCSS(
        'opacity',
        '0'
      );
      await expect.poll(() => sampleLoopProgress(scene)).toBe(1);
      await expectShowcaseRemainsVisible(section);
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);
    });
  }
}

test('工作台能力切到后台冻结进度，快速切换模块清理旧循环', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const section = page.locator('#experience');
  const scene = section.locator('[data-preview-scene]');
  await scene.scrollIntoViewIfNeeded();
  await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);

  // 无头浏览器通过模拟页面可见性事件验证后台生命周期，不依赖操作系统切窗。
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      value: 'hidden',
    });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  expect(await sampleLoopProgress(scene)).toBe(1);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'visibilityState');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);

  const oldProgress = await scene
    .locator('[data-loop-progress]')
    .elementHandle();
  await section.evaluate((root) => {
    const tabs = root.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    tabs[1].click();
  });
  await expect(scene).toHaveAttribute('data-preview-scene', 'knowledge');
  await section.getByRole('tab', { name: '发布脚本' }).click();
  await section.getByRole('tab', { name: '内容编辑' }).click();
  await expect(scene).toHaveCount(1);
  await expect(scene).toHaveAttribute('data-preview-scene', 'content');
  await scene.scrollIntoViewIfNeeded();
  await expect.poll(() => sampleLoopProgress(scene)).toBeGreaterThan(1);
  expect(await oldProgress!.evaluate((element) => element.isConnected)).toBe(
    false
  );
  const oldStyle = await oldProgress!.getAttribute('style');
  await expectShowcaseRemainsVisible(section);
  expect(await oldProgress!.getAttribute('style')).toBe(oldStyle);
  await oldProgress!.dispose();
});
