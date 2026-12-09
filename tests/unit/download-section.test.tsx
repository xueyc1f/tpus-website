import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DownloadSection } from '@/components/site/download-section';
import { detectDownloadTarget } from '@/lib/download-platform';

vi.mock('@/lib/download-platform', () => ({ detectDownloadTarget: vi.fn() }));

const release = {
  platform: 'darwin',
  arch: 'arm64',
  install_kind: 'macos_dmg',
  filename: 'Tpus-arm64.dmg',
  url: 'https://downloads.example.org/Tpus-arm64.dmg',
  size: 34_155_009,
};

afterEach(() => vi.unstubAllGlobals());
beforeEach(() => {
  vi.mocked(detectDownloadTarget).mockResolvedValue('');
});

describe('下载安装程序', () => {
  it('无法确认平台时保留手动选择，并保留官方安装指南入口', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ payload: { installers: [release] } }))
      );
    vi.stubGlobal('fetch', fetcher);
    render(<DownloadSection />);
    expect(screen.getByRole('button', { name: '下载安装程序' })).toBeDisabled();
    expect(screen.getByRole('link', { name: /阅读安装指南/ })).toHaveAttribute(
      'href',
      'https://docs.turbopush.top/guide/getting-started'
    );
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('请求成功后才用清单中的链接和文件名下载，并防止重复点击', async () => {
    const user = userEvent.setup();
    let resolveFetch!: (response: Response) => void;
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ payload: { installers: [release] } }))
      )
      .mockImplementation(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          })
      );
    vi.stubGlobal('fetch', fetcher);
    const clicks: { href: string; filename: string; connected: boolean }[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicks.push({
        href: this.href,
        filename: this.download,
        connected: this.isConnected,
      });
    });
    render(<DownloadSection />);
    await user.selectOptions(
      screen.getByRole('combobox', { name: '系统与架构' }),
      'darwin-arm64'
    );
    const downloadButton = await screen.findByRole('button', {
      name: /下载安装程序.*34\.2 MB/,
    });
    await user.click(downloadButton);
    await user.click(screen.getByRole('button', { name: '继续下载' }));
    const loading = screen.getByRole('button', { name: /获取下载链接/ });
    expect(loading).toBeDisabled();
    expect(loading).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('combobox')).toBeDisabled();
    expect(clicks).toEqual([]);
    await user.click(loading);
    expect(fetcher).toHaveBeenCalledTimes(2);
    resolveFetch(
      new Response(JSON.stringify({ payload: { installers: [release] } }))
    );
    await waitFor(() =>
      expect(clicks).toEqual([
        { href: release.url, filename: release.filename, connected: true },
      ])
    );
    expect(document.querySelector('a[download]')).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent('已发起下载');
    expect(screen.getByRole('button', { name: /下载安装程序/ })).toBeEnabled();
  });

  it('请求失败会显示提示，支持重试并在切换平台时清除错误', async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    vi.stubGlobal('fetch', fetcher);
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});
    render(<DownloadSection />);
    const select = screen.getByRole('combobox', { name: '系统与架构' });
    await user.selectOptions(select, 'darwin-arm64');
    await user.click(screen.getByRole('button', { name: '下载安装程序' }));
    await user.click(screen.getByRole('button', { name: '继续下载' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /重试.*安装指南/
    );
    expect(click).not.toHaveBeenCalled();
    fetcher.mockResolvedValue(
      new Response(JSON.stringify({ payload: { installers: [release] } }))
    );
    await user.click(screen.getByRole('button', { name: '重新下载' }));
    await user.click(screen.getByRole('button', { name: '继续下载' }));
    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect(fetcher).toHaveBeenCalledTimes(3);
    await user.selectOptions(select, 'windows-amd64');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('');
  });

  it('自动选中推荐平台，按钮显示该版本大小，切换后同步更新', async () => {
    const user = userEvent.setup();
    vi.mocked(detectDownloadTarget).mockResolvedValue('darwin-arm64');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation(() =>
        Promise.resolve(
          new Response(
            JSON.stringify({
              payload: {
                installers: [
                  release,
                  {
                    ...release,
                    platform: 'windows',
                    arch: 'amd64',
                    install_kind: 'windows_installer',
                    size: 36_768_456,
                  },
                ],
              },
            })
          )
        )
      )
    );
    render(<DownloadSection />);
    const select = screen.getByRole('combobox', { name: '系统与架构' });
    await waitFor(() => expect(select).toHaveValue('darwin-arm64'));
    expect(
      await screen.findByRole('button', { name: /下载安装程序.*34\.2 MB/ })
    ).toBeEnabled();
    await user.selectOptions(select, 'darwin-arm64');
    expect(
      screen.getByRole('button', { name: /下载安装程序.*34\.2 MB/ })
    ).toBeEnabled();
    await user.selectOptions(select, 'windows-amd64');
    expect(
      screen.getByRole('button', { name: /下载安装程序.*36\.8 MB/ })
    ).toBeEnabled();
  });

  it('迟到的自动识别不会覆盖用户手动选择或清空', async () => {
    const user = userEvent.setup();
    let resolveDetection!: (target: string) => void;
    vi.mocked(detectDownloadTarget).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveDetection = resolve;
        })
    );
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify({ payload: { installers: [release] } }))
        )
    );
    render(<DownloadSection />);
    const select = screen.getByRole('combobox', { name: '系统与架构' });
    await user.selectOptions(select, 'windows-amd64');
    await user.selectOptions(select, '');
    resolveDetection('darwin-arm64');
    await waitFor(() =>
      expect(detectDownloadTarget).toHaveResolvedWith('darwin-arm64')
    );
    expect(select).toHaveValue('');
  });

  it('点击时刷新清单，下载并显示新返回的大小', async () => {
    const user = userEvent.setup();
    vi.mocked(detectDownloadTarget).mockResolvedValue('darwin-arm64');
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ payload: { installers: [release] } }))
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            payload: { installers: [{ ...release, size: 40_000_000 }] },
          })
        )
      );
    vi.stubGlobal('fetch', fetcher);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<DownloadSection />);
    await user.click(
      await screen.findByRole('button', { name: /下载安装程序.*34\.2 MB/ })
    );
    await user.click(screen.getByRole('button', { name: '继续下载' }));
    expect(
      await screen.findByRole('button', { name: /下载安装程序.*40\.0 MB/ })
    ).toBeEnabled();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('迟到的大小预取不会覆盖点击下载取得的新大小', async () => {
    const user = userEvent.setup();
    vi.mocked(detectDownloadTarget).mockResolvedValue('darwin-arm64');
    let resolvePreview!: (response: Response) => void;
    const fetcher = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            resolvePreview = resolve;
          })
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            payload: { installers: [{ ...release, size: 40_000_000 }] },
          })
        )
      );
    vi.stubGlobal('fetch', fetcher);
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<DownloadSection />);
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveValue('darwin-arm64')
    );
    await user.click(screen.getByRole('button', { name: '下载安装程序' }));
    await user.click(screen.getByRole('button', { name: '继续下载' }));
    expect(
      await screen.findByRole('button', { name: /下载安装程序.*40\.0 MB/ })
    ).toBeEnabled();
    await act(async () => {
      resolvePreview(
        new Response(JSON.stringify({ payload: { installers: [release] } }))
      );
    });
    expect(
      screen.getByRole('button', { name: /下载安装程序.*40\.0 MB/ })
    ).toBeEnabled();
  });

  it.each(['darwin-arm64', 'darwin-amd64'])(
    '选择 %s 时先提示，取消后不下载且可重新打开',
    async (targetId) => {
      const user = userEvent.setup();
      vi.mocked(detectDownloadTarget).mockResolvedValue(targetId);
      const fetcher = vi
        .fn()
        .mockImplementation(() =>
          Promise.resolve(
            new Response(JSON.stringify({ payload: { installers: [release] } }))
          )
        );
      vi.stubGlobal('fetch', fetcher);
      const click = vi
        .spyOn(HTMLAnchorElement.prototype, 'click')
        .mockImplementation(() => {});
      render(<DownloadSection />);
      await waitFor(() =>
        expect(screen.getByRole('combobox')).toHaveValue(targetId)
      );
      await user.click(screen.getByRole('button', { name: /下载安装程序/ }));
      expect(
        screen.getByRole('dialog', { name: 'macOS 安装提示' })
      ).toBeVisible();
      expect(fetcher).toHaveBeenCalledTimes(1);
      expect(click).not.toHaveBeenCalled();
      await user.click(screen.getByRole('button', { name: '暂不下载' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(
        screen.getByRole('button', { name: /下载安装程序/ })
      ).toHaveFocus();
      await user.click(screen.getByRole('button', { name: /下载安装程序/ }));
      expect(screen.getByRole('button', { name: '复制命令' })).toBeVisible();
      expect(fetcher).toHaveBeenCalledTimes(1);
    }
  );
});
