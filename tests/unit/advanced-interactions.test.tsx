import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '@/components/site/motion-provider';
import { SiteHeader } from '@/components/site/site-header';
import { WorkspaceDemo } from '@/components/site/workspace-demo';

const { reducedMotion } = vi.hoisted(() => ({
  reducedMotion: vi.fn<() => boolean>(() => true),
}));

vi.mock('motion/react', async (importOriginal) => {
  const motion = await importOriginal<typeof import('motion/react')>();
  return { ...motion, useReducedMotion: reducedMotion };
});

beforeEach(() => {
  reducedMotion.mockReturnValue(true);
});

function renderWithPreferences(ui: ReactNode) {
  return render(<MotionProvider>{ui}</MotionProvider>);
}

describe('工作台键盘与目标选择', () => {
  it('Home、End 和左右边界保持正确选项与焦点，无关按键继续传递', async () => {
    const user = userEvent.setup();
    renderWithPreferences(<WorkspaceDemo />);
    const article = screen.getByRole('tab', { name: '文章' });
    const video = screen.getByRole('tab', { name: '视频' });
    article.focus();

    await user.keyboard('{End}');
    expect(video).toHaveFocus();
    expect(video).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowRight}');
    expect(article).toHaveFocus();
    expect(article).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(video).toHaveFocus();
    await user.keyboard('{Home}');
    expect(article).toHaveFocus();
    expect(article).toHaveAttribute('aria-selected', 'true');

    expect(fireEvent.keyDown(article, { key: 'PageDown' })).toBe(true);
    expect(article).toHaveAttribute('aria-selected', 'true');
    expect(article).toHaveFocus();
  });

  it('取消全部目标后禁用预览，并提示选择目标；重新选择后可继续', async () => {
    const user = userEvent.setup();
    renderWithPreferences(<WorkspaceDemo />);
    const targets = screen.getByRole('complementary', { name: '演示发布目标' });
    const preview = screen.getByRole('button', { name: '预览发布流程' });

    for (const name of ['微信公众号', '小红书', '知乎']) {
      const channel = within(targets).getByRole('button', { name });
      expect(channel).toHaveAttribute('aria-pressed', 'true');
      await user.click(channel);
      expect(channel).toHaveAttribute('aria-pressed', 'false');
    }

    expect(preview).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent(
      '请先选择一个目标平台'
    );
    await user.click(preview);
    expect(
      screen.queryByRole('button', { name: '返回内容预览' })
    ).not.toBeInTheDocument();

    const selected = within(targets).getByRole('button', { name: '知乎' });
    selected.focus();
    await user.keyboard(' ');
    expect(selected).toHaveAttribute('aria-pressed', 'true');
    expect(preview).toBeEnabled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await user.click(preview);
    expect(await screen.findByText('检查 1 个目标账号与脚本')).toBeVisible();
    expect(preview).toBeDisabled();
    await user.click(screen.getByRole('button', { name: '返回内容预览' }));
    expect(selected).toHaveAttribute('aria-pressed', 'true');
    expect(preview).toBeEnabled();
  });

  it('允许动态效果时，切换与返回后内容仍可操作', async () => {
    reducedMotion.mockReturnValue(false);
    const user = userEvent.setup();
    renderWithPreferences(<WorkspaceDemo />);
    await user.click(screen.getByRole('tab', { name: '视频' }));
    await waitFor(() =>
      expect(screen.getByText('城市里的慢镜头.mp4')).toBeVisible()
    );
    await user.hover(screen.getByRole('button', { name: '预览发布流程' }));
    await user.click(screen.getByRole('button', { name: '预览发布流程' }));
    const back = await screen.findByRole('button', { name: '返回内容预览' });
    await waitFor(() => expect(back).toBeVisible());
    await user.click(back);
    await waitFor(() =>
      expect(screen.getByText('城市里的慢镜头.mp4')).toBeVisible()
    );
  });
});

