export const DOWNLOAD_MANIFEST_URL =
  'https://tpus.turbopush.top/stable/manifest.json';

export const downloadTargets = [
  {
    id: 'windows-amd64',
    label: 'Windows · x64',
    platform: 'windows',
    arch: 'amd64',
    installKind: 'windows_installer',
  },
  {
    id: 'darwin-arm64',
    label: 'macOS · Apple 芯片（arm64）',
    platform: 'darwin',
    arch: 'arm64',
    installKind: 'macos_dmg',
  },
  {
    id: 'darwin-amd64',
    label: 'macOS · Intel 芯片（x64）',
    platform: 'darwin',
    arch: 'amd64',
    installKind: 'macos_dmg',
  },
  {
    id: 'linux-amd64-appimage',
    label: 'Linux · x64 AppImage',
    platform: 'linux',
    arch: 'amd64',
    installKind: 'linux_appimage',
  },
  {
    id: 'linux-amd64-portable',
    label: 'Linux · x64 便携版',
    platform: 'linux',
    arch: 'amd64',
    installKind: 'linux_portable',
  },
  {
    id: 'linux-amd64-deb',
    label: 'Linux · x64 DEB（Debian / Ubuntu）',
    platform: 'linux',
    arch: 'amd64',
    installKind: 'linux_deb',
  },
  {
    id: 'linux-amd64-rpm',
    label: 'Linux · x64 RPM（Fedora / RHEL）',
    platform: 'linux',
    arch: 'amd64',
    installKind: 'linux_rpm',
  },
  {
    id: 'linux-amd64-arch',
    label: 'Linux · x64 Arch Linux',
    platform: 'linux',
    arch: 'amd64',
    installKind: 'linux_arch',
  },
] as const;

export interface DownloadRelease {
  readonly filename: string;
  readonly url: string;
  readonly size?: number;
}

export function formatDownloadSize(size: unknown): string {
  if (typeof size !== 'number' || !Number.isFinite(size) || size <= 0)
    return '';
  return size < 100_000 ? '<0.1 MB' : `${(size / 1_000_000).toFixed(1)} MB`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getTarget(targetId: string) {
  const target = downloadTargets.find((item) => item.id === targetId);
  if (!target) throw new Error('请先选择系统与架构。');
  return target;
}

export function getDownloadRelease(
  manifest: unknown,
  targetId: string
): DownloadRelease {
  const target = getTarget(targetId);
  if (
    !isRecord(manifest) ||
    !isRecord(manifest.payload) ||
    !Array.isArray(manifest.payload.installers)
  ) {
    throw new Error('下载列表格式不正确，请稍后重试。');
  }

  const release: unknown = manifest.payload.installers.find(
    (item: unknown) =>
      isRecord(item) &&
      item.platform === target.platform &&
      item.arch === target.arch &&
      item.install_kind === target.installKind
  );
  if (!isRecord(release)) {
    throw new Error(
      '暂未提供该系统与架构的安装包，请选择其他版本或查看安装指南。'
    );
  }

  if (typeof release.url !== 'string' || !isSafeDownloadUrl(release.url)) {
    throw new Error('下载链接无效，请稍后重试。');
  }
  if (
    typeof release.filename !== 'string' ||
    !release.filename.trim() ||
    /[/\\\u0000-\u001f\u007f]/.test(release.filename)
  ) {
    throw new Error('下载文件名无效，请稍后重试。');
  }
  return {
    url: release.url,
    filename: release.filename,
    ...(typeof release.size === 'number' &&
    Number.isSafeInteger(release.size) &&
    release.size > 0
      ? { size: release.size }
      : {}),
  };
}

function isSafeDownloadUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

export async function fetchDownloadRelease(
  targetId: string,
  fetcher: typeof fetch = fetch
): Promise<DownloadRelease> {
  getTarget(targetId);
  let response: Response;
  try {
    response = await fetcher(DOWNLOAD_MANIFEST_URL, {
      cache: 'no-store',
      credentials: 'omit',
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error('暂时无法获取下载列表，请重试或查看安装指南。');
  }
  if (!response.ok) {
    throw new Error('下载服务暂时不可用，请稍后重试。');
  }

  let manifest: unknown;
  try {
    manifest = await response.json();
  } catch {
    throw new Error('下载列表格式不正确，请稍后重试。');
  }
  return getDownloadRelease(manifest, targetId);
}

export function startDownload(release: DownloadRelease): void {
  const link = document.createElement('a');
  link.href = release.url;
  link.download = release.filename;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
  }
}
