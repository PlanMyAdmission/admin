'use client';

import type { Conversation, ConversationView } from '@duvi/voice-client';
import { Fragment, type ReactNode } from 'react';

import { Markdown } from '@/shared/ui/data/Markdown';
import { Thinking } from '@/shared/ui/status/Thinking';
import { ToolTrail } from '@/shared/ui/status/ToolTrail';
import { useThread } from '../model/use-thread';
import { showsReplyDots } from '../model/reply-dots';
import { statusPlacement } from '../model/status-placement';
import { HistoryControl } from './HistoryControl';
import styles from './thread.module.css';

export function Thread({
  view,
  conversation,
  replyingLabel,
  placeholder,
}: {
  view: ConversationView;
  conversation: Conversation;
  replyingLabel: string;
  placeholder: ReactNode;
}) {
  const replyDots = showsReplyDots(view);
  const { listRef, loadOlder, unread, scrollToLatest } = useThread({
    view,
    conversation,
    replyDots,
  });

  const { turns, tools, responding } = view;
  const { latestUserIndex, statusIndex, statusInReply } =
    statusPlacement(turns);
  const streamingIndex = turns.findIndex((message) => message.streaming);

  const trail = tools.length > 0 ? <ToolTrail tools={tools} /> : null;
  const dots = replyDots && (
    <span aria-hidden="true" className={styles.typing}>
      <i />
      <i />
      <i />
    </span>
  );

  return (
    <div className={styles.thread}>
      <div className={styles.scroller} ref={listRef}>
        <div className={styles.turns}>
          <HistoryControl view={view} onLoad={loadOlder} />
          {turns.length === 0 && placeholder}

          {turns.map((message, index) => (
            <Fragment key={message.id}>
              <div
                className={styles.turn}
                data-message-id={message.id}
                data-role={message.role}
              >
                {message.role === 'assistant' ? (
                  <>
                    {message.thinking && (
                      <Thinking
                        active={message.thinkingMs === undefined}
                        durationMs={message.thinkingMs}
                        parts={message.thinking}
                      />
                    )}
                    {trail && statusInReply && index === statusIndex && (
                      <div role="status">{trail}</div>
                    )}
                    {message.content && <Markdown>{message.content}</Markdown>}
                    {index === streamingIndex && dots}
                  </>
                ) : (
                  <>
                    <div className={styles.bubble}>{message.content}</div>
                    {message.deliveryStatus && (
                      <span className={styles.delivery}>
                        {message.deliveryStatus}
                      </span>
                    )}
                  </>
                )}
              </div>
              {trail && !statusInReply && index === statusIndex && (
                <div
                  className={styles.turn}
                  data-role="assistant"
                  role="status"
                >
                  {trail}
                </div>
              )}
            </Fragment>
          ))}

          {trail && latestUserIndex === -1 && (
            <div className={styles.turn} data-role="assistant" role="status">
              {trail}
            </div>
          )}

          {dots && streamingIndex === -1 && (
            <div className={styles.turn} data-role="assistant">
              {dots}
            </div>
          )}
        </div>
      </div>

      <span className={styles.srOnly} role="status">
        {responding ? replyingLabel : ''}
      </span>

      {unread && (
        <button className={styles.jump} onClick={scrollToLatest} type="button">
          New messages
        </button>
      )}
    </div>
  );
}
