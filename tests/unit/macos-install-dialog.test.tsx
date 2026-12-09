import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MacOSInstallDialog } from '@/components/site/macos-install-dialog';

const command = 'sudo xattr -rd com.apple.quarantine "/Applications/Tpus.app"';

describe('macOS 安装提示', () => {
  it('说明先安装再执行命令，密码仅输入终端，命令保留原始引号', () => {
    render(<MacOSInstallDialog onCancel={vi.fn()} onContinue={vi.fn()} />);
    const dialog = screen.getByRole('dialog', { name: 'macOS 安装提示' });
    expect(dialog).toHaveAttribute('open');
    expect(within(dialog).getByText(command)).toBeVisible();
    expect(within(dialog).getByText(/将 Tpus.app.*应用程序/)).toBeVisible();
    expect(within(dialog).getByText(/管理员密码.*不会显示/)).toBeVisible();
    expect(dialog.querySelector('input')).toBeNull();
  });

  it('复制精确命令并提供成功反馈', async () => {
    const user = userEvent.setup();
    const copy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(<MacOSInstallDialog onCancel={vi.fn()} onContinue={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: '复制命令' }));
    expect(copy).toHaveBeenCalledWith(command);
    expect(await screen.findByRole('button', { name: '已复制' })).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent('命令已复制');
  });

  it('复制权限被拒绝时提示手动复制，仍可继续下载', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
      new Error('NotAllowedError')
    );
    const onContinue = vi.fn();
    render(<MacOSInstallDialog onCancel={vi.fn()} onContinue={onContinue} />);
    await user.click(screen.getByRole('button', { name: '复制命令' }));
    expect(await screen.findByRole('status')).toHaveTextContent('手动复制');
    expect(screen.getByText(command)).toBeVisible();
    await user.click(screen.getByRole('button', { name: '继续下载' }));
    expect(onContinue).toHaveBeenCalledOnce();
  });

  it('浏览器没有剪贴板接口时仍可手动复制命令', async () => {
    const user = userEvent.setup();
    const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      get: () => undefined,
    });
    try {
      render(<MacOSInstallDialog onCancel={vi.fn()} onContinue={vi.fn()} />);
      await user.click(screen.getByRole('button', { name: '复制命令' }));
      expect(screen.getByRole('status')).toHaveTextContent('手动复制');
      expect(screen.getByText(command)).toBeVisible();
    } finally {
      if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
    }
  });

  it('取消、关闭按钮和原生 cancel 事件都不触发下载', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onContinue = vi.fn();
    const { unmount } = render(
      <MacOSInstallDialog onCancel={onCancel} onContinue={onContinue} />
    );
    await user.click(screen.getByRole('button', { name: '暂不下载' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    unmount();
    const { unmount: close } = render(
      <MacOSInstallDialog onCancel={onCancel} onContinue={onContinue} />
    );
    await user.click(
      screen.getByRole('button', { name: '关闭 macOS 安装提示' })
    );
    expect(onCancel).toHaveBeenCalledTimes(2);
    close();
    render(<MacOSInstallDialog onCancel={onCancel} onContinue={onContinue} />);
    fireEvent(
      screen.getByRole('dialog'),
      new Event('cancel', { cancelable: true })
    );
    expect(onCancel).toHaveBeenCalledTimes(3);
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('提示打开期间锁定背景滚动，关闭后恢复原值', () => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'auto';
    const { unmount } = render(
      <MacOSInstallDialog onCancel={vi.fn()} onContinue={vi.fn()} />
    );
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
    document.body.style.overflow = previous;
  });
});
