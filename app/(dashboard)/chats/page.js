"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { Globe, Phone, Star } from "lucide-react";
import { chatService } from "@/services/chat.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

const CHANNEL_OPTS = [
  { value: "", label: "All channels" },
  { value: "web", label: "Web" },
  { value: "voice", label: "Voice" },
];

function ChannelBadge({ channel }) {
  const isVoice = channel === "voice";
  return (
    <span className={`${s.badge} ${isVoice ? s.badgeVoice : s.badgeWeb}`}>
      {isVoice ? <Phone size={10} /> : <Globe size={10} />}
      {isVoice ? "Voice" : "Web"}
    </span>
  );
}

function RatingCell({ rating }) {
  if (rating == null) return <span className={s.muted}>—</span>;
  return (
    <span className={s.rating}>
      <Star size={11} />
      {rating}
    </span>
  );
}

function UserInfoCell({ userInfo }) {
  if (!userInfo || !Object.keys(userInfo).length)
    return <span className={s.muted}>—</span>;
  const first = Object.entries(userInfo)[0];
  return (
    <span className={s.userInfo} title={JSON.stringify(userInfo, null, 2)}>
      {String(first[1])}
    </span>
  );
}

function displayUser(chat) {
  const userInfo = chat?.user_info || {};
  return (
    [chat?.phone_number, userInfo.name, userInfo.phone, userInfo.email].find(
      (value) => String(value || "").trim(),
    ) || null
  );
}

export default function ChatsPage() {
  const { apiFetch } = useApi();
  const router = useRouter();
  const [channel, setChannel] = useState("");
  const [chats, setChats] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef(null);

  const load = useCallback(
    (ch, offsetId, append = false) => {
      setLoading(true);
      const body = { limit: 25 };
      if (ch) body.channel = ch;
      if (offsetId) body.offset_id = offsetId;
      chatService(apiFetch)
        .listChats(body)
        .then((res) => {
          const d = res?.data;
          if (!d) return;
          setChats((prev) => (append ? [...prev, ...d.chats] : d.chats));
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    },
    [apiFetch],
  );

  useEffect(() => {
    setChats([]);
    setHasMore(false);
    setNextOffsetId(null);
    load(channel, null, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel]);

  const handleIntersect = useCallback(
    (entries) => {
      if (entries[0]?.isIntersecting && hasMore && !loading) {
        load(channel, nextOffsetId, true);
      }
    },
    [hasMore, loading, channel, nextOffsetId, load],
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
      <div className={s.controls}>
        <select
          className={s.select}
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
        >
          {CHANNEL_OPTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className={s.tableCard}>
        <div className={s.tableScroll}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Last Active</th>
                <th>Channel</th>
                <th>Messages</th>
                <th>Rating</th>
                <th>User</th>
              </tr>
            </thead>
            <tbody>
              {chats.map((c) => (
                <tr
                  key={c.id}
                  className={s.clickableRow}
                  onClick={() => router.push(`/chats/${c.id}`)}
                >
                  <td className={s.dateCell}>
                    {fmtDateTime(c.updated_at ?? c.created_at)}
                  </td>
                  <td>
                    <ChannelBadge channel={c.channel} />
                  </td>
                  <td className={s.numCell}>{c.user_message_count}</td>
                  <td>
                    <RatingCell rating={c.rating} />
                  </td>
                  <td className={s.userCell}>
                    {displayUser(c) ?? <UserInfoCell userInfo={c.user_info} />}
                  </td>
                </tr>
              ))}
              {!loading && chats.length === 0 && (
                <tr>
                  <td colSpan={5} className={s.empty}>
                    No chats found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {loading && (
          <div className={s.loadingMore}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className={s.skeletonRow}>
                <div className={s.skeletonCell} style={{ width: "120px" }} />
                <div className={s.skeletonCell} style={{ width: "60px" }} />
                <div className={s.skeletonCell} style={{ width: "40px" }} />
                <div className={s.skeletonCell} style={{ width: "40px" }} />
                <div className={s.skeletonCell} style={{ flex: 1 }} />
              </div>
            ))}
          </div>
        )}
      </div>

      <div ref={sentinelRef} />
    </div>
  );
}
