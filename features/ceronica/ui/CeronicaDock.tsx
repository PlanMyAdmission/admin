'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';

import { useDialog } from '@/shared/ui/overlay/use-dialog';
import { useCeronica } from '../model/ceronica-context';
import { useCeronicaNavigate } from '../model/use-ceronica-navigate';
import { useConversation } from '../model/use-conversation';
import type { Assistant } from '../model/types';
import { usePageControl } from '../model/use-page-control';
import { CeronicaPanel } from './CeronicaPanel';
import styles from './ceronica.module.css';

const mobileQuery = '(max-width: 48rem)';

function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

function getMobile() {
  return window.matchMedia(mobileQuery).matches;
}

export function CeronicaDock({ assistant }: { assistant: Assistant }) {
  const { open, started, closeCeronica } = useCeronica();
  const mobile = useSyncExternalStore(subscribeMobile, getMobile, () => false);
  const dialogRef = useDialog(open && mobile, false);
  const dockRef = useRef<HTMLElement>(null);
  const wasOpen = useRef(open);
  const restoreFocus = useRef(true);
  const navigate = useCeronicaNavigate();
  const runAction = usePageControl();
  const { view, conversation, send, holding, canSend } = useConversation({
    agentId: assistant.agentId,
    baseUrl: assistant.baseUrl,
    active: started,
    attended: open,
    onRedirect: navigate,
    onAction: runAction,
  });

  useEffect(() => {
    if (open && !mobile)
      dockRef.current
        ?.querySelector<HTMLElement>(
          'textarea:not(:disabled), button[aria-label="Close chat"]',
        )
        ?.focus();
    if (!open && wasOpen.current && restoreFocus.current)
      document.getElementById('admin-assistant-toggle')?.focus();
    if (open) restoreFocus.current = true;
    wasOpen.current = open;
  }, [open, mobile]);

  useEffect(() => {
    if (!open || mobile) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      if (document.querySelector('dialog:modal')) return;
      event.preventDefault();
      closeCeronica();
    }
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('keydown', escape);
    };
  }, [open, mobile, closeCeronica]);

  const panel = (
    <CeronicaPanel
      canSend={canSend}
      conversation={conversation}
      holding={holding}
      onClose={closeCeronica}
      send={send}
      view={view}
    />
  );

  return (
    <aside
      ref={dockRef}
      id="admin-assistant-panel"
      role={open && !mobile ? 'dialog' : undefined}
      className={styles.dock}
      data-open={(open && !mobile) || undefined}
      data-ceronica-open={open || undefined}
      data-page-agent-ignore="true"
      aria-label="Ask PMA"
      aria-hidden={!open}
      inert={!open}
      onKeyDown={(event) => {
        if (!mobile && open && event.key === 'Escape') {
          event.stopPropagation();
          closeCeronica();
        }
      }}
    >
      {started && !mobile && panel}
      {mobile && (
        <dialog
          ref={dialogRef}
          className={styles.mobilePanel}
          tabIndex={-1}
          aria-label="Ask PMA"
          onCancel={(event) => {
            event.preventDefault();
            closeCeronica();
          }}
        >
          {started && panel}
        </dialog>
      )}
    </aside>
  );
}
