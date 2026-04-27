"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { ArrowLeft, Phone, MessageSquare, Star } from "lucide-react";
import { analyticsService } from "@/services/analytics.service";
import { useApi } from "@/lib/api";
import s from "./page.module.css";

function Tab({ active, onClick, children }) {
  return (
    <button
      className={`${s.tab}${active ? " " + s.tabActive : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

function Bubble({ message: m }) {
  const isUser = m.role === "user";
  return (
    <div
      className={`${s.bubbleRow} ${isUser ? s.bubbleRowUser : s.bubbleRowAgent}`}
    >
      <div className={`${s.bubble} ${isUser ? s.bubbleUser : s.bubbleAgent}`}>
        <div className={s.bubbleRole}>{m.role}</div>
        <div className={s.bubbleContent}>
          {m.content ?? <em className={s.muted}>[no content]</em>}
        </div>
        {m.tokens != null && (
          <div className={s.bubbleMeta}>{m.tokens} tokens</div>
        )}
      </div>
    </div>
  );
}

export default function ChatDetailPage() {
  const { chatId } = useParams();
  const searchParams = useSearchParams();
  const agentId = searchParams.get("agent");
  const router = useRouter();
  const { apiFetch } = useApi();

  const [detail, setDetail] = useState(null);
  const [messages, setMessages] = useState([]);
  const [perfEvents, setPerfEvents] = useState([]);
  const [tab, setTab] = useState("messages");
  const [loading, setLoading] = useState(true);
  const [hasMoreMsgs, setHasMoreMsgs] = useState(false);
  const [nextMsgOffset, setNextMsgOffset] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (!agentId || !chatId) return;
    const svc = analyticsService(apiFetch);
    const fetchAll = () => {
      setLoading(true);
      Promise.all([
        svc.chatDetail(agentId, chatId),
        svc.chatMessages(agentId, chatId, { limit: 100 }),
        svc.chatPerfEvents(agentId, chatId, { limit: 100 }),
      ])
        .then(([detailRes, msgsRes, perfRes]) => {
          setDetail(detailRes?.data ?? null);
          const md = msgsRes?.data;
          if (md) {
            setMessages(md.messages ?? []);
            setHasMoreMsgs(md.has_more);
            setNextMsgOffset(md.next_offset_id);
          }
          const pd = perfRes?.data;
          if (pd) setPerfEvents(pd.perf_events ?? []);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    };
    fetchAll();
  }, [agentId, chatId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadOlderMessages = () => {
    if (!nextMsgOffset) return;
    setLoadingMore(true);
    analyticsService(apiFetch)
      .chatMessages(agentId, chatId, { offset_id: nextMsgOffset, limit: 100 })
      .then((res) => {
        const d = res?.data;
        if (!d) return;
        setMessages((prev) => [...(d.messages ?? []), ...prev]);
        setHasMoreMsgs(d.has_more);
        setNextMsgOffset(d.next_offset_id);
      })
      .catch(() => {})
      .finally(() => setLoadingMore(false));
  };

  if (!agentId) {
    return (
      <div className={s.page}>
        <p className={s.errorMsg}>
          Missing agent context — go back to Sessions.
        </p>
      </div>
    );
  }

  const ch = detail?.channel;

  return (
    <div className={s.page}>
      <div className={s.header}>
        <button className={s.backBtn} onClick={() => router.back()}>
          <ArrowLeft size={15} />
          Sessions
        </button>
        {detail && (
          <div className={s.meta}>
            <span
              className={`${s.badge} ${ch === "voice" ? s.badgeVoice : s.badgeWeb}`}
            >
              {ch === "voice" ? (
                <Phone size={10} />
              ) : (
                <MessageSquare size={10} />
              )}
              {ch}
            </span>
            <span className={s.metaItem}>
              {new Date(detail.created_at).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
            <span className={s.metaItem}>{detail.message_count} messages</span>
            {detail.rating != null && (
              <span className={s.metaRating}>
                <Star size={12} fill="#fbbf24" stroke="#fbbf24" />
                {detail.rating}/5
                {detail.rating_comment && (
                  <span className={s.ratingComment}>
                    &ldquo;{detail.rating_comment}&rdquo;
                  </span>
                )}
              </span>
            )}
            {detail.phone_number && (
              <span className={s.metaItem}>{detail.phone_number}</span>
            )}
          </div>
        )}
      </div>

      <div className={s.tabs}>
        <Tab active={tab === "messages"} onClick={() => setTab("messages")}>
          Messages {messages.length > 0 ? `(${messages.length})` : ""}
        </Tab>
        <Tab active={tab === "perf"} onClick={() => setTab("perf")}>
          Perf Events {perfEvents.length > 0 ? `(${perfEvents.length})` : ""}
        </Tab>
        {(detail?.events?.length ?? 0) > 0 && (
          <Tab active={tab === "events"} onClick={() => setTab("events")}>
            Chat Events ({detail.events.length})
          </Tab>
        )}
      </div>

      {tab === "messages" && (
        <div className={s.messagesPanel}>
          {loading ? (
            <div className={s.skeletonList}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className={`${s.bubbleRow} ${i % 2 === 0 ? s.bubbleRowUser : s.bubbleRowAgent}`}
                >
                  <div
                    className={s.skeleton}
                    style={{ width: i % 2 === 0 ? 200 : 300, height: 52 }}
                  />
                </div>
              ))}
            </div>
          ) : (
            <>
              {hasMoreMsgs && (
                <div className={s.loadOlderWrap}>
                  <button
                    className={s.loadOlderBtn}
                    onClick={loadOlderMessages}
                    disabled={loadingMore}
                  >
                    {loadingMore ? "Loading…" : "↑ Load older messages"}
                  </button>
                </div>
              )}
              <div className={s.messagesList}>
                {messages.length === 0 ? (
                  <p className={s.empty}>No messages</p>
                ) : (
                  messages.map((m) => <Bubble key={m.id} message={m} />)
                )}
              </div>
            </>
          )}
        </div>
      )}

      {tab === "perf" && (
        <div className={s.tableCard}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Event Type</th>
                <th>Duration</th>
                <th>Payload</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {perfEvents.length === 0 ? (
                <tr>
                  <td colSpan={4} className={s.empty}>
                    No perf events
                  </td>
                </tr>
              ) : (
                perfEvents.map((e) => (
                  <tr key={e.id}>
                    <td>
                      <span className={s.eventTag}>{e.event_type}</span>
                    </td>
                    <td>
                      {e.duration_ms != null ? `${e.duration_ms}ms` : "—"}
                    </td>
                    <td>
                      {e.payload ? (
                        <pre className={s.pre}>
                          {JSON.stringify(e.payload, null, 2)}
                        </pre>
                      ) : (
                        <span className={s.muted}>—</span>
                      )}
                    </td>
                    <td className={s.muted}>
                      {new Date(e.created_at).toLocaleTimeString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === "events" && (
        <div className={s.tableCard}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Type</th>
                <th>Payload</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {(detail?.events ?? []).map((e) => (
                <tr key={e.id}>
                  <td>
                    <span className={s.eventTag}>{e.type}</span>
                  </td>
                  <td>
                    {e.payload ? (
                      <pre className={s.pre}>
                        {JSON.stringify(e.payload, null, 2)}
                      </pre>
                    ) : (
                      <span className={s.muted}>—</span>
                    )}
                  </td>
                  <td className={s.muted}>
                    {new Date(e.created_at).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
