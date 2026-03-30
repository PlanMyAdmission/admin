"use client";

import { useMemo, useState } from "react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import TranscriptPanel from "./chats/TranscriptPanel";
import ChatsGrid from "./chats/ChatsGrid";

export default function ChatsTable({
  chats: initialChats,
  initialNextCursor = null,
}) {
  const [chats, setChats] = useState(initialChats || []);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [minMessages, setMinMessages] = useState("");
  const [messageSortOrder, setMessageSortOrder] = useState("latest");

  const minMessagesThreshold = useMemo(() => {
    const parsed = Number.parseInt(minMessages, 10);
    if (Number.isNaN(parsed) || parsed < 1) return 0;
    return parsed;
  }, [minMessages]);

  const visibleChats = useMemo(() => {
    let next = chats;

    if (minMessagesThreshold > 0) {
      next = next.filter(
        (chat) => Number(chat.message_count ?? 0) >= minMessagesThreshold,
      );
    }

    if (
      messageSortOrder === "messagesAsc" ||
      messageSortOrder === "messagesDesc"
    ) {
      next = [...next].sort((a, b) => {
        const aCount = Number(a.message_count ?? 0);
        const bCount = Number(b.message_count ?? 0);

        if (aCount === bCount) {
          const aTime = a.segment_end ? new Date(a.segment_end).getTime() : 0;
          const bTime = b.segment_end ? new Date(b.segment_end).getTime() : 0;
          return bTime - aTime;
        }

        return messageSortOrder === "messagesAsc"
          ? aCount - bCount
          : bCount - aCount;
      });
    }

    return next;
  }, [chats, minMessagesThreshold, messageSortOrder]);

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setIsLoadingMore(true);
    try {
      const response = await apiClient.get(DASHBOARD_ROUTES.chatConversations, {
        params: { cursor: nextCursor },
      });
      setChats((prev) => [...prev, ...(response.data.data || [])]);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch {}
    setIsLoadingMore(false);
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

      <div className="mb-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#777777]">
                Min Messages
              </span>
              <input
                type="number"
                min={0}
                step={1}
                value={minMessages}
                onChange={(e) => setMinMessages(e.target.value)}
                placeholder="0"
                className="mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#111111] sm:w-36"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-[#777777]">
                Sort
              </span>
              <select
                value={messageSortOrder}
                onChange={(e) => setMessageSortOrder(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#111111] sm:w-56"
              >
                <option value="latest">Latest activity</option>
                <option value="messagesDesc">Messages: high → low</option>
                <option value="messagesAsc">Messages: low → high</option>
              </select>
            </label>
          </div>

          <p className="text-xs text-[#666666]">
            Showing <span className="font-semibold">{visibleChats.length}</span>{" "}
            of <span className="font-semibold">{chats.length}</span> sessions
          </p>
        </div>
      </div>

      <ChatsGrid
        chats={visibleChats}
        onSelectChat={setSelectedChatId}
        onLoadMore={handleLoadMore}
        hasNextCursor={Boolean(nextCursor)}
        isLoadingMore={isLoadingMore}
      />
    </>
  );
}
