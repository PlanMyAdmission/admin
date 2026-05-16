"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { toolsService } from "@/services/tools.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

const TOOL_OPTS = [
  { value: "", label: "All tools" },
  { value: "admission_evaluation", label: "Admission Evaluation" },
  { value: "university_matchmaker", label: "University Matchmaker" },
  { value: "essay_review", label: "Essay Review" },
];

const LEAD_STATUS_OPTS = [
  { value: "", label: "All runs" },
  { value: "converted", label: "Converted (lead saved)" },
  { value: "anonymous", label: "Anonymous (no lead)" },
];

const TOOL_LABEL = {
  admission_evaluation: "Admission",
  university_matchmaker: "Uni Match",
  essay_review: "Essay",
};

function ToolBadge({ tool }) {
  const label = TOOL_LABEL[tool] || tool;
  return (
    <span className={`${s.badge} ${s[`badge_${tool}`] || ""}`}>{label}</span>
  );
}

function LeadBadge({ leadId }) {
  return (
    <span className={`${s.badge} ${leadId ? s.badgeConverted : s.badgeAnon}`}>
      {leadId ? "Converted" : "Anonymous"}
    </span>
  );
}

function SummaryCell({ run }) {
  const summary = run.summary || {};
  if (run.tool === "admission_evaluation") {
    return (
      <div className={s.summaryCell}>
        <strong>{summary.country || "—"}</strong>
        <span>
          {summary.degreeLevel || "?"} · {summary.programArea || "?"}
        </span>
        {summary.fitScore ? (
          <em className={s.scoreChip}>Fit {summary.fitScore}</em>
        ) : null}
      </div>
    );
  }
  if (run.tool === "university_matchmaker") {
    return (
      <div className={s.summaryCell}>
        <strong>{(summary.destinations || []).join(", ") || "—"}</strong>
        <span>
          {summary.degreeLevel || "?"} · {summary.programArea || "?"}
        </span>
        {summary.budgetAmount ? (
          <em className={s.scoreChip}>
            {summary.budgetAmount} {summary.budgetCurrency}
          </em>
        ) : null}
      </div>
    );
  }
  if (run.tool === "essay_review") {
    return (
      <div className={s.summaryCell}>
        <strong>{summary.documentType || "Essay"}</strong>
        <span>{summary.targetUniversity || "Generic prompt"}</span>
        {summary.overallScore ? (
          <em className={s.scoreChip}>Score {summary.overallScore}</em>
        ) : null}
      </div>
    );
  }
  return <span>{run.tool}</span>;
}

export default function ToolsPage() {
  const { apiFetch } = useApi();
  const router = useRouter();
  const [tool, setTool] = useState("");
  const [leadStatus, setLeadStatus] = useState("");
  const [runs, setRuns] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef(null);

  const load = useCallback(
    (filters, offsetId, append = false) => {
      setLoading(true);
      const params = { limit: 25 };
      if (filters.tool) params.tool = filters.tool;
      if (filters.leadStatus) params.lead_status = filters.leadStatus;
      if (offsetId) params.offset_id = offsetId;
      toolsService(apiFetch)
        .listRuns(params)
        .then((body) => {
          const d = body?.data;
          if (!d) return;
          setRuns((prev) => (append ? [...prev, ...d.runs] : d.runs));
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    },
    [apiFetch],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRuns([]);
    setHasMore(false);
    setNextOffsetId(null);
    load({ tool, leadStatus }, null, false);
  }, [tool, leadStatus, load]);

  const handleIntersect = useCallback(
    (entries) => {
      if (entries[0]?.isIntersecting && hasMore && !loading) {
        load({ tool, leadStatus }, nextOffsetId, true);
      }
    },
    [hasMore, loading, tool, leadStatus, nextOffsetId, load],
  );

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "100px",
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div className={s.page}>
      <div className={s.controls}>
        <select
          className={s.select}
          value={tool}
          onChange={(e) => setTool(e.target.value)}
        >
          {TOOL_OPTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className={s.select}
          value={leadStatus}
          onChange={(e) => setLeadStatus(e.target.value)}
        >
          {LEAD_STATUS_OPTS.map((o) => (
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
                <th>Date</th>
                <th>Tool</th>
                <th>Summary</th>
                <th>Status</th>
                <th>Latency</th>
              </tr>
            </thead>
            <tbody>
              {loading && runs.length === 0 ? (
                <tr>
                  <td colSpan={5} className={s.emptyCell}>
                    Loading…
                  </td>
                </tr>
              ) : runs.length === 0 ? (
                <tr>
                  <td colSpan={5} className={s.emptyCell}>
                    No AI tool runs yet.
                  </td>
                </tr>
              ) : (
                runs.map((run) => (
                  <tr
                    key={run.id}
                    className={s.clickableRow}
                    onClick={() => router.push(`/tools/${run.id}`)}
                  >
                    <td className={s.dateCell}>
                      {fmtDateTime(run.created_at)}
                    </td>
                    <td>
                      <ToolBadge tool={run.tool} />
                    </td>
                    <td>
                      <SummaryCell run={run} />
                    </td>
                    <td>
                      <LeadBadge leadId={run.lead_id} />
                    </td>
                    <td className={s.dateCell}>
                      {run.latency_ms ? `${run.latency_ms}ms` : "—"}
                      {run.cache_hit ? " · cached" : ""}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {hasMore && <div ref={sentinelRef} className={s.sentinel} />}
      {loading && runs.length > 0 && (
        <p className={s.loadingNote}>Loading more…</p>
      )}
    </div>
  );
}
