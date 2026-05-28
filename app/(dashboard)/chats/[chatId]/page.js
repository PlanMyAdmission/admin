"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Globe, Phone, Star } from "lucide-react";
import { chatService } from "@/services/chat.service";
import { useApi } from "@/lib/api";
import { fmtDateTime, fmtMs } from "@/lib/fmt";
import s from "./page.module.css";

const EVENT_TYPE_COLOR = {
  first_text_token: s.evtToken,
  first_audio_chunk: s.evtAudio,
  vdb_search: s.evtVdb,
  tool_call: s.evtTool,
};

function ChannelBadge({ channel }) {
  const isVoice = channel === "voice";
  return (
    <span className={`${s.badge} ${isVoice ? s.badgeVoice : s.badgeWeb}`}>
      {isVoice ? <Phone size={10} /> : <Globe size={10} />}
      {isVoice ? "Voice" : "Web"}
    </span>
  );
}

function RatingStars({ rating }) {
  if (rating == null) return null;
  return (
    <span className={s.ratingRow}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={14}
          className={n <= rating ? s.starFilled : s.starEmpty}
        />
      ))}
      <span className={s.ratingNum}>{rating}/5</span>
    </span>
  );
}

function messageContent(content) {
  if (content == null || content === "") return "[no content]";
  if (typeof content === "string") return content;
  return JSON.stringify(content, null, 2);
}

function chronological(messages) {
  return [...(messages ?? [])].reverse();
}

