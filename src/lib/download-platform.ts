interface SystemInfo {
  readonly userAgent: string;
  readonly platform?: string;
  readonly architecture?: string;
  readonly bitness?: string;
  readonly mobile?: boolean;
  readonly maxTouchPoints?: number;
  readonly renderer?: string;
}

interface DownloadNavigator {
  readonly userAgent: string;
  readonly platform?: string;
  readonly maxTouchPoints?: number;
  readonly userAgentData?: {
    readonly platform?: string;
    readonly mobile?: boolean;
    getHighEntropyValues?: (hints: string[]) => Promise<Partial<SystemInfo>>;
  };
}

function getPlatform(info: SystemInfo): string {
  const platform = info.platform ?? '';
  if (/windows|win32|win64/i.test(platform)) return 'windows';
  if (/linux/i.test(platform)) return 'linux';
  if (/mac|darwin/i.test(platform)) return 'darwin';
  if (/windows/i.test(info.userAgent)) return 'windows';
  if (/macintosh|mac os x|darwin/i.test(info.userAgent)) return 'darwin';
  return /linux/i.test(info.userAgent) ? 'linux' : '';
}

function isMac(info: SystemInfo): boolean {
  return getPlatform(info) === 'darwin';
}

function getArchitecture(info: SystemInfo): string {
  if (info.bitness === '32') return '';
  const architecture = info.architecture?.toLowerCase();
  if (architecture) {
    if (/^(arm64|aarch64)$/.test(architecture)) return 'arm64';
    if (architecture === 'arm') return info.bitness === '64' ? 'arm64' : '';
    if (/^(x86_64|amd64|x64)$/.test(architecture)) return 'amd64';
    if (architecture !== 'x86') return '';
    if (info.bitness === '64') return 'amd64';
  }
  const agent = info.userAgent;
  if (/aarch64|arm64/i.test(agent)) return 'arm64';
  if (/x86_64|amd64|x64|win64|wow64/i.test(agent)) return 'amd64';
  if (isMac(info)) {
    // “MacIntel”和“Intel Mac OS X”也会出现在 Apple 芯片上，不能作为架构证据。
    if (/\bApple M\d+\b/i.test(info.renderer ?? '')) return 'arm64';
    if (/\bIntel|AMD Radeon|ATI Radeon|NVIDIA\b/i.test(info.renderer ?? ''))
      return 'amd64';
  }
  return '';
}

export function getRecommendedDownload(info: SystemInfo): string {
  if (
    info.mobile ||
    /android|iphone|ipad|ipod|cros/i.test(info.userAgent) ||
    (isMac(info) && (info.maxTouchPoints ?? 0) > 1)
  )
    return '';
  const architecture = getArchitecture(info);
  if (isMac(info) && architecture) return `darwin-${architecture}`;
  if (architecture !== 'amd64') return '';
  const platform = getPlatform(info);
  if (platform === 'windows') return 'windows-amd64';
  if (platform === 'linux') return 'linux-amd64-appimage';
  return '';
}

function readMacRenderer(): string {
  if (typeof WebGLRenderingContext === 'undefined') return '';
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = document.createElement('canvas').getContext('webgl');
    const extension = gl?.getExtension('WEBGL_debug_renderer_info');
    const renderer: unknown =
      extension && gl?.getParameter(extension.UNMASKED_RENDERER_WEBGL);
    return typeof renderer === 'string' ? renderer : '';
  } catch {
    // 浏览器可能禁用显卡信息；保留手动选择，避免把未知架构当作 Intel。
    return '';
  } finally {
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

export async function detectDownloadTarget(
  source: DownloadNavigator = navigator
): Promise<string> {
  const base: SystemInfo = {
    userAgent: source.userAgent,
    platform: source.userAgentData?.platform || source.platform,
    mobile: source.userAgentData?.mobile,
    maxTouchPoints: source.maxTouchPoints,
  };
  let hints: Partial<SystemInfo> = {};
  try {
    hints =
      (await source.userAgentData?.getHighEntropyValues?.([
        'architecture',
        'bitness',
      ])) ?? {};
  } catch {
    // 用户代理提示可能受隐私策略限制，继续使用可获得的系统信息。
  }
  const info: SystemInfo = { ...base, ...hints };
  const target = getRecommendedDownload(info);
  if (target || !isMac(info) || info.architecture) return target;
  return getRecommendedDownload({ ...info, renderer: readMacRenderer() });
}
