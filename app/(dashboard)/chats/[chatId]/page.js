"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Globe, Phone, Star } from "lucide-react";
import { chatService } from "@/services/chat.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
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

function MetaPill({ label, value, mono = false }) {
  return (
    <div className={s.metaPill}>
      <span className={s.metaLabel}>{label}</span>
      <span className={`${s.metaVal} ${mono ? s.metaMono : ""}`.trim()}>
        {value}
      </span>
    </div>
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
            <button className={`${s.tab} ${s.tabActive}`}>
              Messages ({detail.message_count ?? messages.length})
            </button>
          </div>

          {detail.rating_comment && (
            <p className={s.commentText}>
              <span className={s.commentKicker}>Rating comment</span>
              {detail.rating_comment}
            </p>
          )}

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
        </>
      ) : (
        <div className={s.empty}>Chat not found.</div>
      )}

      {error && <div className={s.errorMsg}>{error}</div>}
    </div>
  );
}
