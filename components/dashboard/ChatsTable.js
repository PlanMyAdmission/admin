"use client";

import { useState } from "react";
import apiClient from "@/lib/api";
import { X, Download, MessageSquare, Activity } from "lucide-react";

function getUserDisplayName(userInfo) {
  if (!userInfo) return null;
  return (
    userInfo.name ??
    (userInfo.firstName
      ? `${userInfo.firstName} ${userInfo.lastName ?? ""}`.trim()
      : null) ??
    userInfo.displayName ??
    userInfo.email ??
    null
  );
}

const LOG_TYPE_LABELS = {
  stt_session_start: {
    label: "STT connect",
    color: "bg-blue-50 text-blue-500",
  },
  stt_partial: { label: "STT partial", color: "bg-blue-50 text-blue-500" },
  stt_first_partial: {
    label: "STT 1st partial",
    color: "bg-blue-200 text-blue-800",
  },
  stt_final: { label: "STT final", color: "bg-blue-100 text-blue-700" },
  stt_close: { label: "STT close", color: "bg-blue-50 text-blue-400" },
  barge_in: { label: "Barge-in", color: "bg-red-100 text-red-700" },
  llm_request: { label: "User → LLM", color: "bg-amber-100 text-amber-700" },
  llm_stream_start: {
    label: "LLM stream start",
    color: "bg-amber-50 text-amber-500",
  },
  llm_first_token: {
    label: "LLM 1st token",
    color: "bg-amber-200 text-amber-800",
  },
  llm_stream_end: {
    label: "LLM stream end",
    color: "bg-green-50 text-green-500",
  },
  llm_stream_cancel: {
    label: "LLM cancel",
    color: "bg-orange-100 text-orange-700",
  },
  llm_response: { label: "LLM response", color: "bg-green-100 text-green-700" },
  llm_cancel: { label: "LLM abort", color: "bg-orange-100 text-orange-700" },
  llm_error: { label: "LLM error", color: "bg-red-100 text-red-700" },
  tts_connect: { label: "TTS connect", color: "bg-purple-50 text-purple-500" },
  tts_first_audio: {
    label: "TTS 1st audio",
    color: "bg-purple-200 text-purple-800",
  },
  tts_complete: {
    label: "TTS complete",
    color: "bg-purple-100 text-purple-700",
  },
  tts_interrupt: { label: "TTS interrupt", color: "bg-red-100 text-red-600" },
  tts_close: { label: "TTS close", color: "bg-purple-50 text-purple-400" },
  tts_error: { label: "TTS error", color: "bg-red-100 text-red-700" },
};

const CLIENT_EVENT_LABELS = {
  client_disclaimer_accepted: "User accepted disclaimer",
  client_disclaimer_rejected: "User rejected disclaimer",
  client_mic_permission_granted: "User granted microphone permission",
  client_mic_permission_denied: "User denied microphone permission",
};

