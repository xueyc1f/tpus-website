'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Command,
  Download,
  Monitor,
  Terminal,
} from 'lucide-react';
import { site } from '@/lib/site-content';
import {
  downloadTargets,
  fetchDownloadRelease,
  formatDownloadSize,
  startDownload,
  type DownloadRelease,
} from '@/lib/downloads';
import { detectDownloadTarget } from '@/lib/download-platform';
import { MacOSInstallDialog } from './macos-install-dialog';
import { useMotionPreferences } from './motion-provider';
import styles from './download-section.module.css';

export function DownloadSection() {
  const selectId = useId();
  const { motionAllowed } = useMotionPreferences();
  const [targetId, setTargetId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filename, setFilename] = useState('');
  const [preview, setPreview] = useState<{
    targetId: string;
    release: DownloadRelease;
  } | null>(null);
  const [sizeUnavailable, setSizeUnavailable] = useState(false);
  const [macDownloadTarget, setMacDownloadTarget] = useState('');
  const downloading = useRef(false);
  const downloadButtonRef = useRef<HTMLButtonElement>(null);
  const manuallySelected = useRef(false);
  const previewRequest = useRef(0);
  const sizeLabel = formatDownloadSize(
    preview?.targetId === targetId ? preview.release.size : undefined
  );

  useEffect(() => {
    let active = true;
    void detectDownloadTarget().then((recommended) => {
      if (active && !manuallySelected.current) setTargetId(recommended);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const requestId = ++previewRequest.current;
    setSizeUnavailable(false);
    if (targetId) {
      void fetchDownloadRelease(targetId)
        .then((release) => {
          if (active && requestId === previewRequest.current) {
            setPreview({ targetId, release });
          }
        })
        .catch(() => {
          if (active && requestId === previewRequest.current)
            setSizeUnavailable(true);
        });
    }
    return () => {
      active = false;
    };
  }, [targetId]);

  function requestDownload() {
    if (!targetId || downloading.current || macDownloadTarget) return;
    if (
      downloadTargets.find((target) => target.id === targetId)?.platform ===
      'darwin'
    ) {
      setMacDownloadTarget(targetId);
      return;
    }
    void handleDownload(targetId);
  }

  async function handleDownload(selectedTarget: string) {
    if (!selectedTarget || downloading.current) return;
    downloading.current = true;
    previewRequest.current += 1;
    setLoading(true);
    setError('');
    setFilename('');
    try {
      const release = await fetchDownloadRelease(selectedTarget);
      setPreview({ targetId: selectedTarget, release });
      setSizeUnavailable(false);
      startDownload(release);
      setFilename(release.filename);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : '下载未能开始，请重试或查看安装指南。'
      );
    } finally {
      downloading.current = false;
      setLoading(false);
    }
  }

  return (
    <section
      className={styles.section}
      data-motion={motionAllowed ? 'on' : 'off'}
      id="download"
      aria-labelledby="download-title"
    >
      <div className={styles.mesh} aria-hidden="true" />
      <div className={`site-container ${styles.inner}`}>
        <div className={styles.card}>
          <div className={styles.grid}>
            <div className={styles.copyColumn}>
              <span className={styles.mark} translate="no">
                Tpus.
              </span>
              <h2 id="download-title">
                下载 Tpus
                <br />
                开始本地创作
              </h2>
              <p className={styles.copyLead}>
                从官方发布清单实时获取对应架构的最新桌面安装包。首次使用可配合安装指南完成环境初始化。
              </p>
              <ul className={styles.platformList} aria-label="桌面运行平台">
                <li>
                  <Command size={14} aria-hidden="true" />
                  macOS
                </li>
                <li>
                  <Monitor size={14} aria-hidden="true" />
                  Windows
                </li>
                <li>
                  <Terminal size={14} aria-hidden="true" />
                  Linux
                </li>
              </ul>
            </div>

            <div className={styles.actionPanel}>
              <label className={styles.label} htmlFor={selectId}>
                系统与架构
              </label>
              <select
                id={selectId}
                className={styles.select}
                value={targetId}
                disabled={loading}
                onChange={(event) => {
                  manuallySelected.current = true;
                  if (event.target.value === targetId) return;
                  setTargetId(event.target.value);
                  setPreview(null);
                  setError('');
                  setFilename('');
                }}
              >
                <option value="">请选择系统与架构</option>
                {downloadTargets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {target.label}
                  </option>
                ))}
              </select>

              <button
                ref={downloadButtonRef}
                type="button"
                className={`button button-primary ${styles.downloadButton}`}
                onClick={requestDownload}
                disabled={!targetId || loading}
                aria-busy={loading}
              >
                <span>
                  {loading
                    ? '正在获取下载链接…'
                    : error
                      ? '重新下载'
                      : '下载安装程序'}
                  {sizeLabel && (
                    <span className={styles.downloadSize}>（{sizeLabel}）</span>
                  )}
                </span>
                <Download size={17} aria-hidden="true" />
              </button>

              <a
                href={site.gettingStartedUrl}
                className={styles.guideLink}
                target="_blank"
                rel="noreferrer"
              >
                阅读安装指南 <ArrowUpRight size={16} aria-hidden="true" />
              </a>

              <p className={styles.helper}>
                {sizeUnavailable
                  ? '暂时无法获取安装包大小，下载时会重试。'
                  : '已识别的系统会自动推荐，也可手动切换。'}
                <br />
                安装步骤请参阅官方手册。
              </p>

              <p
                className={`${styles.status} ${
                  error ? styles.statusError : ''
                }`}
                role={error ? 'alert' : 'status'}
              >
                {error ||
                  (filename
                    ? `已发起下载：${filename}。如未开始，请重试。`
                    : '')}
              </p>
            </div>
          </div>
        </div>
      </div>

      {macDownloadTarget && (
        <MacOSInstallDialog
          onCancel={() => {
            setMacDownloadTarget('');
            downloadButtonRef.current?.focus();
          }}
          onContinue={() => {
            const selectedTarget = macDownloadTarget;
            setMacDownloadTarget('');
            void handleDownload(selectedTarget);
          }}
        />
      )}
    </section>
  );
}
