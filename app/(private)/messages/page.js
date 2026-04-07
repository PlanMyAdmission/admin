"use client";

import { useCallback, useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import TranscriptPanel from "@/components/dashboard/chats/TranscriptPanel";
import { getUserDisplayName } from "@/components/dashboard/chats/chatFormatters";
import apiClient from "@/lib/api";
import { downloadApiFile } from "@/lib/download";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";

const PAGE_LIMIT = 100;
const EMPTY_FILTERS = { keyword: "", role: "" };

function buildMessageParams(page, filters) {
  return {
    page,
    limit: PAGE_LIMIT,
    ...(filters.keyword ? { keyword: filters.keyword } : {}),
    ...(filters.role ? { role: filters.role } : {}),
  };
}

function formatTimestamp(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRoleClasses(role) {
  if (role === "user") return "bg-[#111111] text-white";
  if (role === "assistant") return "bg-blue-50 text-blue-700";
  return "bg-[#f0f0f0] text-[#666666]";
}

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0,
    hasMore: false,
  });
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [roleInput, setRoleInput] = useState("");
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);

  const loadMessages = useCallback(async (page, append, filters) => {
    if (append) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      const response = await apiClient.get(DASHBOARD_ROUTES.chatMessages, {
        params: buildMessageParams(page, filters),
      });

      const nextMessages = response.data.data || [];
      setMessages((prev) =>
        append ? [...prev, ...nextMessages] : nextMessages,
      );
      setPagination(
        response.data.pagination || {
          page,
          limit: PAGE_LIMIT,
          total: nextMessages.length,
          totalPages: nextMessages.length > 0 ? 1 : 0,
          hasMore: false,
        },
      );
      setError("");
    } catch (requestError) {
      console.error("Failed to load messages", requestError);
      setError("Failed to load messages.");
      if (!append) {
        setMessages([]);
      }
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    loadMessages(1, false, appliedFilters);
  }, [appliedFilters, loadMessages]);

  const handleSearch = (event) => {
    event.preventDefault();
    setAppliedFilters({
      keyword: keywordInput.trim(),
      role: roleInput,
    });
  };

  const handleReset = () => {
    setKeywordInput("");
    setRoleInput("");
    setAppliedFilters(EMPTY_FILTERS);
  };

  const handleLoadMore = () => {
    if (!pagination.hasMore || isLoadingMore) return;
    loadMessages(pagination.page + 1, true, appliedFilters);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      await downloadApiFile(DASHBOARD_ROUTES.chatMessagesExport, {
        params: {
          format: "csv",
          ...(appliedFilters.keyword
            ? { keyword: appliedFilters.keyword }
            : {}),
          ...(appliedFilters.role ? { role: appliedFilters.role } : {}),
        },
        fallbackFilename: "all-messages.csv",
      });
    } catch (exportError) {
      console.error("Failed to export messages", exportError);
      setError("Failed to export messages.");
    } finally {
      setIsExporting(false);
    }
  };

  const hasFilters = Boolean(appliedFilters.keyword || appliedFilters.role);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Header title="Messages" />

      {selectedChatId ? (
        <TranscriptPanel
          chatId={selectedChatId}
          onClose={() => setSelectedChatId(null)}
        />
      ) : null}

      <main className="flex-1 overflow-auto bg-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 rounded-2xl border border-[#e7e7e7] bg-gradient-to-r from-[#fafafa] to-[#f3f3f3] p-5 sm:mb-8 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#111111]">
                All Messages
              </h2>
              <p className="mt-1 text-sm text-[#888888]">
                Review every stored message across all chats and download the
                current result set as CSV.
              </p>
            </div>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="rounded-lg bg-[#111111] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2a] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isExporting ? "Preparing CSV…" : "Download CSV"}
            </button>
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-[#e5e5e5] bg-[#fafafa] p-3 sm:p-4">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#777777]">
                  Keyword
                </span>
                <input
                  type="text"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder='Search messages, e.g. "be6"'
                  className="mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#111111] sm:w-64"
                />
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-[#777777]">
                  Role
                </span>
                <select
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#d9d9d9] bg-white px-3 py-2 text-sm text-[#111111] outline-none transition-colors focus:border-[#111111] sm:w-40"
                >
                  <option value="">All roles</option>
                  <option value="user">User</option>
                  <option value="assistant">Assistant</option>
                  <option value="system">System</option>
                </select>
              </label>

              <div className="flex gap-2">
                <button
                  type="submit"
                  className="rounded-lg bg-[#111111] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#2a2a2a]"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={!keywordInput && !roleInput && !hasFilters}
                  className="rounded-lg border border-[#d9d9d9] bg-white px-4 py-2 text-sm font-medium text-[#111111] transition-colors hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="text-xs text-[#666666]">
              Showing <span className="font-semibold">{messages.length}</span>{" "}
              of <span className="font-semibold">{pagination.total}</span>{" "}
              messages
            </div>
          </form>

          <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
            <p className="text-xs text-[#777777]">
              Keyword matching ignores spaces and punctuation, so{" "}
              <span className="font-semibold">be6</span> also matches{" "}
              <span className="font-semibold">be 6</span>.
            </p>
            {hasFilters ? (
              <p className="text-xs text-[#777777]">
                CSV export uses the current filters.
              </p>
            ) : null}
          </div>

          {error ? (
            <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          ) : null}
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[...Array(8)].map((_, index) => (
              <div
                key={index}
                className="h-12 rounded-lg bg-[#f0f0f0] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-[#e5e5e5]">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#e5e5e5] bg-[#fafafa]">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#888888]">
                      Time
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#888888]">
                      User
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#888888]">
                      Role
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#888888]">
                      Message
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#888888]">
                      Chat
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#f0f0f0]">
                  {messages.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-8 text-center text-sm text-[#777777]"
                      >
                        No messages match this filter.
                      </td>
                    </tr>
                  ) : (
                    messages.map((message) => {
                      const displayName = getUserDisplayName(message.user_info);
                      const email = message.user_info?.email;

                      return (
                        <tr
                          key={message.id}
                          className="transition-colors hover:bg-[#fafafa]"
                        >
                          <td className="px-5 py-4 align-top text-xs text-[#666666]">
                            {formatTimestamp(message.created_at)}
                          </td>
                          <td className="px-5 py-4 align-top">
                            {displayName ? (
                              <div>
                                <p className="text-xs font-medium text-[#111111]">
                                  {displayName}
                                </p>
                                {email && displayName !== email ? (
                                  <p className="text-[10px] text-[#888888]">
                                    {email}
                                  </p>
                                ) : null}
                              </div>
                            ) : (
                              <span className="text-xs text-[#bbbbbb]">
                                Anonymous
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 align-top">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${getRoleClasses(message.role)}`}
                            >
                              {message.role}
                            </span>
                          </td>
                          <td className="px-5 py-4 align-top">
                            <div className="max-w-[520px]">
                              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-[#111111]">
                                {message.content || "—"}
                              </p>
                              <p className="mt-1 text-[10px] text-[#888888]">
                                Tokens: {message.tokens ?? "—"}
                              </p>
                            </div>
                          </td>
                          <td className="px-5 py-4 align-top">
                            <div className="space-y-1">
                              <p className="font-mono text-xs text-[#666666]">
                                {message.chat_id.slice(0, 8)}…
                              </p>
                              <button
                                onClick={() =>
                                  setSelectedChatId(message.chat_id)
                                }
                                className="text-xs font-medium text-[#111111] transition-colors hover:text-[#555555]"
                              >
                                Open chat
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {pagination.hasMore ? (
              <div className="pt-4 text-center">
                <button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="rounded-lg border border-[#e5e5e5] px-5 py-2 text-sm font-medium transition-colors hover:bg-[#f5f5f5] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoadingMore ? "Loading…" : "Load more"}
                </button>
              </div>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
