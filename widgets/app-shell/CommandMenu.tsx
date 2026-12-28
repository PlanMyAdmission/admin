'use client';

import {
  MessageCircle,
  Search,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';

import { LEAD_STATUS_LABELS, leadHref } from '@/entities/lead';
import { ASSISTANT_NAME, useCeronica } from '@/features/ceronica';
import { useModifierKey } from '@/shared/lib/use-modifier-key';
import { useDialog } from '@/shared/ui/overlay/use-dialog';
import styles from './CommandMenu.module.css';
import { navGroups } from './nav';
import { useLeadSearch } from './use-lead-search';

type Item = {
  id: string;
  label: string;
  Icon: LucideIcon;
  hint?: string;
  shortcut?: string;
  href?: string;
};

const ASK = 'ask';

export function CommandMenu({
  admin,
  assistant,
  onClose,
}: {
  admin: boolean;
  assistant: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const dialogRef = useDialog(true, false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const modifier = useModifierKey();
  const { openCeronica } = useCeronica();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const search = useLeadSearch(query, !admin);

  useLayoutEffect(() => {
    inputRef.current?.focus();
  }, []);

  const typed = query.trim().toLowerCase();
  const matching = (items: Item[]) =>
    items.filter(({ label }) => label.toLowerCase().includes(typed));

  const groups: { label: string; items: Item[] }[] = [
    {
      label: search.browsing ? 'Waiting for a first call' : 'Leads',
      items: search.leads.map((lead) => ({
        id: lead.id,
        label: lead.name,
        Icon: UserRound,
        hint: LEAD_STATUS_LABELS[lead.status],
        href: leadHref(lead.id),
      })),
    },
    {
      label: 'Pages',
      items: matching(
        navGroups(admin)
          .flatMap(({ entries }) => entries)
          .map(({ key, label, href, Icon }) => ({
            id: key,
            label,
            Icon,
            href,
          })),
      ),
    },
    {
      label: 'Actions',
      items: matching(
        assistant
          ? [
              {
                id: ASK,
                label: ASSISTANT_NAME,
                Icon: MessageCircle,
                shortcut: `${modifier}J`,
              },
            ]
          : [],
      ),
    },
  ].filter(({ items }) => items.length > 0);

  const flat = groups.flatMap(({ items }) => items);
  const selected = Math.min(active, flat.length - 1);
  const activeId = selected >= 0 ? `${listId}-${selected}` : undefined;

  useEffect(() => {
    if (activeId)
      document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  function choose(item: Item) {
    onClose();
    if (item.href) router.push(item.href);
    else openCeronica();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (flat.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((selected + step + flat.length) % flat.length);
      return;
    }
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (selected >= 0) choose(flat[selected]);
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
      event.preventDefault();
      onClose();
    }
  }

  const note = search.failed
    ? 'Could not search leads. Pages still work.'
    : search.pending && !search.browsing
      ? 'Searching leads…'
      : flat.length === 0
        ? search.tooShort
          ? 'Type at least 3 letters or digits to search leads.'
          : 'Nothing matches. Try a name, phone number or page.'
        : null;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="Search"
      tabIndex={-1}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.panel}>
        <div className={styles.field}>
          <Search className={styles.fieldIcon} size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            className={styles.input}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            aria-label="Search leads, pages and actions"
            placeholder="Search leads, pages and actions"
            autoComplete="off"
            spellCheck={false}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <kbd className={styles.key}>Esc</kbd>
        </div>

        <div
          className={styles.list}
          id={listId}
          role="listbox"
          aria-label="Results"
        >
          {groups.map((group) => (
            <div
              key={group.label}
              role="group"
              aria-label={group.label}
              className={styles.group}
            >
              <div className={styles.groupLabel} aria-hidden="true">
                {group.label}
              </div>
              {group.items.map((item) => {
                const at = flat.indexOf(item);
                const { Icon } = item;
                return (
                  <div
                    key={item.id}
                    id={`${listId}-${at}`}
                    role="option"
                    aria-selected={at === selected}
                    className={styles.option}
                    onPointerMove={() => {
                      if (at !== selected) setActive(at);
                    }}
                    onClick={() => choose(item)}
                  >
                    <Icon
                      className={styles.icon}
                      size={16}
                      aria-hidden="true"
                    />
                    <span className={styles.label}>{item.label}</span>
                    {item.hint && (
                      <span className={styles.hint}>{item.hint}</span>
                    )}
                    {item.shortcut && (
                      <kbd className={styles.key}>{item.shortcut}</kbd>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {note && <p className={styles.note}>{note}</p>}
        <p className={styles.srOnly} role="status">
          {typed && !search.pending
            ? `${flat.length} ${flat.length === 1 ? 'result' : 'results'}`
            : ''}
        </p>
      </div>
    </dialog>
  );
}
