'use client';

import { Check, ChevronRight, Minus, X, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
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

function summaryOf(tools: AgentTool[]): {
  state: AgentTool['state'];
  label: string | null;
} {
  const last = tools[tools.length - 1];
  const state =
    (['running', 'ok'] as const).find((value) =>
      tools.some((tool) => tool.state === value),
    ) ?? last.state;

  if (!tools.some((tool) => tool.source === 'http')) {
    return { state, label: last.label ?? last.name };
  }
  if (state === 'running') return { state, label: "Checking PMA's data" };
  if (state === 'ok') return { state, label: "Checked PMA's data" };
  return { state, label: "Couldn't check PMA's data" };
}

export function ToolTrail({ tools }: { tools: AgentTool[] }) {
  const [open, setOpen] = useState(false);
  if (tools.length === 0) return null;

  const { state, label } = summaryOf(tools);

  return (
    <div className={styles.trail}>
      <button
        aria-expanded={open}
        className={styles.toggle}
        data-state={state}
        onClick={() => setOpen(!open)}
        type="button"
      >
        <StepMark state={state} />
        <span className={styles.label}>{label}</span>
        <ChevronRight aria-hidden className={styles.caret} />
      </button>
      {open && (
        <div className={styles.steps}>
          {tools.map((tool) => (
            <span className={styles.step} data-state={tool.state} key={tool.id}>
              <StepMark state={tool.state} />
              <span className={styles.label}>{tool.label ?? tool.name}</span>
              {took(tool) && <span className={styles.took}>{took(tool)}</span>}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