function PerfEventsTab({ chatId, svc, count }) {
  const [events, setEvents] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    (offsetId, prepend = false) => {
      setLoading(true);
      const body = { limit: 50 };
      if (offsetId) body.offset_id = offsetId;
      svc
        .getChatPerfEvents(chatId, body)
        .then((res) => {
          const d = res?.data;
          if (!d) return;
          const page = [...(d.perf_events ?? [])].reverse();
          setEvents((prev) => (prepend ? [...page, ...prev] : page));
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    },
    [chatId, svc],
  );

  useEffect(() => {
    const t = window.setTimeout(() => load(null, false), 0);
    return () => window.clearTimeout(t);
  }, [load]);

  if (loading && events.length === 0) {
    return (
      <div className={s.perfGrid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={s.perfSkeleton} />
        ))}
      </div>
    );
  }

  if (!loading && events.length === 0) {
    return <div className={s.empty}>No perf events recorded.</div>;
  }

  return (
    <div className={s.perfTable}>
      {hasMore && (
        <button
          className={s.loadOlderBtn}
          type="button"
          onClick={() => load(nextOffsetId, true)}
          disabled={loading}
        >
          {loading ? "Loading..." : "Load earlier events"}
        </button>
      )}
      <div className={s.tableWrap}>
        <table className={s.table}>
          <thead>
            <tr>
              <th>Event</th>
              <th>Duration</th>
              <th>Details</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td>
                  <span
                    className={`${s.evtBadge} ${EVENT_TYPE_COLOR[e.event_type] ?? ""}`}
                  >
                    {e.event_type}
                  </span>
                </td>
                <td className={s.durCell}>{fmtMs(e.duration_ms)}</td>
                <td className={s.payloadCell}>
                  {e.payload ? (
                    JSON.stringify(e.payload).slice(0, 120)
                  ) : (
                    <span className={s.dash}>—</span>
                  )}
                </td>
                <td className={s.timeCell}>{fmtDateTime(e.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function ChatDetailPage() {
  const { chatId } = useParams();
  const { apiFetch } = useApi();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("messages");

  const [detail, setDetail] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState("");
  const svc = useMemo(() => chatService(apiFetch), [apiFetch]);

  useEffect(() => {
    let active = true;
    svc
      .getChatDetail(chatId)
      .then((res) => {
        if (!active) return;
        if (res?.data) {
          setDetail(res.data);
          setError("");
        } else {
          setError(res?.message || "Unable to load chat details.");
        }
      })
      .catch(() => {
        if (active) setError("Unable to load chat details.");
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [chatId, svc]);

  const loadMessages = useCallback(
    (offsetId, prepend = false) => {
      setLoadingMsgs(true);
      setError("");
      const body = { limit: 50 };
      if (offsetId) body.offset_id = offsetId;
      svc
        .getChatMessages(chatId, body)
        .then((res) => {
          const d = res?.data;
          if (!d) {
            setError(res?.message || "Unable to load messages.");
            return;
          }
          const page = chronological(d.messages);
          setMessages((prev) => (prepend ? [...page, ...prev] : page));
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => setError("Unable to load messages."))
        .finally(() => setLoadingMsgs(false));
    },
    [chatId, svc],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => loadMessages(null, false), 0);
    return () => window.clearTimeout(timer);
  }, [loadMessages]);

  return (
    <div className={s.page}>
      {loadingDetail ? (
        <div className={s.detailSkeleton}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className={s.skeletonLine} />
          ))}
        </div>
      ) : detail ? (
        <>
          <div className={s.headerStrip}>
            <button
              className={s.backPill}
              onClick={() => router.push("/chats")}
            >
              <ArrowLeft size={13} />
              Sessions
            </button>
            <ChannelBadge channel={detail.channel} />
            <span className={s.headerMeta}>
              {fmtDateTime(detail.created_at)}
            </span>
            <span className={s.headerDot}>·</span>
            <span className={s.headerMeta}>
              {detail.message_count ?? 0} messages
            </span>
            {detail.perf_event_count > 0 && (
              <>
                <span className={s.headerDot}>·</span>
                <span className={s.headerMeta}>
                  {detail.perf_event_count} perf events
                </span>
              </>
            )}
            {detail.phone_number ? (
              <>
                <span className={s.headerDot}>·</span>
                <span className={s.headerMeta}>{detail.phone_number}</span>
              </>
            ) : null}
            {detail.rating != null ? (
              <>
                <span className={s.headerDot}>·</span>
                <RatingStars rating={detail.rating} />
              </>
            ) : null}
            {Object.entries(detail.user_info || {}).map(([k, v]) => (
              <React.Fragment key={k}>
                <span className={s.headerDot}>·</span>
                <span className={s.headerMeta}>
                  <span className={s.headerInfoKey}>{k}:</span> {String(v)}
                </span>
              </React.Fragment>
            ))}
          </div>

          <div className={s.tabs}>
            <button
              className={`${s.tab}${activeTab === "messages" ? " " + s.tabActive : ""}`}
              onClick={() => setActiveTab("messages")}
            >
              Messages ({detail.message_count ?? messages.length})
            </button>
            <button
              className={`${s.tab}${activeTab === "perf" ? " " + s.tabActive : ""}`}
              onClick={() => setActiveTab("perf")}
            >
              Perf Events ({detail.perf_event_count ?? 0})
            </button>
          </div>

          {detail.rating_comment && activeTab === "messages" && (
            <p className={s.commentText}>
              <span className={s.commentKicker}>Rating comment</span>
              {detail.rating_comment}
            </p>
          )}

          {activeTab === "messages" && (
            <div className={s.transcript}>
              {hasMore && (
                <button
                  className={s.loadOlderBtn}
                  type="button"
                  onClick={() => loadMessages(nextOffsetId, true)}
                  disabled={loadingMsgs}
                >
                  {loadingMsgs ? "Loading..." : "Load earlier messages"}
                </button>
              )}

              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`${s.bubble} ${m.role === "user" ? s.bubbleUser : s.bubbleAssistant}`}
                >
                  <div className={s.bubbleHeader}>
                    <span className={s.bubbleRole}>
                      {m.role === "user" ? "User" : "Assistant"}
                    </span>
                    <span className={s.bubbleTime}>
                      {fmtDateTime(m.created_at)}
                    </span>
                  </div>
                  <p className={s.bubbleContent}>{messageContent(m.content)}</p>
                </div>
              ))}

              {loadingMsgs &&
                [...Array(4)].map((_, i) => (
                  <div key={i} className={s.bubbleSkeleton} />
                ))}

              {!loadingMsgs && messages.length === 0 && (
                <div className={s.empty}>No messages yet.</div>
              )}
            </div>
          )}

          {activeTab === "perf" && (
            <PerfEventsTab
              chatId={chatId}
              svc={svc}
              count={detail.perf_event_count}
            />
          )}
        </>
      ) : (
        <div className={s.empty}>Chat not found.</div>
      )}

      {error && <div className={s.errorMsg}>{error}</div>}
    </div>
  );
}
