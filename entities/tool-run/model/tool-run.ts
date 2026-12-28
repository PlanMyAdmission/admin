import type { CursorPage } from '@/shared/api/cursor';

export const TOOLS = ['essay_review', 'university_match'] as const;

export type Tool = (typeof TOOLS)[number];

export const RUN_STATUSES = ['ready', 'running', 'failed', 'expired'] as const;

export type RunStatus = (typeof RUN_STATUSES)[number];

export const RUN_STATUS_LABELS: Record<RunStatus, string> = {
  ready: 'Ready',
  running: 'Running',
  failed: 'Failed',
  expired: 'Deleted',
};

export const MAX_TOTAL = 50;

export type ToolRun = {
  id: string;
  tool: Tool;
  status: RunStatus;
  title: string;
  overall: number | null;
  unlocked: boolean;
  lead_id: string | null;
  lead_name?: string | null;
  error_code: string | null;
  created_at: string;
  expires_at: string;
};

export type ToolRunPage = CursorPage & { runs: ToolRun[] };

export type RunDocument = {
  filename: string;
  mime_type: string;
  view_url: string;
  download_url: string;
};

type Excerpt = { quote: string };

export type EssayInput = {
  document_type: string;
  university?: string;
  programme?: string;
  text: string;
  words: number;
};

export type EssayResult = {
  headline: string;
  criteria: { key: string; label: string; score: number; reason: string }[];
  strengths: string[];
  fixes: {
    criterion: string;
    label: string;
    score: number;
    quote: string | null;
    suggestion: string;
  }[];
  line_comments: (Excerpt & { comment: string })[];
  generic_phrases: (Excerpt & { why: string })[];
  structure: { part: string; covers: string; suggestion: string }[];
};

export type MatchInput = {
  level: string;
  field: string;
  countries: string[];
  intake: string;
  marks: number;
  marks_scale: string;
  english_test?: string;
  english_score?: number;
  budget: string;
  about?: string;
};

export type Band = 'reach' | 'target' | 'safe';

export type MatchResult = {
  summary: string;
  counts: Record<Band, number>;
  matches: {
    band: Band;
    university: {
      id: string;
      slug: string;
      name: string;
      city: string | null;
      country: string;
    };
    tuition_usd: number | null;
    look_for: string;
    reason: string;
    check: string;
  }[];
};

type Detail<T extends Tool, Input, Result> = ToolRun & {
  tool: T;
  input: Input | null;
  result: Result | null;
  document: RunDocument | null;
};

export type EssayRun = Detail<'essay_review', EssayInput, EssayResult>;

export type MatchRun = Detail<'university_match', MatchInput, MatchResult>;

export type ToolRunDetail = EssayRun | MatchRun;

export const RUNS_PATH = '/tools/admin/runs';

export const RESULTS_HREF = '/results';

export function runHref(runId: string): string {
  return `${RESULTS_HREF}/${runId}`;
}

export function runOutcome({ status, overall }: ToolRun): string {
  if (status !== 'ready') return RUN_STATUS_LABELS[status];
  return overall === null ? 'Shortlist' : `${overall} / ${MAX_TOTAL}`;
}

export function documentHref(runId: string, download = false): string {
  return `/api/documents/${runId}${download ? '?download=1' : ''}`;
}
