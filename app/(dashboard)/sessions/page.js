"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, Phone, ChevronRight } from "lucide-react";
import { analyticsService } from "@/services/analytics.service";
import { agentService } from "@/services/agent.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

function StarRating({ rating }) {
  if (!rating) return <span className={s.textMuted}>—</span>;
  return (
    <span className={s.stars}>
      {"★".repeat(rating)}
      <span className={s.starsEmpty}>{"★".repeat(5 - rating)}</span>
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

export default function SessionsPage() {
  const router = useRouter();
  const { apiFetch } = useApi();
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState("");
  const [channel, setChannel] = useState("");
  const [chats, setChats] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingAgents, setLoadingAgents] = useState(true);

  useEffect(() => {
    agentService(apiFetch)
      .list()
      .then((body) => {
        const items = body?.data?.agents ?? [];
        setAgents(items);
        if (items.length > 0) setAgentId(items[0].id);
      })
      .catch(() => {})
      .finally(() => setLoadingAgents(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const load = useCallback(
    (aid, ch, offsetId, append = false) => {
      if (!aid) return;
      setLoading(true);
      const body = { limit: 25 };
      if (ch) body.channel = ch;
      if (offsetId) body.offset_id = offsetId;
      analyticsService(apiFetch)
        .listChats(aid, body)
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
    if (!agentId) return;
    const fetchSessions = () => load(agentId, channel, null);
    fetchSessions();
  }, [agentId, channel, load]);

  return (
    <div className={s.page}>
      <div className={s.controls}>
        <select
          className={s.select}
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
          disabled={loadingAgents}
        >
          {loadingAgents ? (
            <option>Loading…</option>
          ) : (
            agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))
          )}
        </select>
        <select
          className={s.select}
          value={channel}
          onChange={(e) => setChannel(e.target.value)}
        >
          <option value="">All channels</option>
          <option value="web">Web</option>
          <option value="voice">Voice</option>
        </select>
      </div>

      <div className={s.tableCard}>
        <div className={s.tableScroll}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Channel</th>
                <th>Messages</th>
                <th>Rating</th>
                <th>User</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading && chats.length === 0 ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    {[130, 70, 40, 80, 150, 20].map((w, j) => (
                      <td key={j}>
                        <div className={s.skeleton} style={{ width: w }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : chats.length === 0 ? (
                <tr>
                  <td colSpan={6} className={s.empty}>
                    No sessions found
                  </td>
                </tr>
              ) : (
                chats.map((c) => (
                  <tr
                    key={c.id}
                    className={s.row}
                    onClick={() =>
                      router.push(`/sessions/${c.id}?agent=${agentId}`)
                    }
                  >
                    <td className={s.dateCell}>
                      {fmtDateTime(c.created_at, {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td>
                      <span
                        className={`${s.badge} ${c.channel === "voice" ? s.badgeVoice : s.badgeWeb}`}
                      >
                        {c.channel === "voice" ? (
                          <Phone size={10} />
                        ) : (
                          <MessageSquare size={10} />
                        )}
                        {c.channel}
                      </span>
                    </td>
                    <td>{c.user_message_count}</td>
                    <td>
                      <StarRating rating={c.rating} />
                    </td>
                    <td className={s.userCell}>
                      {displayUser(c) ?? (
                        <span className={s.textMuted}>Anonymous</span>
                      )}
                    </td>
                    <td>
                      <ChevronRight size={14} className={s.chevron} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {hasMore && (
          <div className={s.footer}>
            <button
              className={s.loadMoreBtn}
              onClick={() => load(agentId, channel, nextOffsetId, true)}
              disabled={loading}
            >
              {loading ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
