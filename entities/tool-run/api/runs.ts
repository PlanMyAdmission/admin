import 'server-only';

import { cache } from 'react';

import { cursorQuery } from '@/shared/api/cursor';
import { callAsViewer, findAsViewer } from '@/shared/api/session-call';
import {
  RUNS_PATH,
  type ToolRunDetail,
  type ToolRunPage,
} from '../model/tool-run';

export function listRuns(
  params: Record<string, string>,
  limit?: number,
): Promise<ToolRunPage> {
  return callAsViewer<ToolRunPage>(
    `${RUNS_PATH}${cursorQuery({ limit, params })}`,
  );
}

export const getRun = cache((runId: string) =>
  findAsViewer<ToolRunDetail>(`${RUNS_PATH}/${runId}`),
);
