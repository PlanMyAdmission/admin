import { Check, Minus, X, type LucideIcon } from 'lucide-react';
import type { AgentTool } from '@duvi/voice-client';

import { Spinner } from './Spinner';
import styles from './ToolTrail.module.css';

const STEP_MARKS: Record<AgentTool['state'], LucideIcon> = {
  running: Minus,
  ok: Check,
  error: X,
  cancelled: Minus,
};

function StepMark({ state }: { state: AgentTool['state'] }) {
  if (state === 'running') return <Spinner />;

  const Icon = STEP_MARKS[state];
  return <Icon className={styles.stepMark} />;
}

function took(tool: AgentTool): string | null {
  if (tool.durationMs === null) return null;
  return tool.durationMs < 1000
    ? `${tool.durationMs}ms`
    : `${(tool.durationMs / 1000).toFixed(1)}s`;
}

export function ToolTrail({ tools }: { tools: AgentTool[] }) {
  if (tools.length === 0) return null;

  return (
    <div className={styles.trail}>
      {tools.map((tool) => (
        <span className={styles.step} data-state={tool.state} key={tool.id}>
          <StepMark state={tool.state} />
          <span className={styles.label}>{tool.label ?? tool.name}</span>
          {took(tool) && <span className={styles.took}>{took(tool)}</span>}
        </span>
      ))}
    </div>
  );
}
