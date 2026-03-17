"use client";

import { useState } from "react";
import apiClient from "@/lib/api";
import { X, Download } from "lucide-react";

function TranscriptPanel({ chatId, onClose }) {
  const [messages, setMessages] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  if (messages === null && loading) {
    apiClient
      .get(`/dashboard/chats/${chatId}/transcript`, { params: { limit: 100 } })
      .then((res) => setMessages(res.data.data || []))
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
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
          <div>
            <p className="text-sm font-semibold text-[#111111]">Transcript</p>
            <p className="text-xs text-[#888888] font-mono mt-0.5">{chatId}</p>
          </div>
          <div className="flex items-center gap-2">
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
            <button
              onClick={onClose}
              className="p-1.5 text-[#888888] hover:text-[#111111] hover:bg-[#f5f5f5] rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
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
              if (msg.role === "system") return null;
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
                        ? new Date(msg.created_at).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </p>
                  </div>
                </div>
              );
            })}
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
      // no-op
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
                Agent
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide hidden md:table-cell">
                Started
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
            {chats.map((chat) => (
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
                  <span className="font-mono text-xs text-[#888888]">
                    {chat.agent_id ? `${chat.agent_id.slice(0, 8)}…` : "—"}
                  </span>
                </td>
                <td className="px-5 py-4 hidden md:table-cell">
                  <span className="text-xs text-[#888888]">
                    {chat.created_at
                      ? new Date(chat.created_at).toLocaleString("en-US", {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "—"}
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
                    View transcript
                  </button>
                </td>
              </tr>
            ))}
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
