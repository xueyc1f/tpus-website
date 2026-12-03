'use client';

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  Clapperboard,
  FileText,
  FolderOpen,
  Globe2,
  Images,
  Library,
  MessageCircle,
  MoreHorizontal,
  PanelLeft,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useMotionPreferences } from './motion-provider';
import styles from './workspace-demo.module.css';

const contentKinds = [
  { label: '文章', icon: FileText },
  { label: '图文', icon: Images },
  { label: '视频', icon: Clapperboard },
] as const;

const channels = [
  {
    id: 'wechat',
    label: '微信公众号',
    icon: MessageCircle,
    className: styles.channelWechat,
  },
  { id: 'red', label: '小红书', icon: Images, className: styles.channelRed },
  { id: 'zhihu', label: '知乎', icon: Globe2, className: styles.channelZhihu },
] as const;

function ContentPreview({ kind }: { kind: number }) {
  if (kind === 1) {
    return (
      <div>
        <div className={styles.imageArt}>
          <span>
            把灵感
            <br />
            写进日常。
          </span>
          <div className={styles.imageOrb} aria-hidden="true" />
        </div>
        <div className={styles.thumbRow} aria-hidden="true">
          <span />
          <span />
          <span />
          <span className={styles.thumbAdd}>+ 添加图片</span>
        </div>
        <p className={styles.docHeading}>在日常里，发现值得分享的瞬间</p>
        <p className={styles.docCopy}>
          一组图片，一段记录。给每个平台的读者，讲同一个好故事。
        </p>
      </div>
    );
  }
  if (kind === 2) {
    return (
      <div>
        <div className={styles.videoArt}>
          <Clapperboard size={30} strokeWidth={1.3} aria-hidden="true" />
          <span>城市里的慢镜头</span>
          <small>视频内容示例</small>
          <div className={styles.videoTimeline} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <p className={styles.docHeading}>城市里的慢镜头.mp4</p>
        <p className={styles.docCopy}>
          整理视频、封面和发布文案，再通过已测试脚本分发到不同平台。
        </p>
        <div className={styles.tagRow}>
          <span>视频与封面</span>
          <span>统一管理</span>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className={styles.docMeta}>
        <span>创作笔记</span>
        <span>草稿 · Markdown</span>
      </div>
      <p className={styles.docHeading}>把灵感写进日常</p>
      <p className={styles.docCopy}>
        那些值得被记录的，往往就藏在每天经过的地方。
      </p>
      <div className={styles.articleCover}>
        <span>把观察写下来</span>
        <small>本地图片自动随文上传</small>
      </div>
      <div className={styles.tagRow}>
        <span>Markdown</span>
        <span>图片素材</span>
        <span>排版主题</span>
      </div>
    </div>
  );
}

export function WorkspaceDemo() {
  const [selectedKind, setSelectedKind] = useState(0);
  const [selectedChannels, setSelectedChannels] = useState<readonly string[]>(
    channels.map((channel) => channel.id)
  );
  const [preview, setPreview] = useState(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  const previewTrigger = useRef<HTMLButtonElement>(null);
  const previewFocusRequested = useRef(false);
  const restoreFocusRequested = useRef(false);
  const id = useId();
  const reduceMotion = useReducedMotion();
  const { motionAllowed } = useMotionPreferences();
  const duration = reduceMotion || !motionAllowed ? 0 : 0.2;

  const focusPreviewReturn = useCallback((node: HTMLButtonElement | null) => {
    // 等待切换动画结束、返回按钮挂载后再交接焦点。
    if (node && previewFocusRequested.current) {
      previewFocusRequested.current = false;
      node.focus({ preventScroll: true });
    }
  }, []);

  useEffect(() => {
    if (preview || !restoreFocusRequested.current) return;
    restoreFocusRequested.current = false;
    const target = previewTrigger.current;
    if (target && !target.disabled) target.focus({ preventScroll: true });
    else
      tabsRef.current
        ?.querySelector<HTMLButtonElement>('[aria-selected="true"]')
        ?.focus({ preventScroll: true });
  }, [preview]);

  function openPreview() {
    previewFocusRequested.current = true;
    setPreview(true);
  }

  function closePreview() {
    restoreFocusRequested.current = true;
    setPreview(false);
  }

  function changeTab(index: number) {
    setSelectedKind(index);
    tabsRef.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [index]?.focus();
  }

  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>) {
    const next =
      event.key === 'ArrowRight'
        ? (selectedKind + 1) % contentKinds.length
        : event.key === 'ArrowLeft'
          ? (selectedKind + contentKinds.length - 1) % contentKinds.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? contentKinds.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    changeTab(next);
  }

  function toggleChannel(channel: string) {
    setSelectedChannels((selected) =>
      selected.includes(channel)
        ? selected.filter((item) => item !== channel)
        : [...selected, channel]
    );
  }

  return (
    <div className={styles.shell}>
      <div className={styles.windowBar}>
        <div className={styles.windowDots} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span className={styles.windowTitle}>
          <PanelLeft size={12} aria-hidden="true" /> Tpus 工作空间
        </span>
        <span className={styles.windowBadge}>
          <span className={styles.windowBadgeDot} aria-hidden="true" />
          交互演示
        </span>
      </div>

      <div className={styles.appGrid}>
        <aside className={styles.sidebar} aria-hidden="true">
          <div className={styles.spaceAvatar}>
            <span className={styles.avatarMark}>T</span>
            <span className={styles.spaceName}>
              我的工作空间
              <ChevronDown size={10} />
            </span>
          </div>
          <span className={styles.sidebarLabel}>工作空间</span>
          <span className={`${styles.sidebarItem} ${styles.sidebarItemActive}`}>
            <FolderOpen size={13} />
            内容库
          </span>
          <span className={styles.sidebarItem}>
            <Library size={13} />
            知识库
          </span>
          <span className={styles.sidebarItem}>
            <Sparkles size={13} />
            AI 创作
          </span>
          <span className={styles.sidebarLabel}>发布与管理</span>
          <span className={styles.sidebarItem}>
            <Workflow size={13} />
            发布脚本
          </span>
          <span className={styles.sidebarItem}>
            <BookOpen size={13} />
            账号管理
          </span>
          <span className={styles.sidebarBottom}>
            <Settings2 size={12} />
            偏好设置
          </span>
        </aside>

        <div className={styles.editorColumn}>
          <div className={styles.editorTop}>
            <span>
              我的内容 <span aria-hidden="true">/</span> 创作笔记
            </span>
            <div className={styles.editorTools} aria-hidden="true">
              <Search size={13} />
              <MoreHorizontal size={14} />
            </div>
          </div>

          <div
            ref={tabsRef}
            className={styles.tabs}
            role="tablist"
            aria-label="内容类型"
          >
            {contentKinds.map((kind, index) => (
              <button
                type="button"
                role="tab"
                key={kind.label}
                id={`${id}-tab-${index}`}
                className={styles.tabButton}
                aria-selected={selectedKind === index}
                aria-controls={`${id}-panel`}
                tabIndex={selectedKind === index ? 0 : -1}
                onClick={() => setSelectedKind(index)}
                onKeyDown={handleTabKey}
              >
                <kind.icon size={13} aria-hidden="true" />
                {kind.label}
              </button>
            ))}
          </div>

          <div
            role="tabpanel"
            aria-label={`${contentKinds[selectedKind].label}预览`}
            id={`${id}-panel`}
            tabIndex={0}
            className={styles.panel}
          >
            <AnimatePresence initial={false} mode="wait">
              {preview ? (
                <m.div
                  key="workflow"
                  className={styles.flowPreview}
                  initial={duration ? { opacity: 0, y: 6 } : false}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration }}
                >
                  <div className={styles.flowSymbol}>
                    <Workflow size={20} strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <span className={styles.docMeta}>发布流程预览</span>
                  <p className={styles.flowTitle}>
                    内容就绪，
                    <br />
                    每一步都有迹可循。
                  </p>
                  <ol className={styles.flowList}>
                    {[
                      '确认内容与素材',
                      `检查 ${selectedChannels.length} 个目标账号与脚本`,
                      '执行后核验作品链接或回执',
                    ].map((step, index) => (
                      <li key={step}>
                        <span>0{index + 1}</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                  <button
                    ref={focusPreviewReturn}
                    className={styles.backButton}
                    type="button"
                    onClick={closePreview}
                  >
                    <ArrowLeft size={13} aria-hidden="true" />
                    返回内容预览
                  </button>
                </m.div>
              ) : (
                <m.div
                  key={selectedKind}
                  initial={duration ? { opacity: 0, x: 8 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration }}
                >
                  <ContentPreview kind={selectedKind} />
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <aside className={styles.publishPanel} aria-label="演示发布目标">
          <div className={styles.publishHeader}>
            <span>内容去向</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </div>
          <p className={styles.publishLead}>
            同一份内容，按目标账号脚本分别执行。
          </p>
          <div className={styles.channelList}>
            {channels.map((channel) => (
              <m.button
                type="button"
                key={channel.id}
                className={styles.channelButton}
                aria-pressed={selectedChannels.includes(channel.id)}
                onClick={() => toggleChannel(channel.id)}
                whileTap={duration ? { scale: 0.97 } : undefined}
              >
                <span
                  className={`${styles.channelIcon} ${channel.className}`}
                  aria-hidden="true"
                >
                  <channel.icon size={13} strokeWidth={1.8} />
                </span>
                <span>{channel.label}</span>
                <span className={styles.channelCheck} aria-hidden="true">
                  {selectedChannels.includes(channel.id) && <Check size={10} />}
                </span>
              </m.button>
            ))}
          </div>
          <div className={styles.publishNote}>
            <ShieldCheck size={14} aria-hidden="true" />
            <span>
              演示预览，
              <br />
              不会提交内容。
            </span>
          </div>
          <m.button
            ref={previewTrigger}
            type="button"
            className={styles.previewButton}
            onClick={openPreview}
            disabled={selectedChannels.length === 0 || preview}
            whileHover={duration ? { y: -1 } : undefined}
            whileTap={duration ? { scale: 0.97 } : undefined}
          >
            预览发布流程
            <ArrowRight size={12} aria-hidden="true" />
          </m.button>
          {selectedChannels.length === 0 && (
            <span className={styles.selectionHint} role="status">
              请先选择一个目标平台
            </span>
          )}
        </aside>
      </div>
    </div>
  );
}
