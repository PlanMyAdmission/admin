'use client';

import type {
  ChatClientStatus,
  Conversation,
  ConversationView,
} from '@duvi/voice-client';
import { X } from 'lucide-react';

import { ASSISTANT_NAME } from '../model/name';
import { CeronicaConnecting } from './CeronicaConnecting';
import { Composer } from './Composer';
import { ConnectionLine } from './ConnectionLine';
import { Starters } from './Starters';
import { Thread } from './Thread';
import styles from './ceronica.module.css';

const LABEL: Record<Exclude<ChatClientStatus, 'live'>, string> = {
  idle: 'Starting',
  connecting: 'Connecting',
  reconnecting: 'Reconnecting',
  failed: 'Offline',
  ended: 'Paused',
};

export function CeronicaPanel({
  view,
  conversation,
  send,
  holding,
  canSend,
  onClose,
}: {
  view: ConversationView;
  conversation: Conversation;
  send: (content: string) => Promise<boolean>;
  holding: boolean;
  canSend: boolean;
  onClose: () => void;
}) {
  const { phase, status, error, turns } = view;
  const stalled = turns.length === 0 && !canSend;

  return (
    <section className={styles.panel} aria-label={ASSISTANT_NAME}>
      <header className={styles.head}>
        <span className={styles.headTitle}>{ASSISTANT_NAME}</span>
        {status !== 'live' && (
          <span className={styles.status} data-state={status}>
            {LABEL[status]}
          </span>
        )}
        <button
          className={styles.close}
          type="button"
          onClick={onClose}
          aria-label="Close chat"
        >
          <X size={18} />
        </button>
      </header>

      {stalled ? (
        <CeronicaConnecting
          phase={phase}
          reason={error}
          onRetry={conversation.retry}
        />
      ) : (
        <div className={styles.body}>
          <Thread
            conversation={conversation}
            placeholder={
              <Starters
                disabled={!canSend || view.responding}
                onPick={(question) => void send(question)}
              />
            }
            replyingLabel={`${ASSISTANT_NAME} is replying`}
            view={view}
          />
        </div>
      )}

      <Composer
        disabled={!canSend}
        label={`Message ${ASSISTANT_NAME}`}
        onSend={send}
        placeholder={ASSISTANT_NAME}
        status={
          !stalled && (
            <ConnectionLine
              holding={holding}
              offline="Unable to connect to the chat."
              onRetry={conversation.retry}
              view={view}
            />
          )
        }
      />
    </section>
  );
}
