import { describe, expect, it, vi } from 'vitest';
import {
  DOWNLOAD_MANIFEST_URL,
  fetchDownloadRelease,
  getDownloadRelease,
  formatDownloadSize,
} from '@/lib/downloads';

const installers = [
  {
    targetId: 'windows-amd64',
    platform: 'windows',
    arch: 'amd64',
    install_kind: 'windows_installer',
    filename: 'Tpus-windows-amd64-installer.exe',
  },
  {
    targetId: 'darwin-arm64',
    platform: 'darwin',
    arch: 'arm64',
    install_kind: 'macos_dmg',
    filename: 'Tpus-darwin-arm64.dmg',
  },
  {
    targetId: 'darwin-amd64',
    platform: 'darwin',
    arch: 'amd64',
    install_kind: 'macos_dmg',
    filename: 'Tpus-darwin-amd64.dmg',
  },
  {
    targetId: 'linux-amd64-appimage',
    platform: 'linux',
    arch: 'amd64',
    install_kind: 'linux_appimage',
    filename: 'Tpus-linux-amd64.AppImage',
  },
  {
    targetId: 'linux-amd64-portable',
    platform: 'linux',
    arch: 'amd64',
    install_kind: 'linux_portable',
    filename: 'Tpus-linux-amd64-portable.tar.gz',
  },
  {
    targetId: 'linux-amd64-deb',
    platform: 'linux',
    arch: 'amd64',
    install_kind: 'linux_deb',
    filename: 'Tpus_amd64.deb',
  },
  {
    targetId: 'linux-amd64-rpm',
    platform: 'linux',
    arch: 'amd64',
    install_kind: 'linux_rpm',
    filename: 'Tpus.x86_64.rpm',
  },
  {
    targetId: 'linux-amd64-arch',
    platform: 'linux',
    arch: 'amd64',
    install_kind: 'linux_arch',
    filename: 'Tpus-x86_64.pkg.tar.zst',
  },
].map((installer) => ({
  ...installer,
  url: `https://downloads.example.org/installers/${installer.filename}`,
}));

const updateRelease = {
  platform: 'windows',
  arch: 'amd64',
  install_kind: 'windows_user',
  filename: 'Tpus-windows-amd64-update.zip',
  url: 'https://downloads.example.org/updates/Tpus-windows-amd64-update.zip',
  size: 20_000_000,
};

function manifest(items: readonly unknown[] = installers) {
  return {
    payload: {
      installers: items,
    },
    signature: 'manifest-signature',
  };
}

