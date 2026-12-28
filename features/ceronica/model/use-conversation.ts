'use client';

import { describePage } from '@duvi/page-surface/describe';
import { ChatClient, createConversation } from '@duvi/voice-client';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import type { CeronicaAction, CeronicaRedirect } from './types';

type Held = { content: string; resolve: (sent: boolean) => void };

export function useConversation({
  agentId,
  baseUrl,
  active,
  attended,
  onRedirect,
  onAction,
}: {
  agentId: string;
  baseUrl: string;
  active: boolean;
  attended: boolean;
  onRedirect: (redirect: CeronicaRedirect) => void;
  onAction: (action: CeronicaAction) => Promise<unknown>;
}) {
  const redirectRef = useRef(onRedirect);
  const actionRef = useRef(onAction);
  const heldRef = useRef<Held | null>(null);
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    redirectRef.current = onRedirect;
    actionRef.current = onAction;
  }, [onRedirect, onAction]);

  const { client, conversation } = useMemo(() => {
    const next = new ChatClient({
      agentId,
      baseUrl,
      describePage,
    });
    return { client: next, conversation: createConversation(next) };
  }, [agentId, baseUrl]);

  useEffect(() => {
    const release = (sent: boolean) => {
      const held = heldRef.current;
      if (!held) return;
      heldRef.current = null;
      setHolding(false);
      held.resolve(sent);
    };
    const offs = [
      client.on('redirect', (redirect) => redirectRef.current(redirect)),
      client.on('action', ({ id, action }) => {
        void actionRef
          .current(action)
          .catch((err: unknown) => ({
            ok: false,
            message:
              err instanceof Error
                ? err.message
                : 'Unable to do that on the page.',
          }))
          .then((result) => client.sendActionResult(id, result));
      }),
      client.on('status', (status) => {
        const held = heldRef.current;
        if (status === 'live' && held) release(conversation.send(held.content));
        if (status === 'failed') release(false);
      }),
    ];

    return () => {
      offs.forEach((off) => off());
      release(false);
      void client.disconnect();
    };
  }, [client, conversation]);

  useEffect(() => {
    if (active) void client.connect();
    else void client.disconnect();
  }, [client, active]);

  const resume = useCallback(() => {
    if (client.getState().status === 'ended') conversation.retry();
  }, [client, conversation]);

  useEffect(() => {
    if (!active || !attended) return;
    const onReturn = () => {
      if (document.visibilityState === 'visible') resume();
    };
    onReturn();
    document.addEventListener('visibilitychange', onReturn);
    window.addEventListener('focus', onReturn);
    return () => {
      document.removeEventListener('visibilitychange', onReturn);
      window.removeEventListener('focus', onReturn);
    };
  }, [active, attended, resume]);

  const send = useCallback(
    (content: string) => {
      if (client.getState().status === 'live') {
        return Promise.resolve(conversation.send(content));
      }
      return new Promise<boolean>((resolve) => {
        heldRef.current?.resolve(false);
        heldRef.current = { content, resolve };
        setHolding(true);
        resume();
      });
    },
    [client, conversation, resume],
  );

  const view = useSyncExternalStore(
    conversation.subscribe,
    conversation.getSnapshot,
    conversation.getSnapshot,
  );

  return {
    view,
    conversation,
    send,
    holding,
    canSend: view.phase === 'ready' || view.phase === 'ended' || holding,
  };
}
