'use client';

import {
  createThreadScroller,
  type Conversation,
  type ConversationView,
} from '@duvi/voice-client';
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

export function useThread({
  view,
  conversation,
  replyDots,
}: {
  view: ConversationView;
  conversation: Conversation;
  replyDots: boolean;
}) {
  const scroller = useMemo(
    () => createThreadScroller({ onLoadOlder: conversation.loadOlder }),
    [conversation],
  );

  const { turns, loadingOlder, activity } = view;

  const listRef = useCallback(
    (element: HTMLDivElement | null) => {
      if (element) scroller.attach({ list: element });
      else scroller.detach();
    },
    [scroller],
  );

  const latest = turns[turns.length - 1];
  const latestThought = latest?.thinking?.at(-1);
  const thinkingKey = latestThought
    ? `${latest?.thinking?.length}:${latestThought.text.length}:${latest?.thinkingMs ?? ''}`
    : '';
  const latestKey = latest
    ? `${latest.id}:${latest.content || latest.type}:${thinkingKey}:${replyDots}:${activity?.id}:${activity?.state}`
    : null;

  useLayoutEffect(() => {
    scroller.sync({
      latestKey,
      loadingOlder,
      hasMore: view.hasMore,
      historyError: view.historyError,
      ready: view.phase === 'ready',
    });
  });

  const { unread } = useSyncExternalStore(
    scroller.subscribe,
    scroller.getSnapshot,
    scroller.getSnapshot,
  );

  return {
    listRef,
    loadOlder: scroller.loadOlder,
    unread,
    scrollToLatest: scroller.scrollToLatest,
  };
}
