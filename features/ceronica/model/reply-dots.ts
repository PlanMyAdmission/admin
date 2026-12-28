import type { ConversationView } from '@duvi/voice-client';

export function showsReplyDots(view: ConversationView): boolean {
  if (!view.responding) return false;
  if (view.tools.some((tool) => tool.state === 'running')) return false;
  return !view.turns.some(
    (turn) => turn.streaming && turn.thinking && turn.thinkingMs === undefined,
  );
}
