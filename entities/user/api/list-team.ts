import 'server-only';

import { cursorQuery } from '@/shared/api/cursor';
import { callAsViewer } from '@/shared/api/session-call';
import { TEAM_PATH, type TeamPage } from '../model/staff';

export function listTeam(params: {
  q?: string;
  role?: string;
}): Promise<TeamPage> {
  return callAsViewer<TeamPage>(`${TEAM_PATH}${cursorQuery({ params })}`);
}