function LogBadge({ eventType }) {
  const meta = LOG_TYPE_LABELS[eventType] ?? {
    label: eventType,
    color: "bg-gray-100 text-gray-600",
  };
  return (
    <span
      className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${meta.color}`}
    >
      {meta.label}
    </span>
  );
}

function TimingBadge({ metadata }) {
  const ms =
    metadata?.elapsedMs ??
    metadata?.connectMs ??
    metadata?.ttfbMs ??
    metadata?.ttftMs ??
    null;
  if (ms == null) return null;
  const label =
    metadata?.ttfbMs != null
      ? `TTFB ${metadata.ttfbMs}ms`
      : metadata?.ttftMs != null
        ? `TTFT ${metadata.ttftMs}ms`
        : metadata?.connectMs != null
          ? `connect ${metadata.connectMs}ms`
          : `${ms}ms`;
  return (
    <span className="inline-block text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
      {label}
    </span>
  );
}

function LogsPanel({ chatId }) {
  const [logs, setLogs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  if (logs === null && loading) {
    apiClient
      .get(`/dashboard/chats/${chatId}/logs`, { params: { limit: 300 } })
      .then((res) => setLogs(res.data.data || []))
      .catch(() => setError("Failed to load logs."))
      .finally(() => setLoading(false));
  }

  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-10 bg-[#f0f0f0] rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <p className="text-center text-sm text-[#888888] py-8">
        No diagnostic logs for this conversation.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {logs.map((log) => (
        <div
          key={log.id}
          className="rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-4 py-2.5"
        >
          <div className="flex items-center gap-2 mb-1">
            <LogBadge eventType={log.event_type} />
            <TimingBadge metadata={log.metadata} />
            <span className="text-[10px] text-[#888888] ml-auto">
              {log.created_at
                ? new Date(log.created_at).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })
                : ""}
            </span>
          </div>
          {log.content && (
            <p className="text-xs text-[#333333] whitespace-pre-wrap break-words">
              {log.content}
            </p>
          )}
          {log.metadata && Object.keys(log.metadata).length > 0 && (
            <details className="mt-1">
              <summary className="text-[10px] text-[#aaaaaa] cursor-pointer select-none">
                metadata
              </summary>
              <pre className="text-[10px] text-[#666666] mt-1 overflow-x-auto">
                {JSON.stringify(log.metadata, null, 2)}
              </pre>
            </details>
          )}
        </div>
      ))}
    </div>
  );
}

function TranscriptPanel({ chatId, onClose }) {
  const [messages, setMessages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("transcript");

  if (messages === null && loading) {
    Promise.all([
      apiClient.get(`/dashboard/chats/${chatId}/transcript`, {
        params: { limit: 100 },
      }),
      apiClient.get(`/dashboard/chats/${chatId}/logs`, {
        params: { limit: 300, sortOrder: "asc" },
      }),
    ])
      .then(([transcriptRes, logsRes]) => {
        const transcript = transcriptRes.data.data || [];
        const clientEvents = (logsRes.data.data || [])
          .filter((log) => log.event_type?.startsWith("client_"))
          .map((log) => ({
            id: `event-${log.id}`,
            role: "system",
            content: CLIENT_EVENT_LABELS[log.event_type] ?? log.content,
            created_at: log.created_at,
          }));
        const merged = [...transcript, ...clientEvents].sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at),
        );
        setMessages(merged);
      })
      .catch(() => setError("Failed to load transcript."))
      .finally(() => setLoading(false));
  }

  const handleExport = (format) => {
    window.open(
      `${apiClient.defaults.baseURL}/dashboard/chats/${chatId}/transcript/export?format=${format}`,
      "_blank",
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-lg bg-white shadow-xl flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              Conversation Detail
            </p>
            <p className="text-xs text-[#888888] font-mono mt-0.5">{chatId}</p>
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "transcript" && (
              <div className="relative group">
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#e5e5e5] rounded-lg hover:bg-[#f5f5f5] transition-colors">
                  <Download size={13} />
                  Export
                </button>
                <div className="absolute right-0 top-full mt-1 bg-white border border-[#e5e5e5] rounded-lg shadow-lg overflow-hidden hidden group-hover:block z-10">
                  <button
                    onClick={() => handleExport("json")}
                    className="block w-full text-left px-4 py-2 text-xs hover:bg-[#f5f5f5]"
                  >
                    JSON
                  </button>
                  <button
                    onClick={() => handleExport("csv")}
                    className="block w-full text-left px-4 py-2 text-xs hover:bg-[#f5f5f5]"
                  >
                    CSV
                  </button>
                </div>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-[#888888] hover:text-[#111111] hover:bg-[#f5f5f5] rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#e5e5e5]">
          <button
            onClick={() => setActiveTab("transcript")}
            className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors border-b-2 -mb-px ${
              activeTab === "transcript"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#888888] hover:text-[#555555]"
            }`}
          >
            <MessageSquare size={13} />
            Transcript
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors border-b-2 -mb-px ${
              activeTab === "logs"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#888888] hover:text-[#555555]"
            }`}
          >
            <Activity size={13} />
            STT / TTS / LLM Logs
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "transcript" ? (
            <div className="space-y-3">
              {loading && (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-16 bg-[#f0f0f0] rounded-xl animate-pulse ${i % 2 === 0 ? "mr-12" : "ml-12"}`}
                    />
                  ))}
                </div>
              )}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {error}
                </div>
              )}
              {!loading && !error && messages?.length === 0 && (
                <p className="text-center text-sm text-[#888888] py-8">
                  No messages in this chat
                </p>
              )}
              {!loading &&
                messages?.map((msg) => {
                  const isUser = msg.role === "user";
                  if (msg.role === "system") {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <div className="max-w-[92%] rounded-xl px-3 py-2 bg-[#f7f7f7] border border-[#e5e5e5]">
                          <p className="text-xs text-[#555555] text-center">
                            {msg.content}
                          </p>
                          <p className="text-[10px] mt-1 text-[#aaaaaa] text-center">
                            {msg.created_at
                              ? new Date(msg.created_at).toLocaleTimeString(
                                  "en-US",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                          isUser
                            ? "bg-[#111111] text-white rounded-br-sm"
                            : "bg-[#f0f0f0] text-[#111111] rounded-bl-sm"
                        }`}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>
                        <p
                          className={`text-xs mt-1.5 ${isUser ? "text-white/50" : "text-[#888888]"}`}
                        >
                          {msg.created_at
                            ? new Date(msg.created_at).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )
                            : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : (
            <LogsPanel chatId={chatId} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function ChatsTable({
  chats: initialChats,
  initialNextCursor = null,
}) {
  const [chats, setChats] = useState(initialChats || []);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState(null);

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setIsLoadingMore(true);
    try {
      const response = await apiClient.get("/dashboard/chats", {
        params: { cursor: nextCursor },
      });
      setChats((prev) => {
        const seen = new Set(prev.map((c) => c.id));
        return [
          ...prev,
          ...(response.data.data || []).filter((c) => !seen.has(c.id)),
        ];
      });
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch {
    } finally {
      setIsLoadingMore(false);
    }
  };

  if (chats.length === 0) {
    return (
      <div className="py-16 text-center">
        <p className="text-sm font-medium text-[#111111]">No chats yet</p>
        <p className="text-xs text-[#888888] mt-1">
          Conversations will appear here once users start chatting.
        </p>
      </div>
    );
  }

  return (
    <>
      {selectedChatId && (
        <TranscriptPanel
          chatId={selectedChatId}
          onClose={() => setSelectedChatId(null)}
        />
      )}

      <div className="overflow-x-auto rounded-xl border border-[#e5e5e5]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#fafafa] border-b border-[#e5e5e5]">
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide">
                Session ID
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide">
                User
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide">
                Agent
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide hidden lg:table-cell">
                Last Activity
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-[#888888] uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0]">
            {chats.map((chat) => {
              const displayName = getUserDisplayName(chat.user_info);
              const email = chat.user_info?.email;
              return (
                <tr
                  key={chat.id}
                  className="hover:bg-[#fafafa] transition-colors"
                >
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs text-[#111111]">
                      {chat.id.slice(0, 8)}…
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {displayName ? (
                      <div>
                        <p className="text-xs font-medium text-[#111111]">
                          {displayName}
                        </p>
                        {email && displayName !== email && (
                          <p className="text-[10px] text-[#888888]">{email}</p>
                        )}
                      </div>
                    ) : (
                      <span className="text-xs text-[#cccccc]">Anonymous</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <span className="font-mono text-xs text-[#888888]">
                      {chat.agent_id ? `${chat.agent_id.slice(0, 8)}…` : "—"}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden lg:table-cell">
                    <span className="text-xs text-[#888888]">
                      {chat.updated_at
                        ? new Date(chat.updated_at).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "—"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      onClick={() => setSelectedChatId(chat.id)}
                      className="text-xs font-medium text-[#111111] hover:text-[#555555] transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {nextCursor && (
        <div className="text-center pt-4">
          <button
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="px-5 py-2 text-sm font-medium border border-[#e5e5e5] rounded-lg hover:bg-[#f5f5f5] transition-colors disabled:opacity-60"
          >
            {isLoadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </>
  );
}
