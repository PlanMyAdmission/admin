"use client";

import { useState } from "react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import { ChevronDown, ChevronUp } from "lucide-react";

const STATUS_STYLES = {
  converted: "bg-emerald-100 text-emerald-700",
  qualified: "bg-blue-100 text-blue-700",
  contacted: "bg-amber-100 text-amber-700",
  lost: "bg-red-100 text-red-700",
  new: "bg-[#f0f0f0] text-[#555555]",
};

function hasUserInfo(lead) {
  return Object.keys(lead.user_info || {}).length > 0;
}

function sortLeads(leads) {
  return [...leads].sort((a, b) => {
    const scoreA = Number(a.lead_score || 0);
    const scoreB = Number(b.lead_score || 0);

    if (scoreA !== scoreB) return scoreB - scoreA;
    if (hasUserInfo(a) === hasUserInfo(b)) return 0;
    return hasUserInfo(a) ? -1 : 1;
  });
}

function getDisplayName(lead) {
  const info = lead.user_info || {};
  if (info.name) return info.name;
  if (info.email) return info.email;
  if (info.phone) return info.phone;
  if (info.summary)
    return info.summary.length > 60
      ? `${info.summary.slice(0, 60)}…`
      : info.summary;
  if (info.message)
    return info.message.length > 60
      ? `${info.message.slice(0, 60)}…`
      : info.message;
  return `Anonymous · ${lead.id.slice(0, 8)}`;
}

function getSubtitle(lead) {
  const info = lead.user_info || {};
  if (info.name)
    return (
      info.email || info.phone || info.bopSegment || info.enquiryStatus || null
    );
  if (info.email) return info.phone || null;
  if (info.summary || info.message)
    return info.bopSegment || info.enquiryStatus || null;
  return null;
}

function formatFieldValue(value) {
  if (Array.isArray(value)) return value.join(", ") || "—";
  if (typeof value === "object" && value !== null) return JSON.stringify(value);
  return String(value);
}

function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || STATUS_STYLES.new;
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${cls}`}
    >
      {status || "new"}
    </span>
  );
}

function InfoRow({ label, value }) {
  if (value === null || value === undefined || value === "") return null;
  if (Array.isArray(value) && value.length === 0) return null;
  return (
    <div>
      <dt className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-0.5">
        {label.replace(/_/g, " ")}
      </dt>
      <dd className="text-sm text-[#111111] break-words">
        {formatFieldValue(value)}
      </dd>
    </div>
  );
}

export default function LeadsTable({
  leads: initialLeads,
  initialNextCursor = null,
}) {
  const [leads, setLeads] = useState(sortLeads(initialLeads || []));
  const [nextCursor, setNextCursor] = useState(initialNextCursor);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});

  const toggleRow = (id) =>
    setExpandedRows((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleLoadMore = async () => {
    if (!nextCursor) return;
    setIsLoadingMore(true);
    try {
      const response = await apiClient.get(DASHBOARD_ROUTES.leads, {
        params: { cursor: nextCursor },
      });
      const data = response.data.data || [];
      setLeads((prev) => {
        const seen = new Set(prev.map((l) => l.id));
        return sortLeads([...prev, ...data.filter((l) => !seen.has(l.id))]);
      });
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch {
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div className="space-y-4">
      {leads.length > 0 && (
        <p className="text-xs text-[#888888]">
          Showing {leads.length} lead{leads.length !== 1 ? "s" : ""}
        </p>
      )}

      {leads.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm font-medium text-[#111111]">No leads found</p>
          <p className="text-xs text-[#888888] mt-1">
            Leads will appear here once conversations capture user info.
          </p>
        </div>
      ) : (
        <div className="border border-[#e5e5e5] rounded-xl overflow-hidden">
          {leads.map((lead, idx) => {
            const isExpanded = !!expandedRows[lead.id];
            const isLast = idx === leads.length - 1;
            const hasInfo = hasUserInfo(lead);
            const subtitle = getSubtitle(lead);
            const infoEntries = Object.entries(lead.user_info || {});

            return (
              <div
                key={lead.id}
                className={!isLast ? "border-b border-[#f0f0f0]" : ""}
              >
                <button
                  onClick={() => toggleRow(lead.id)}
                  className="w-full px-5 py-4 bg-white hover:bg-[#fafafa] transition-colors flex items-center justify-between gap-4 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold truncate ${hasInfo ? "text-[#111111]" : "text-[#aaaaaa]"}`}
                    >
                      {getDisplayName(lead)}
                    </p>
                    {subtitle && (
                      <p className="text-xs text-[#888888] truncate mt-0.5 capitalize">
                        {subtitle.replace(/_/g, " ")}
                      </p>
                    )}
                  </div>

                  {hasInfo && (
                    <p className="hidden sm:block text-xs text-[#888888] shrink-0">
                      {infoEntries.length} field
                      {infoEntries.length !== 1 ? "s" : ""}
                    </p>
                  )}

                  <StatusBadge status={lead.lead_status} />

                  <p className="hidden md:block text-xs text-[#888888] shrink-0">
                    {lead.created_at
                      ? new Date(lead.created_at).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "—"}
                  </p>

                  {isExpanded ? (
                    <ChevronUp size={16} className="shrink-0 text-[#aaaaaa]" />
                  ) : (
                    <ChevronDown
                      size={16}
                      className="shrink-0 text-[#aaaaaa]"
                    />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-[#f0f0f0] bg-[#fafafa] px-5 py-5">
                    {infoEntries.length === 0 ? (
                      <p className="text-xs text-[#aaaaaa]">
                        No user info captured for this session.
                      </p>
                    ) : (
                      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                        {infoEntries.map(([key, val]) => (
                          <InfoRow key={key} label={key} value={val} />
                        ))}
                      </dl>
                    )}
                    <div className="mt-4 pt-4 border-t border-[#ebebeb] flex flex-wrap gap-x-8 gap-y-2">
                      <div>
                        <dt className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-0.5">
                          Session ID
                        </dt>
                        <dd className="text-xs text-[#111111] font-mono">
                          {lead.id}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-0.5">
                          Agent ID
                        </dt>
                        <dd className="text-xs text-[#111111] font-mono">
                          {lead.agent_id}
                        </dd>
                      </div>
                      {lead.created_at && (
                        <div>
                          <dt className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-0.5">
                            Created
                          </dt>
                          <dd className="text-xs text-[#111111]">
                            {new Date(lead.created_at).toLocaleString()}
                          </dd>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {nextCursor && (
        <div className="text-center pt-2">
          <button
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="px-5 py-2 text-sm font-medium border border-[#e5e5e5] rounded-lg hover:bg-[#f5f5f5] transition-colors disabled:opacity-60"
          >
            {isLoadingMore ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </div>
  );
}
