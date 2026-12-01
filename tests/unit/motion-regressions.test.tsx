import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import Template from '@/app/template';
import { MotionProvider } from '@/components/site/motion-provider';
import { SiteHeader } from '@/components/site/site-header';
import { WorkspaceDemo } from '@/components/site/workspace-demo';

const { pathname, reducedMotion } = vi.hoisted(() => ({
  pathname: vi.fn<() => string>(() => '/guide/'),
  reducedMotion: vi.fn<() => boolean>(() => false),
}));

vi.mock('next/navigation', () => ({ usePathname: pathname }));
vi.mock('motion/react', async (importOriginal) => {
  const motion = await importOriginal<typeof import('motion/react')>();
  return { ...motion, useReducedMotion: reducedMotion };
});

beforeEach(() => {
  pathname.mockReturnValue('/guide/');
  reducedMotion.mockReturnValue(false);
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
});

function InnerPage() {
  return (
    <MotionProvider>
      <SiteHeader />
      <Template>
        <h1>第一次使用 Tpus</h1>
      </Template>
    </MotionProvider>
  );
}

function expectTerminalState(element: HTMLElement) {
  expect(element).toHaveStyle({ opacity: '1' });
  expect(element.style.transform).toMatch(/^(?:none|translateY\(0(?:px)?\))?$/);
}

async function advanceEntrance() {
  await act(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      })
  );
}

describe('内页入场中断回归', () => {
  it('入场尚未完成时暂停动效，页面立即恢复完全可见且没有位移', async () => {
    render(<InnerPage />);
    const page = screen.getByRole('heading', {
      name: '第一次使用 Tpus',
    }).parentElement!;
    await advanceEntrance();
    expect(Number(page.style.opacity)).toBeLessThan(1);

    fireEvent.click(screen.getByRole('button', { name: '暂停动态效果' }));

    expectTerminalState(page);
  });

  it('入场中改为减少动态效果，页面恢复终态而不冻结在半透明状态', async () => {
    const view = render(<InnerPage />);
    const page = screen.getByRole('heading', {
      name: '第一次使用 Tpus',
    }).parentElement!;
    await advanceEntrance();
    expect(Number(page.style.opacity)).toBeLessThan(1);

    reducedMotion.mockReturnValue(true);
    view.rerender(<InnerPage />);

    expectTerminalState(page);
  });
});

describe('发布预览的键盘焦点回归', () => {
  beforeEach(() => {
    reducedMotion.mockReturnValue(true);
  });

  it('按 Enter 进入预览后，将焦点移到可用的返回按钮', async () => {
    const user = userEvent.setup();
    render(
      <MotionProvider>
        <WorkspaceDemo />
      </MotionProvider>
    );
    const trigger = screen.getByRole('button', { name: '预览发布流程' });
    trigger.focus();
    await user.keyboard('{Enter}');

    const back = await screen.findByRole('button', { name: '返回内容预览' });
    expect(trigger).toBeDisabled();
    await waitFor(() => expect(back).toHaveFocus());
  });

  it('使用返回按钮退出预览后，将焦点归还给预览入口', async () => {
    const user = userEvent.setup();
    render(
      <MotionProvider>
        <WorkspaceDemo />
      </MotionProvider>
    );
    const trigger = screen.getByRole('button', { name: '预览发布流程' });
    await user.click(trigger);
    const back = await screen.findByRole('button', { name: '返回内容预览' });
    back.focus();
    await user.keyboard('{Enter}');

    expect(trigger).toBeEnabled();
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it('预览期间取消全部平台后返回，将焦点移到当前内容选项', async () => {
    const user = userEvent.setup();
    render(
      <MotionProvider>
        <WorkspaceDemo />
      </MotionProvider>
    );
    await user.click(screen.getByRole('tab', { name: '视频' }));
    await user.click(screen.getByRole('button', { name: '预览发布流程' }));
    const back = await screen.findByRole('button', { name: '返回内容预览' });
    for (const name of ['微信公众号', '小红书', '知乎']) {
      await user.click(screen.getByRole('button', { name }));
    }
    back.focus();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('button', { name: '预览发布流程' })).toBeDisabled();
    await waitFor(() =>
      expect(screen.getByRole('tab', { name: '视频' })).toHaveFocus()
    );
  });
});
