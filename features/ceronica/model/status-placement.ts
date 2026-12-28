import type { ChatClientMessage } from '@duvi/voice-client';

export function statusPlacement(turns: ChatClientMessage[]) {
  let latestUserIndex = -1;
  for (let index = turns.length - 1; index >= 0; index -= 1) {
    if (turns[index]?.role === 'user') {
      latestUserIndex = index;
      break;
    }
  }

  const reply = turns[latestUserIndex + 1];
  const inReply =
    latestUserIndex >= 0 &&
    reply?.role === 'assistant' &&
    Boolean(reply.thinking?.length);

  return {
    latestUserIndex,
    statusIndex: inReply ? latestUserIndex + 1 : latestUserIndex,
    statusInReply: inReply,
  };
}
