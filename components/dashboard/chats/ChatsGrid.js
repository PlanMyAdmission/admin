"use client";

import {
  getUserDisplayName,
  normalizeScoreOutOfHundred,
} from "./chatFormatters";

export default function ChatsGrid({
  chats,
  onSelectChat,
  onLoadMore,
  hasNextCursor,
  isLoadingMore,
}) {
  return (
    <>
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
                Score
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide hidden lg:table-cell">
                Rating
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide hidden lg:table-cell">
                Messages
              </th>
              <th className="px-5 py-3 text-left text-xs font-semibold text-[#888888] uppercase tracking-wide hidden lg:table-cell">
                Time Range
              </th>
              <th className="px-5 py-3 text-right text-xs font-semibold text-[#888888] uppercase tracking-wide">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f0f0f0]">
            {chats.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-5 py-8 text-center text-sm text-[#777777]"
                >
                  No sessions match this filter.
                </td>
              </tr>
            ) : (
              chats.map((seg, idx) => {
                const displayName = getUserDisplayName(seg.user_info);
                const email = seg.user_info?.email;
                const score = normalizeScoreOutOfHundred(seg.lead_score);
                const segStart = seg.segment_start
                  ? new Date(seg.segment_start).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "";
                const segEnd = seg.segment_end
                  ? new Date(seg.segment_end).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "";
                return (
                  <tr
                    key={`${seg.chat_id}-${seg.segment_number}-${idx}`}
                    className="hover:bg-[#fafafa] transition-colors"
                  >
                    <td className="px-5 py-4">
                      <div>
                        <span className="font-mono text-xs text-[#111111]">
                          {seg.chat_id.slice(0, 8)}…
                        </span>
                        {seg.segment_number > 0 && (
                          <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[#f0f0f0] text-[#555555]">
                            Convo {seg.segment_number + 1}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {displayName ? (
                        <div>
                          <p className="text-xs font-medium text-[#111111]">
                            {displayName}
                          </p>
                          {email && displayName !== email && (
                            <p className="text-[10px] text-[#888888]">
                              {email}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-[#cccccc]">
                          Anonymous
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className="font-mono text-xs text-[#888888]">
                        {seg.agent_id ? `${seg.agent_id.slice(0, 8)}…` : "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      {score != null ? (
                        <div>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              score >= 70
                                ? "bg-green-50 text-green-700"
                                : score >= 40
                                  ? "bg-yellow-50 text-yellow-700"
                                  : "bg-red-50 text-red-700"
                            }`}
                          >
                            {score}/100
                          </span>
                          {seg.lead_score_reason && (
                            <p className="mt-0.5 text-[10px] text-[#888888] leading-snug max-w-[160px]">
                              {seg.lead_score_reason}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#f5f5f5] text-[#999999]">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      {seg.user_info?.conversationRating ? (
                        <span className="inline-flex items-center gap-0.5 text-xs">
                          {Array.from({ length: 5 }, (_, i) => (
                            <span
                              key={i}
                              className={
                                i < seg.user_info.conversationRating
                                  ? "text-amber-400"
                                  : "text-[#e0e0e0]"
                              }
                            >
                              ★
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className="text-[10px] text-[#cccccc]">—</span>
                      )}
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-xs text-[#888888]">
                        {seg.message_count ?? "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <span className="text-xs text-[#888888]">
                        {segStart}
                        {segEnd ? ` – ${segEnd}` : ""}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => onSelectChat(seg.chat_id)}
                        className="text-xs font-medium text-[#111111] hover:text-[#555555] transition-colors"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {hasNextCursor && (
        <div className="text-center pt-4">
          <button
            onClick={onLoadMore}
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
