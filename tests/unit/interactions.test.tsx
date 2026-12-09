import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { FAQ } from '@/components/site/faq';
import { SiteHeader } from '@/components/site/site-header';
import { WorkspaceDemo } from '@/components/site/workspace-demo';
import { MotionProvider } from '@/components/site/motion-provider';
import { faqs } from '@/lib/site-content';

function renderInteractive(ui: ReactNode) {
  return render(<MotionProvider>{ui}</MotionProvider>);
}

describe('内容工作台演示', () => {
  it('默认展示文章，并说明发布预览不会提交内容', () => {
    renderInteractive(<WorkspaceDemo />);

    const tabs = screen.getByRole('tablist', { name: '内容类型' });
    expect(within(tabs).getByRole('tab', { name: '文章' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.getByRole('tabpanel', { name: '文章预览' })).toBeVisible();
    expect(screen.getByText('演示预览，不会提交内容。')).toBeVisible();
  });

  it('点击切换内容类型，同时更新可访问的面板状态', async () => {
    const user = userEvent.setup();
    renderInteractive(<WorkspaceDemo />);

    for (const label of ['图文', '视频', '文章']) {
      await user.click(screen.getByRole('tab', { name: label }));
      await waitFor(() => {
        expect(
          screen.getByRole('tabpanel', { name: `${label}预览` })
        ).toBeVisible();
      });
      expect(screen.getByRole('tab', { name: label })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getAllByRole('tab', { selected: true })).toHaveLength(1);
    }
  });

  it('键盘左右键支持循环切换，焦点跟随选项', async () => {
    const user = userEvent.setup();
    renderInteractive(<WorkspaceDemo />);
    screen.getByRole('tab', { name: '文章' }).focus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: '图文' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: '图文' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByRole('tab', { name: '视频' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: '视频' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('可以预览并退出发布流程，保留原先的内容类型', async () => {
    const user = userEvent.setup();
    renderInteractive(<WorkspaceDemo />);
    await user.click(screen.getByRole('tab', { name: '图文' }));
    await user.click(screen.getByRole('button', { name: '预览发布流程' }));

    const back = await screen.findByRole('button', { name: '返回内容预览' });
    expect(back).toBeVisible();
    expect(screen.getByText('演示预览，不会提交内容。')).toBeVisible();

    await user.click(back);
    await waitFor(() => {
      expect(screen.getByRole('tabpanel', { name: '图文预览' })).toBeVisible();
    });
  });
});

describe('移动导航', () => {
  it('入口提供展开状态，Escape 关闭菜单并归还焦点', async () => {
    const user = userEvent.setup();
    renderInteractive(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: '打开导航菜单' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    expect(
      screen.getByRole('button', { name: '关闭导航菜单' })
    ).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{Escape}');

    const closed = screen.getByRole('button', { name: '打开导航菜单' });
    expect(closed).toHaveAttribute('aria-expanded', 'false');
    expect(closed).toHaveFocus();
  });

  it('选择菜单中的导航链接后收起菜单', async () => {
    const user = userEvent.setup();
    renderInteractive(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: '打开导航菜单' });
    await user.click(trigger);

    const controlledId = trigger.getAttribute('aria-controls');
    expect(controlledId).toBeTruthy();
    const menu = document.getElementById(controlledId!);
    expect(menu).not.toBeNull();
    const links = within(menu!).getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
    const anchorLink = links.find((link) =>
      link.getAttribute('href')?.includes('#')
    );
    expect(anchorLink).toBeDefined();
    await user.click(anchorLink!);

    expect(
      screen.getByRole('button', { name: '打开导航菜单' })
    ).toHaveAttribute('aria-expanded', 'false');
  });
});

describe('常见问题', () => {
  it('使用与结构化数据共用的问题并默认展示全部回答', () => {
    const { container } = renderInteractive(<FAQ />);
    const questions = container.querySelectorAll('.faq-item h3');
    expect(questions).toHaveLength(faqs.length);

    for (const faq of faqs) {
      expect(screen.getByRole('heading', { name: faq.question })).toBeVisible();
      expect(screen.getByText(faq.answer)).toBeVisible();
    }
  });
});
