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
  BookOpen,
  Check,
  ChevronDown,
  Clapperboard,
  FileText,
  FolderOpen,
  Images,
  Library,
  MessageCircle,
  Globe2,
  MoreHorizontal,
  PanelLeft,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { useMotionPreferences } from './motion-provider';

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
    className: 'channel-wechat',
  },
  { id: 'red', label: '小红书', icon: Images, className: 'channel-red' },
  { id: 'zhihu', label: '知乎', icon: Globe2, className: 'channel-zhihu' },
] as const;

function ContentPreview({ kind }: { kind: number }) {
  if (kind === 1) {
    return (
      <div className="demo-image-post">
        <div className="demo-image-art">
          <span>
            把灵感
            <br />
            写进日常。
          </span>
          <div className="paper-sun" />
          <div className="paper-arch" />
        </div>
        <div className="demo-post-thumbnails">
          <span />
          <span />
          <span />
          <span className="thumbnail-count">+ 添加图片</span>
        </div>
        <p className="demo-heading">在日常里，发现值得分享的瞬间</p>
        <p>一组图片，一段记录。给每个平台的读者，讲同一个好故事。</p>
      </div>
    );
  }
  if (kind === 2) {
    return (
      <div className="demo-video-post">
        <div className="demo-video-art">
          <Clapperboard size={32} strokeWidth={1.2} aria-hidden="true" />
          <span>城市里的慢镜头</span>
          <small>视频内容示例</small>
          <div className="video-timeline" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
        <p className="demo-heading">城市里的慢镜头.mp4</p>
        <p>整理视频、封面和发布文案，再将内容带到不同的平台。</p>
        <div className="demo-file-meta">
          <span>视频与封面</span>
          <span>统一管理</span>
        </div>
      </div>
    );
  }
  return (
    <div className="demo-article">
      <div className="demo-document-meta">
        <span>创作笔记</span>
        <span>草稿 · Markdown</span>
      </div>
      <p className="demo-heading">把灵感写进日常</p>
      <p className="demo-article-lead">
        那些值得被记录的，
        <br />
        往往就藏在每天经过的地方。
      </p>
      <div className="demo-cover">
        <span>把观察写下来</span>
        <small>创作笔记</small>
      </div>
      <p>
        留一点时间观察，留一个空间写作。
        <br />
        让好内容，从这里出发。
      </p>
      <div className="demo-document-tags">
        <span>Markdown</span>
        <span>图片</span>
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
  const duration = reduceMotion || !motionAllowed ? 0 : 0.18;

  const focusPreviewReturn = useCallback((node: HTMLButtonElement | null) => {
    // 等待退出动画结束、新操作真正挂载后再交接焦点。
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
    <div className="workspace-demo">
      <div className="demo-window-bar">
        <div className="window-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <span>
          <PanelLeft size={12} aria-hidden="true" /> Tpus 工作空间
        </span>
        <span className="demo-window-local">
          <span />
          交互演示
        </span>
      </div>
      <div className="demo-app">
        <aside className="demo-sidebar" aria-hidden="true">
          <div className="demo-space-avatar">
            T
            <span>
              我的工作空间
              <ChevronDown size={10} />
            </span>
          </div>
          <span className="demo-sidebar-label">工作空间</span>
          <span className="demo-sidebar-item active">
            <FolderOpen size={13} />
            内容库
          </span>
          <span className="demo-sidebar-item">
            <Library size={13} />
            知识库
          </span>
          <span className="demo-sidebar-item">
            <Sparkles size={13} />
            AI 创作
          </span>
          <span className="demo-sidebar-label sidebar-label-second">
            发布与管理
          </span>
          <span className="demo-sidebar-item">
            <Workflow size={13} />
            发布工作流
          </span>
          <span className="demo-sidebar-item">
            <BookOpen size={13} />
            账号管理
          </span>
          <span className="demo-sidebar-bottom">
            <Settings2 size={12} />
            偏好设置
          </span>
        </aside>
        <div className="demo-editor-shell">
          <div className="demo-editor-top">
            <span>
              我的内容 <span aria-hidden="true">/</span> 创作笔记
            </span>
            <div aria-hidden="true">
              <Search size={13} />
              <MoreHorizontal size={14} />
            </div>
          </div>
          <div
            ref={tabsRef}
            className="demo-tabs"
            role="tablist"
            aria-label="内容类型"
          >
            {contentKinds.map((kind, index) => (
              <button
                type="button"
                role="tab"
                key={kind.label}
                id={`${id}-tab-${index}`}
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
            className="demo-content-panel"
          >
            <AnimatePresence initial={false} mode="wait">
              {preview ? (
                <m.div
                  key="workflow"
                  className="demo-flow-preview"
                  initial={duration ? { opacity: 0 } : false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration }}
                >
                  <div className="demo-preview-symbol">
                    <Workflow size={26} strokeWidth={1.4} aria-hidden="true" />
                  </div>
                  <span className="demo-document-meta">发布流程预览</span>
                  <p className="demo-flow-title">
                    内容就绪。
                    <br />
                    下一步，有迹可循。
                  </p>
                  <ol>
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
                    className="demo-back"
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
                  initial={duration ? { opacity: 0, x: 6 } : false}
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
        <aside className="demo-publish-panel" aria-label="演示发布目标">
          <div className="demo-publish-title">
            <span>内容去向</span>
            <ArrowUpRightIcon />
          </div>
          <p>
            一个内容，
            <br />
            连接不同的读者。
          </p>
          <div className="demo-channel-list">
            {channels.map((channel) => (
              <m.button
                type="button"
                key={channel.id}
                className="demo-channel"
                aria-pressed={selectedChannels.includes(channel.id)}
                onClick={() => toggleChannel(channel.id)}
                whileTap={duration ? { scale: 0.97 } : undefined}
              >
                <span
                  className={`channel-icon ${channel.className}`}
                  aria-hidden="true"
                >
                  <channel.icon size={13} strokeWidth={1.7} />
                </span>
                <span>{channel.label}</span>
                <span className="channel-check" aria-hidden="true">
                  {selectedChannels.includes(channel.id) && <Check size={10} />}
                </span>
              </m.button>
            ))}
          </div>
          <div className="demo-publish-note">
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
            className="demo-preview-button"
            onClick={openPreview}
            disabled={selectedChannels.length === 0 || preview}
            whileHover={duration ? { y: -1 } : undefined}
            whileTap={duration ? { scale: 0.97 } : undefined}
          >
            预览发布流程
            <ArrowRight size={12} aria-hidden="true" />
          </m.button>
          {selectedChannels.length === 0 && (
            <span className="demo-selection-hint" role="status">
              请先选择一个目标平台
            </span>
          )}
        </aside>
      </div>
    </div>
  );
}

function ArrowUpRightIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 12 12 4M4 4h8v8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
