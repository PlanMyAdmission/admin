"use client";

import { useState } from "react";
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
      <ChatsGrid
        chats={chats}
        onSelectChat={setSelectedChatId}
        onLoadMore={handleLoadMore}
        hasNextCursor={Boolean(nextCursor)}
        isLoadingMore={isLoadingMore}
      />
    </>
  );
}
