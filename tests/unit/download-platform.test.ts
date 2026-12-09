import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  detectDownloadTarget,
  getRecommendedDownload,
} from '@/lib/download-platform';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('根据系统信息推荐安装包', () => {
  it.each([
    [
      { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
      'windows-amd64',
    ],
    [{ userAgent: 'Mozilla/5.0 (Windows NT 6.1; WOW64)' }, 'windows-amd64'],
    [{ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }, 'linux-amd64-appimage'],
    [
      {
        userAgent: '',
        platform: 'Windows',
        architecture: 'x86',
        bitness: '64',
      },
      'windows-amd64',
    ],
    [
      { userAgent: '', platform: 'Linux', architecture: 'x86', bitness: '64' },
      'linux-amd64-appimage',
    ],
    [
      {
        userAgent: 'Intel Mac OS X',
        platform: 'macOS',
        architecture: 'arm',
        bitness: '64',
      },
      'darwin-arm64',
    ],
    [
      {
        userAgent: 'Intel Mac OS X',
        platform: 'macOS',
        architecture: 'x86',
        bitness: '64',
      },
      'darwin-amd64',
    ],
    [
      {
        userAgent: 'Macintosh; Intel Mac OS X',
        renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M3 Pro)',
      },
      'darwin-arm64',
    ],
    [
      {
        userAgent: 'Macintosh; Intel Mac OS X',
        renderer: 'Intel Iris Plus Graphics',
      },
      'darwin-amd64',
    ],
    [
      {
        userAgent: 'Macintosh; Intel Mac OS X',
        renderer: 'AMD Radeon Pro 5500M',
      },
      'darwin-amd64',
    ],
  ])('识别 %j 为 %s', (info, targetId) => {
    expect(getRecommendedDownload(info)).toBe(targetId);
  });

  it.each([
    { userAgent: 'Mozilla/5.0 (Linux; Android 14; x86_64)' },
    { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' },
    {
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X)',
      platform: 'MacIntel',
      maxTouchPoints: 5,
    },
    {
      userAgent: 'Windows NT 10.0; Win64; x64',
      platform: 'Windows',
      architecture: 'arm',
      bitness: '64',
    },
    { userAgent: 'Linux aarch64' },
    { userAgent: 'Windows NT 6.1', architecture: 'x86', bitness: '32' },
    { userAgent: 'Linux i686' },
    { userAgent: 'Linux x86_64', architecture: 'riscv64', bitness: '64' },
    { userAgent: 'Macintosh; Intel Mac OS X', platform: 'MacIntel' },
    { userAgent: 'Macintosh; Intel Mac OS X', renderer: 'Apple GPU' },
    { userAgent: 'Unknown device', mobile: true },
    { userAgent: 'Unknown device' },
  ])('不为无法确认或不支持的设备猜测架构：%j', (info) => {
    expect(getRecommendedDownload(info)).toBe('');
  });

  it('优先使用 UA Client Hints，覆盖被简化的 Intel Mac UA', async () => {
    const getHighEntropyValues = vi.fn().mockResolvedValue({
      architecture: 'arm',
      bitness: '64',
      platform: 'macOS',
    });
    await expect(
      detectDownloadTarget({
        userAgent: 'Macintosh; Intel Mac OS X',
        platform: 'MacIntel',
        userAgentData: {
          platform: 'macOS',
          mobile: false,
          getHighEntropyValues,
        },
      })
    ).resolves.toBe('darwin-arm64');
    expect(getHighEntropyValues).toHaveBeenCalledWith([
      'architecture',
      'bitness',
    ]);
  });

  it('架构信息被拒绝时回退到可识别的 UA', async () => {
    await expect(
      detectDownloadTarget({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        userAgentData: {
          platform: 'Windows',
          getHighEntropyValues: vi
            .fn()
            .mockRejectedValue(new Error('NotAllowedError')),
        },
      })
    ).resolves.toBe('windows-amd64');
  });

  it('平台提示优先于不一致的旧 UA', () => {
    expect(
      getRecommendedDownload({
        userAgent: 'Macintosh; Intel Mac OS X',
        platform: 'Windows',
        architecture: 'x86',
        bitness: '64',
      })
    ).toBe('windows-amd64');
  });

  it('低熵接口可用但无高熵接口时仍可识别 UA', async () => {
    await expect(
      detectDownloadTarget({
        userAgent: 'Linux x86_64',
        userAgentData: { platform: 'Linux' },
      })
    ).resolves.toBe('linux-amd64-appimage');
  });

  it('Mac WebGL 创建失败时保留手动选择', async () => {
    vi.stubGlobal('WebGLRenderingContext', class {});
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
      () => {
        throw new Error('WebGL disabled');
      }
    );
    await expect(
      detectDownloadTarget({ userAgent: 'Macintosh; Intel Mac OS X' })
    ).resolves.toBe('');
    vi.unstubAllGlobals();
  });

  it.each([
    ['ANGLE (Apple, ANGLE Metal Renderer: Apple M4)', 'darwin-arm64'],
    ['Intel Iris Plus Graphics', 'darwin-amd64'],
    ['Apple GPU', ''],
  ])(
    '从 WebGL 的明确架构信号 %s 推荐 %s，并释放 context',
    async (renderer, targetId) => {
      vi.stubGlobal('WebGLRenderingContext', class {});
      const loseContext = vi.fn();
      const gl = {
        getExtension: vi.fn((name: string) =>
          name === 'WEBGL_debug_renderer_info'
            ? { UNMASKED_RENDERER_WEBGL: 37446 }
            : { loseContext }
        ),
        getParameter: vi.fn(() => renderer),
      };
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
        gl as unknown as WebGLRenderingContext
      );
      await expect(
        detectDownloadTarget({ userAgent: 'Macintosh; Intel Mac OS X' })
      ).resolves.toBe(targetId);
      expect(gl.getParameter).toHaveBeenCalledWith(37446);
      expect(loseContext).toHaveBeenCalledOnce();
    }
  );
});
