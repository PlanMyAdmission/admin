"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Globe, Phone, Star } from "lucide-react";
import { chatService } from "@/services/chat.service";
import { useApi } from "@/lib/api";
import { fmtDateTime, fmtMs } from "@/lib/fmt";
import s from "./page.module.css";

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

function UserInfoTable({ userInfo }) {
  if (!userInfo || !Object.keys(userInfo).length) return null;
  return (
    <div className={s.userInfoTable}>
      {Object.entries(userInfo).map(([k, v]) => (
        <div key={k} className={s.userInfoRow}>
          <span className={s.userInfoKey}>{k}</span>
          <span className={s.userInfoVal}>{String(v)}</span>
        </div>
      ))}
    </div>
  );
}

function SessionsStrip({ sessions }) {
  if (!sessions?.length) return null;
  return (
    <div className={s.sessionsCard}>
      <div className={s.sectionLabel}>Connections</div>
      <div className={s.sessionsList}>
        {sessions.map((s_) => (
          <div key={s_.id} className={s.sessionItem}>
            <ChannelBadge channel={s_.channel} />
            <span className={s.sessionTime}>
              {fmtDateTime(s_.connected_at)}
            </span>
            {s_.duration_ms != null && (
              <span className={s.sessionDuration}>{fmtMs(s_.duration_ms)}</span>
            )}
            <span className={s.sessionMsgs}>{s_.messages_sent} msg</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ChatDetailPage() {
  const { chatId } = useParams();
  const { apiFetch } = useApi();
  const router = useRouter();

  const [detail, setDetail] = useState(null);
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const sentinelRef = useRef(null);
  const svc = chatService(apiFetch);

  useEffect(() => {
    svc
      .getChatDetail(chatId)
      .then((res) => {
        if (res?.data) setDetail(res.data);
      })
      .catch(() => {})
      .finally(() => setLoadingDetail(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId]);

  const loadMessages = useCallback(
    (offsetId, append = false) => {
      setLoadingMsgs(true);
      const body = { limit: 50 };
      if (offsetId) body.offset_id = offsetId;
      svc
        .getChatMessages(chatId, body)
        .then((res) => {
          const d = res?.data;
          if (!d) return;
          setMessages((prev) =>
            append ? [...prev, ...d.messages] : d.messages,
          );
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => {})
        .finally(() => setLoadingMsgs(false));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chatId],
  );

  useEffect(() => {
    loadMessages(null, false);
  }, [loadMessages]);

  const handleIntersect = useCallback(
    (entries) => {
      if (entries[0]?.isIntersecting && hasMore && !loadingMsgs) {
        loadMessages(nextOffsetId, true);
      }
    },
    [hasMore, loadingMsgs, nextOffsetId, loadMessages],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div className={s.page}>
      <div className={s.backRow}>
        <button className={s.backBtn} onClick={() => router.push("/chats")}>
          <ArrowLeft size={15} />
          Chats
        </button>
      </div>

      {loadingDetail ? (
        <div className={s.detailSkeleton}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className={s.skeletonLine} />
          ))}
        </div>
      ) : detail ? (
        <>
          <div className={s.metaCard}>
            <div className={s.metaGrid}>
              <div className={s.metaItem}>
                <span className={s.metaLabel}>Started</span>
                <span className={s.metaVal}>
                  {fmtDateTime(detail.created_at)}
                </span>
              </div>
              <div className={s.metaItem}>
                <span className={s.metaLabel}>Channel</span>
                <ChannelBadge channel={detail.channel} />
              </div>
              {detail.phone_number && (
                <div className={s.metaItem}>
                  <span className={s.metaLabel}>Phone</span>
                  <span className={s.metaVal}>{detail.phone_number}</span>
                </div>
              )}
              <div className={s.metaItem}>
                <span className={s.metaLabel}>Messages</span>
                <span className={s.metaVal}>{detail.message_count}</span>
              </div>
              {detail.rating != null && (
                <div className={s.metaItem}>
                  <span className={s.metaLabel}>Rating</span>
                  <RatingStars rating={detail.rating} />
                </div>
              )}
              {detail.rating_comment && (
                <div className={`${s.metaItem} ${s.metaItemFull}`}>
                  <span className={s.metaLabel}>Comment</span>
                  <span className={s.metaVal}>{detail.rating_comment}</span>
                </div>
              )}
            </div>
            <UserInfoTable userInfo={detail.user_info} />
          </div>

          <SessionsStrip sessions={detail.ws_sessions} />
        </>
      ) : (
        <div className={s.empty}>Chat not found.</div>
      )}

      <div className={s.sectionLabel}>Transcript</div>

      <div className={s.transcript}>
        {messages.map((m) => (
          <div
            key={m.id}
            className={`${s.bubble} ${m.role === "user" ? s.bubbleUser : s.bubbleAssistant}`}
          >
            <span className={s.bubbleRole}>
              {m.role === "user" ? "User" : "Assistant"}
            </span>
            <p className={s.bubbleContent}>{m.content}</p>
            <span className={s.bubbleTime}>{fmtDateTime(m.created_at)}</span>
          </div>
        ))}

        {loadingMsgs &&
          [...Array(4)].map((_, i) => (
            <div key={i} className={s.bubbleSkeleton} />
          ))}

        {!loadingMsgs && messages.length === 0 && (
          <div className={s.empty}>No messages.</div>
        )}
      </div>

      <div ref={sentinelRef} />
    </div>
  );
}