describe('移动导航焦点与页面状态', () => {
  it('展开后隔离页面背景，关闭后恢复原有 inert 与滚动设置', async () => {
    const user = userEvent.setup();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'auto';
    const view = renderWithPreferences(
      <>
        <SiteHeader />
        <main data-testid="content" />
        <footer data-testid="footer" />
      </>
    );
    const main = screen.getByTestId('content');
    const footer = screen.getByTestId('footer');
    main.inert = false;
    footer.inert = true;

    try {
      await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
      expect(main.inert).toBe(true);
      expect(footer.inert).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');
      await user.click(screen.getByRole('button', { name: '关闭导航菜单' }));
      expect(main.inert).toBe(false);
      expect(footer.inert).toBe(true);
      expect(document.body.style.overflow).toBe('auto');

      await user.click(screen.getByRole('button', { name: '打开导航菜单' }));
      view.unmount();
      expect(document.body.style.overflow).toBe('auto');
      expect(main.inert).toBe(false);
      expect(footer.inert).toBe(true);
    } finally {
      document.body.style.overflow = oldOverflow;
    }
  });

  it('菜单首尾 Tab 循环，内部链接仍按正常顺序移动', async () => {
    const user = userEvent.setup();
    renderWithPreferences(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: '打开导航菜单' });
    await user.click(trigger);
    const menu = screen.getByRole('navigation', { name: '移动导航' });
    const links = within(menu).getAllByRole('link');

    await user.tab({ shift: true });
    expect(links.at(-1)).toHaveFocus();
    await user.tab();
    expect(trigger).toHaveFocus();
    await user.tab();
    expect(links[0]).toHaveFocus();
    await user.tab();
    expect(links[1]).toHaveFocus();
    await user.keyboard('x');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('点击品牌或移动端安装入口均关闭菜单', async () => {
    const user = userEvent.setup();
    renderWithPreferences(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: '打开导航菜单' });

    await user.click(trigger);
    await user.click(screen.getByRole('link', { name: 'Tpus 首页' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await user.click(trigger);
    await user.click(
      within(screen.getByRole('navigation', { name: '移动导航' })).getByRole(
        'link',
        { name: '阅读安装指南' }
      )
    );
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('跨过桌面断点时自动关闭菜单，并清理媒体监听器', async () => {
    const user = userEvent.setup();
    const matchMedia = window.matchMedia;
    let desktopMatches = false;
    const events = new EventTarget();
    const desktop: MediaQueryList = {
      get matches() {
        return desktopMatches;
      },
      media: '(min-width: 800px)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: events.addEventListener.bind(events),
      removeEventListener: events.removeEventListener.bind(events),
      dispatchEvent: events.dispatchEvent.bind(events),
    };
    const remove = vi.spyOn(desktop, 'removeEventListener');
    vi.spyOn(window, 'matchMedia').mockImplementation((query) =>
      query === desktop.media ? desktop : matchMedia(query)
    );
    const view = renderWithPreferences(<SiteHeader />);
    const trigger = screen.getByRole('button', { name: '打开导航菜单' });

    await user.click(trigger);
    act(() => {
      desktop.dispatchEvent(new Event('change'));
    });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    desktopMatches = true;
    act(() => {
      desktop.dispatchEvent(new Event('change'));
    });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    view.unmount();
    expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
  });
});

describe('动态效果控制', () => {
  it('减少动态模式下开关被禁用且说明系统设置', () => {
    renderWithPreferences(<SiteHeader />);
    expect(
      screen.getByRole('button', { name: '系统已启用减少动态效果' })
    ).toBeDisabled();
  });

  it('用户可暂停和恢复动态效果，开关状态与名称保持一致', async () => {
    reducedMotion.mockReturnValue(false);
    const user = userEvent.setup();
    renderWithPreferences(<SiteHeader />);
    const toggle = screen.getByRole('button', { name: '暂停动态效果' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(
      screen.getByRole('button', { name: '开启动态效果' })
    ).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: '开启动态效果' }));
    expect(
      screen.getByRole('button', { name: '暂停动态效果' })
    ).toHaveAttribute('aria-pressed', 'false');
  });
});