describe('稳定版下载清单', () => {
  it.each(installers)(
    '按平台、架构与包类型匹配 $targetId，保留清单原始链接',
    ({ targetId, filename, url }) => {
      expect(getDownloadRelease(manifest(), targetId)).toEqual({
        filename,
        url,
      });
    }
  );

  it.each([
    null,
    {},
    { payload: {} },
    { payload: { installers: {} } },
    { payload: { installers: null } },
    { payload: { installers: 'invalid' } },
    { payload: { releases: [updateRelease] } },
    { payload: { installers: {}, releases: [updateRelease] } },
  ])('拒绝格式错误的清单：%j', (data) => {
    expect(() => getDownloadRelease(data, 'windows-amd64')).toThrow(
      /下载列表格式/
    );
  });

  it('同时存在 installers 和 releases 时使用安装程序的链接、文件名和大小', () => {
    const installer = { ...installers[0], size: 40_507_221 };
    expect(
      getDownloadRelease(
        { payload: { installers: [installer], releases: [updateRelease] } },
        'windows-amd64'
      )
    ).toEqual({
      filename: installer.filename,
      url: installer.url,
      size: installer.size,
    });
  });

  it('安装程序列表为空时不回退到 releases 更新包', () => {
    expect(() =>
      getDownloadRelease(
        { payload: { installers: [], releases: [updateRelease] } },
        'windows-amd64'
      )
    ).toThrow(/暂未提供/);
  });

  it('缺少对应架构时不回退到其他架构', () => {
    const data = manifest(
      installers.filter((installer) => installer.arch !== 'arm64')
    );
    expect(() => getDownloadRelease(data, 'darwin-arm64')).toThrow(/暂未提供/);
  });

  it('缺少指定包类型时不回退到同平台其他安装程序', () => {
    const data = manifest(
      installers.filter(
        (installer) => installer.install_kind !== 'linux_appimage'
      )
    );
    expect(() => getDownloadRelease(data, 'linux-amd64-appimage')).toThrow(
      /暂未提供/
    );
  });

  it('不把其他平台同架构条目当作 Windows 安装程序', () => {
    expect(() =>
      getDownloadRelease(
        manifest([{ ...installers[0], platform: 'linux' }]),
        'windows-amd64'
      )
    ).toThrow(/暂未提供/);
  });

  it('跳过清单中无关的无效条目', () => {
    expect(
      getDownloadRelease(manifest([null, {}, ...installers]), 'windows-amd64')
    ).toHaveProperty('filename', 'Tpus-windows-amd64-installer.exe');
  });

  it.each([
    'javascript:alert(1)',
    'http://downloads.example.org/installer.zip',
    '/installer.zip',
    'https://user:password@downloads.example.org/installer.zip',
    'invalid-url',
    '',
  ])('拒绝不安全或无效的下载链接 %s', (url) => {
    const installer = { ...installers[0], url };
    expect(() =>
      getDownloadRelease(manifest([installer]), 'windows-amd64')
    ).toThrow(/下载链接/);
  });

  it.each([
    '',
    '../installer.zip',
    'folder/installer.zip',
    'folder\\installer.zip',
  ])('拒绝无效文件名 %s', (filename) => {
    const installer = { ...installers[0], filename };
    expect(() =>
      getDownloadRelease(manifest([installer]), 'windows-amd64')
    ).toThrow(/下载文件名/);
  });

  it('拒绝未知的下载选项', () => {
    expect(() => getDownloadRelease(manifest(), 'unknown')).toThrow(/选择/);
  });

  it('点击时请求指定清单，并禁用旧清单缓存及跨域凭据', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify(manifest())));
    await expect(
      fetchDownloadRelease('darwin-arm64', fetcher)
    ).resolves.toHaveProperty(
      'url',
      'https://downloads.example.org/installers/Tpus-darwin-arm64.dmg'
    );
    expect(fetcher).toHaveBeenCalledWith(
      'https://tpus.turbopush.top/stable/manifest.json',
      expect.objectContaining({
        cache: 'no-store',
        credentials: 'omit',
        signal: expect.any(AbortSignal),
      })
    );
    expect(DOWNLOAD_MANIFEST_URL).toBe(
      'https://tpus.turbopush.top/stable/manifest.json'
    );
  });

  it('无效选项不会发起请求', async () => {
    const fetcher = vi.fn<typeof fetch>();
    await expect(fetchDownloadRelease('unknown', fetcher)).rejects.toThrow(
      /选择/
    );
    expect(fetcher).not.toHaveBeenCalled();
  });

  it('HTTP 失败返回可重试的错误', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('', { status: 503 }));
    await expect(
      fetchDownloadRelease('windows-amd64', fetcher)
    ).rejects.toThrow(/下载服务.*重试/);
  });

  it('网络或 CORS 失败返回可操作的提示', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(
      fetchDownloadRelease('windows-amd64', fetcher)
    ).rejects.toThrow(/重试.*安装指南/);
  });

  it('清单不是 JSON 时不会开始下载', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('<html>error</html>'));
    await expect(
      fetchDownloadRelease('windows-amd64', fetcher)
    ).rejects.toThrow(/下载列表格式/);
  });
});

describe('安装包大小', () => {
  it('保留匹配安装包的真实字节大小', () => {
    const items = installers.map((installer) => ({
      ...installer,
      size: 36_768_456,
    }));
    expect(getDownloadRelease(manifest(items), 'windows-amd64')).toHaveProperty(
      'size',
      36_768_456
    );
  });

  it.each([
    undefined,
    '36768456',
    -1,
    0,
    NaN,
    Infinity,
    1.5,
    Number.MAX_SAFE_INTEGER + 1,
  ])('无效或缺失的大小 %s 不阻止下载，也不返回错误的大小', (size) => {
    expect(
      getDownloadRelease(
        manifest([{ ...installers[0], size }]),
        'windows-amd64'
      )
    ).toEqual({ filename: installers[0].filename, url: installers[0].url });
  });

  it.each([
    [36_768_456, '36.8 MB'],
    [118_434_296, '118.4 MB'],
    [1_000_000, '1.0 MB'],
    [500_000, '0.5 MB'],
    [100, '<0.1 MB'],
    [undefined, ''],
    ['36768456', ''],
    [-1, ''],
    [0, ''],
    [NaN, ''],
    [Infinity, ''],
  ])('将字节 %s 转为 %s', (size, formatted) => {
    expect(formatDownloadSize(size)).toBe(formatted);
  });
});
