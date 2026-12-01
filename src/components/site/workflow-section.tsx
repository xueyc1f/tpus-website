'use client';

import { useState } from 'react';
import * as m from 'motion/react-m';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCheck,
  CircleDot,
  Code2,
  FileText,
  Link2,
  MousePointer2,
  Play,
  ScanLine,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { site, workflowSteps } from '@/lib/site-content';
import { useMotionPreferences } from './motion-provider';
import layoutStyles from './workflow.module.css';
import sceneStyles from './workflow-scenes.module.css';

const styles = { ...layoutStyles, ...sceneStyles };

function RecordingScene() {
  return (
    <div className={styles.recordingScene}>
      <div className={styles.browserToolbar}>
        <div>
          <i />
          <i />
          <i />
        </div>
        <span>
          <ShieldCheck size={11} aria-hidden="true" />
          受管理的浏览器
        </span>
        <span className={styles.recordingPill}>
          <span />
          录制流程
        </span>
      </div>
      <div className={styles.recordingBody}>
        <p className={styles.visualEyebrow}>浏览器工作流示意</p>
        <h3>先把流程走一遍。</h3>
        <div className={styles.recordingField}>
          <span>文章标题</span>
          <strong>把灵感写进日常</strong>
        </div>
        <div className={styles.recordingField}>
          <span>正文内容</span>
          <div className={styles.textLines}>
            <i />
            <i />
            <i />
          </div>
        </div>
        <div className={styles.recordingAction}>
          <span>确认提交边界</span>
          <ArrowRight size={13} aria-hidden="true" />
        </div>
        <div className={`record-pointer ${styles.recordPointer}`}>
          <MousePointer2 size={22} strokeWidth={1.5} aria-hidden="true" />
          <span>记录你的操作</span>
        </div>
      </div>
      <div className={styles.recordedAction}>
        <span>
          <CircleDot size={13} aria-hidden="true" />
          操作被整理成步骤
        </span>
        <span>
          可视化脚本 <ArrowUpRight size={12} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

function ReplayScene() {
  return (
    <div className={styles.replayScene}>
      <div className={styles.sceneTopline}>
        <span>
          <Code2 size={14} aria-hidden="true" />
          我的发布工作流
        </span>
        <span className={styles.sceneType}>脚本示意</span>
      </div>
      <div className={styles.scriptTitle}>
        <span className={styles.scriptIcon}>
          <SlidersHorizontal size={24} strokeWidth={1.4} aria-hidden="true" />
        </span>
        <h3>把变量留给下一次。</h3>
        <p>流程复用，内容常新。</p>
      </div>
      <div className={styles.variableRows}>
        {[
          { key: '标题', value: '{{ title }}' },
          { key: '正文', value: '{{ content }}' },
          { key: '封面', value: '{{ cover }}' },
        ].map((row) => (
          <div
            className={`workflow-variable ${styles.variableRow}`}
            key={row.key}
          >
            <span>{row.key}</span>
            <code>{row.value}</code>
            <Check size={13} aria-hidden="true" />
          </div>
        ))}
      </div>
      <div className={styles.replaySummary}>
        <FileText size={14} aria-hidden="true" />
        <span>选好内容</span>
        <ArrowRight size={13} aria-hidden="true" />
        <Play size={13} aria-hidden="true" />
        <span>复用适用脚本</span>
      </div>
    </div>
  );
}

function EvidenceScene() {
  return (
    <div className={styles.evidenceScene}>
      <div className={styles.sceneTopline}>
        <span>
          <ScanLine size={14} aria-hidden="true" />
          发布结果核验
        </span>
        <span className={styles.sceneType}>状态示意</span>
      </div>
      <div className={styles.evidenceHeading}>
        <span>
          <ShieldCheck size={26} strokeWidth={1.3} aria-hidden="true" />
        </span>
        <h3>
          让结果，
          <br />
          有值得相信的依据。
        </h3>
      </div>
      <div className={styles.resultVerified}>
        <span className={styles.resultIcon}>
          <CheckCheck size={17} aria-hidden="true" />
        </span>
        <div>
          <strong>已确认发布</strong>
          <p>取得匹配的作品链接或平台回执</p>
        </div>
        <span className={styles.resultBadge}>有据可查</span>
      </div>
      <div className={styles.evidenceLink}>
        <Link2 size={12} aria-hidden="true" />
        <span>作品链接 / 平台回执</span>
        <Check size={12} aria-hidden="true" />
      </div>
      <div className={styles.resultPending}>
        <CircleDot size={15} aria-hidden="true" />
        <div>
          <strong>待核实</strong>
          <p>未取得足够证据，保留真实的不确定性。</p>
        </div>
      </div>
    </div>
  );
}

const scenes = [RecordingScene, ReplayScene, EvidenceScene];

export function WorkflowSection() {
  const [active, setActive] = useState(0);
  const { motionAllowed } = useMotionPreferences();

  return (
    <section
      id="workflow"
      className={`workflow-section ${styles.workflowSection}`}
      aria-labelledby="workflow-title"
    >
      <div className="site-container wrap">
        <div className={styles.workflowHeading}>
          <div>
            <p className="eyebrow">
              <span className="eyebrow-line" />
              让流程记住重复
            </p>
            <h2 id="workflow-title">可复用的发布流程</h2>
          </div>
          <p>
            在受管理的浏览器中录制一次操作。
            <br />
            下一次选择内容、账号和脚本，再检查执行结果。
            <br />
            <span>执行结束后，系统继续核对发布凭据。</span>
          </p>
        </div>
        <div className={styles.workflowStage}>
          <div className={styles.workflowSteps}>
            <div className={styles.stepProgress} aria-hidden="true">
              <span className="workflow-progress-fill" />
            </div>
            <ol aria-label="发布工作流步骤">
              {workflowSteps.map((step, index) => (
                <li
                  key={step.id}
                  className={active === index ? styles.stepActive : ''}
                >
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    aria-pressed={active === index}
                    aria-controls="workflow-visual"
                    aria-label={`查看第 ${index + 1} 步：${step.title}`}
                  >
                    <span className={styles.stepNumber}>0{index + 1}</span>
                    <span>
                      <strong>{step.title}</strong>
                      <span className={styles.stepDescription}>
                        {step.description}
                      </span>
                    </span>
                    <ArrowUpRight size={15} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ol>
            <a
              className={`text-link ${styles.workflowGuide}`}
              href={site.publishingGuideUrl}
              target="_blank"
              rel="noreferrer"
            >
              了解第一次发布 <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
          <div className={styles.workflowVisualWrap}>
            <div
              className={styles.workflowVisual}
              id="workflow-visual"
              aria-label="三阶段发布流程演示"
            >
              <div className={styles.sceneAmbient} aria-hidden="true" />
              <m.div
                key={active}
                className={styles.scenePanel}
                initial={false}
                animate={{ opacity: 1 }}
                transition={{ duration: motionAllowed ? 0.15 : 0 }}
              >
                {(() => {
                  const ActiveScene = scenes[active];
                  return <ActiveScene />;
                })()}
              </m.div>
              <div className={styles.workflowSceneCounter} aria-hidden="true">
                <span>0{active + 1}</span> / 03
              </div>
            </div>
            <p className={styles.workflowFootnote}>
              发布需要有效账号和适用于当前页面的脚本。平台目录不等于已验证的发布能力。
            </p>
          </div>
        </div>
        <div className={styles.workflowBottom}>
          <span>
            <ShieldCheck size={14} aria-hidden="true" />
            执行完成与发布成功分开记录。
          </span>
          <a href="#intelligence">
            查看知识库与 AI <ArrowDown size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
