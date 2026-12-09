'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, Copy, Terminal, X } from 'lucide-react';
import { useMotionPreferences } from './motion-provider';
import styles from './macos-install-dialog.module.css';

export const MACOS_INSTALL_COMMAND =
  'sudo xattr -rd com.apple.quarantine "/Applications/Tpus.app"';

interface MacOSInstallDialogProps {
  onCancel: () => void;
  onContinue: () => void;
}

export function MacOSInstallDialog({
  onCancel,
  onContinue,
}: MacOSInstallDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const { motionAllowed } = useMotionPreferences();
  const [copyState, setCopyState] = useState<
    'idle' | 'copying' | 'copied' | 'failed'
  >('idle');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    titleRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  function dismiss() {
    dialogRef.current?.close();
    onCancel();
  }

  async function copyCommand() {
    if (copyState === 'copying') return;
    setCopyState('copying');
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(MACOS_INSTALL_COMMAND);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      data-motion={motionAllowed ? 'on' : 'off'}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
    >
      <div className={styles.heading}>
        <h2 id={titleId} ref={titleRef} tabIndex={-1}>
          macOS 安装提示
        </h2>
        <p id={descriptionId}>下载完成后，请按以下步骤完成首次启动。</p>
      </div>
      <button
        type="button"
        className={styles.closeButton}
        onClick={dismiss}
        aria-label="关闭 macOS 安装提示"
      >
        <X size={20} aria-hidden="true" />
      </button>
      <ol className={styles.steps}>
        <li>
          <strong>先安装到「应用程序」</strong>
          <p>
            将 Tpus.app 放入「应用程序」文件夹，确保路径为{' '}
            <code>/Applications/Tpus.app</code>。
          </p>
        </li>
        <li>
          <strong>打开「终端」，运行以下命令</strong>
          <div className={styles.commandBox}>
            <div className={styles.commandChrome} aria-hidden="true">
              <span className={styles.commandDots}>
                <i />
                <i />
                <i />
              </span>
              <span className={styles.commandTitle}>
                <Terminal size={12} />
                Terminal
              </span>
            </div>
            <pre>
              <code>{MACOS_INSTALL_COMMAND}</code>
            </pre>
            <button
              type="button"
              className={`${styles.copyButton} ${
                copyState === 'copied' ? styles.copyButtonCopied : ''
              }`}
              onClick={copyCommand}
              disabled={copyState === 'copying'}
            >
              {copyState === 'copied' ? (
                <Check size={15} aria-hidden="true" />
              ) : (
                <Copy size={15} aria-hidden="true" />
              )}
              {copyState === 'copied'
                ? '已复制'
                : copyState === 'copying'
                  ? '正在复制…'
                  : '复制命令'}
            </button>
          </div>
          <p className={styles.copyStatus} role="status">
            {copyState === 'copied'
              ? '命令已复制，安装完成后粘贴到终端执行。'
              : copyState === 'failed'
                ? '自动复制未成功，请选中上面的命令手动复制。'
                : '可先复制命令，安装完成后再执行。'}
          </p>
        </li>
        <li>
          <strong>输入管理员密码，再打开 Tpus</strong>
          <p>
            在终端按提示输入 Mac
            的管理员密码并按回车。输入时不会显示字符，这是正常现象。
          </p>
        </li>
      </ol>
      <p className={styles.note}>
        这条命令会移除 Tpus.app 的下载隔离标记，请仅对确认来自官网的 Tpus 使用。
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className="button button-outline"
          onClick={dismiss}
        >
          暂不下载
        </button>
        <button
          type="button"
          className={`button button-primary ${styles.continueButton}`}
          onClick={() => {
            dialogRef.current?.close();
            onContinue();
          }}
        >
          继续下载
        </button>
      </div>
    </dialog>
  );
}
