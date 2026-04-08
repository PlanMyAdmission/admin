"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import { downloadApiFile } from "@/lib/download";
import TranscriptPanel from "./chats/TranscriptPanel";
import ChatsGrid from "./chats/ChatsGrid";

export default function ChatsTable({
  chats: initialChats,
  initialNextCursor = null,
}) {
  const [chats, setChats] = useState(initialChats || []);
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [minMessages, setMinMessages] = useState("");
  const [messageSortOrder, setMessageSortOrder] = useState("latest");
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [requestError, setRequestError] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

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
        params: {
          cursor: nextCursor,
          ...(appliedKeyword ? { keyword: appliedKeyword } : {}),
        },
      });
      setChats((prev) => [...prev, ...(response.data.data || [])]);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch (error) {
      console.error("Failed to load more conversations", error);
      setRequestError("Failed to load more conversations.");
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    const nextKeyword = keyword.trim();

    setIsSearching(true);
    setRequestError("");
    setSelectedChatId(null);
    try {
      const response = await apiClient.get(DASHBOARD_ROUTES.chatConversations, {
        params: nextKeyword ? { keyword: nextKeyword } : {},
      });
      setChats(response.data.data || []);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
      setAppliedKeyword(nextKeyword);
    } catch (error) {
      console.error("Failed to search conversations", error);
      setRequestError("Failed to search conversations.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = async () => {
    setKeyword("");
    setRequestError("");
    setSelectedChatId(null);
    setIsSearching(true);
    try {
      const response = await apiClient.get(DASHBOARD_ROUTES.chatConversations);
      setChats(response.data.data || []);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
      setAppliedKeyword("");
    } catch (error) {
      console.error("Failed to reset conversation search", error);
      setRequestError("Failed to reset the conversation list.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await downloadApiFile(DASHBOARD_ROUTES.chatConversationsExport, {
        params: { format: "csv" },
        fallbackFilename: `conversations-${new Date().toISOString().slice(0, 10)}.csv`,
      });
    } catch (err) {
      console.error("Failed to download conversations", err);
      setRequestError("Failed to download conversations.");
    } finally {
      setIsDownloading(false);
    }
  };

  const hasActiveSearch = Boolean(appliedKeyword);

  return (
    <>
      {selectedChatId && (
        <TranscriptPanel
          chatId={selectedChatId}
          onClose={() => setSelectedChatId(null)}
        />
      )}

      <div className="mb-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-3 sm:p-4">
        <div className="flex flex-col gap-3">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#777777]">
                  Keyword Search
                </span>
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder='Search message text, e.g. "be6"'
                  className="mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#111111] sm:w-64"
                />
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSearching}
                  className="rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSearching ? "Searching…" : "Search"}
                </button>
                <button
                  type="button"
                  onClick={handleClearSearch}
                  disabled={isSearching || (!keyword && !appliedKeyword)}
                  className="rounded-lg border border-[#d9d9d9] bg-white px-4 py-2 text-sm font-medium text-[#111111] transition-colors hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Clear
                </button>
              </div>
            </div>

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
          </form>

          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-xs text-[#666666]">
              Showing{" "}
              <span className="font-semibold">{visibleChats.length}</span> of{" "}
              <span className="font-semibold">{chats.length}</span> sessions
              {hasActiveSearch ? (
                <>
                  {" "}
                  matching{" "}
                  <span className="font-semibold">
                    &quot;{appliedKeyword}&quot;
                  </span>
                </>
              ) : null}
            </p>
            <div className="flex items-center gap-3">
              <p className="text-xs text-[#777777]">
                Search uses normalized message text, so{" "}
                <span className="font-semibold">be6</span> also matches{" "}
                <span className="font-semibold">be 6</span>.
              </p>
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="flex items-center gap-1.5 rounded-lg border border-[#d9d9d9] bg-white px-3 py-1.5 text-xs font-medium text-[#111111] transition-colors hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Download size={12} />
                {isDownloading ? "Downloading…" : "Download CSV"}
              </button>
            </div>
          </div>

          {requestError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {requestError}
            </div>
          ) : null}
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
