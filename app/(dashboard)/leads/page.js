"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Eye } from "lucide-react";
import { leadService } from "@/services/lead.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

const STATUS_OPTS = [
  { value: "", label: "All statuses" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "converted", label: "Converted" },
  { value: "lost", label: "Lost" },
];

const SOURCE_OPTS = [
  { value: "", label: "All sources" },
  { value: "join_us", label: "Join Us form" },
  { value: "ai_admission_evaluation", label: "AI Admission Evaluation" },
  { value: "ai_university_matchmaker", label: "AI University Matchmaker" },
  { value: "ai_essay_review", label: "AI Essay Review" },
  { value: "chat_ceronica", label: "Chat" },
];

const SOURCE_LABEL = SOURCE_OPTS.reduce((acc, item) => {
  if (item.value) acc[item.value] = item.label;
  return acc;
}, {});

const formatSource = (value) =>
  SOURCE_LABEL[value] || `${value || "—"}`.replace(/[_-]+/g, " ");

const STATUS_CLS = {
  new: s.statusNew,
  contacted: s.statusContacted,
  converted: s.statusConverted,
  lost: s.statusLost,
};

function StatusBadge({ status }) {
  return (
    <span className={`${s.badge} ${STATUS_CLS[status] ?? s.statusNew}`}>
      {status ?? "new"}
    </span>
  );
}

export default function LeadsPage() {
  const { apiFetch } = useApi();
  const [leadStatus, setLeadStatus] = useState("");
  const [source, setSource] = useState("");
  const [leads, setLeads] = useState([]);
  const [openDetails, setOpenDetails] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef(null);

  const load = useCallback(
    (filters, offsetId, append = false) => {
      setLoading(true);
      const params = { limit: 25 };
      if (filters.leadStatus) params.lead_status = filters.leadStatus;
      if (filters.source) params.source = filters.source;
      if (offsetId) params.offset_id = offsetId;
      leadService(apiFetch)
        .list(params)
        .then((body) => {
          const d = body?.data;
          if (!d) return;
          setLeads((prev) => (append ? [...prev, ...d.leads] : d.leads));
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
    setLeads([]);
    setHasMore(false);
    setNextOffsetId(null);
    load({ leadStatus, source }, null, false);
  }, [leadStatus, source, load]);

  const handleIntersect = useCallback(
    (entries) => {
      if (entries[0]?.isIntersecting && hasMore && !loading) {
        load({ leadStatus, source }, nextOffsetId, true);
      }
    },
    [hasMore, loading, leadStatus, source, nextOffsetId, load],
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return (
    <div className={s.page}>
      <div className={s.controls}>
        <select
          className={s.select}
          value={leadStatus}
          onChange={(e) => setLeadStatus(e.target.value)}
        >
          {STATUS_OPTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <select
          className={s.select}
          value={source}
          onChange={(e) => setSource(e.target.value)}
        >
          {SOURCE_OPTS.map((o) => (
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
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Source</th>
                <th>Page</th>
                <th>Status</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {loading && leads.length === 0 ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    {[110, 100, 140, 90, 80, 80, 70, 40].map((w, j) => (
                      <td key={j}>
                        <div className={s.skeleton} style={{ width: w }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8} className={s.empty}>
                    No leads found
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr key={l.id}>
                    <td className={s.dateCell}>{fmtDateTime(l.createdAt)}</td>
                    <td className={s.nameCell}>
                      {l.name ?? <span className={s.textMuted}>—</span>}
                    </td>
                    <td>{l.email ?? <span className={s.textMuted}>—</span>}</td>
                    <td>{l.phone ?? <span className={s.textMuted}>—</span>}</td>
                    <td className={s.sourceCell}>{formatSource(l.source)}</td>
                    <td className={s.sourceCell}>
                      {l.source_page ?? <span className={s.textMuted}>—</span>}
                    </td>
                    <td>
                      <StatusBadge status={l.lead_status} />
                    </td>
                    <td className={s.detailsCell}>
                      {l.details ? (
                        <div className={s.detailsWrap}>
                          <span className={s.detailsText}>
                            {JSON.stringify(l.details)}
                          </span>
                          <button
                            type="button"
                            className={s.iconBtn}
                            title="View details"
                            aria-label={`View details for ${l.name || "lead"}`}
                            onClick={() => setOpenDetails(l)}
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className={s.textMuted}>—</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {loading && leads.length > 0 && (
          <div className={s.loadingMore}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className={s.skeletonRow}>
                {[110, 100, 140, 90, 80, 80, 70, 40].map((w, j) => (
                  <div key={j} className={s.skeleton} style={{ width: w }} />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {hasMore && <div ref={sentinelRef} style={{ height: 1 }} />}

      {openDetails && (
        <div
          className={s.modalBackdrop}
          role="presentation"
          onClick={() => setOpenDetails(null)}
        >
          <div
            className={s.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="details-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.modalHeader}>
              <div>
                <h2 id="details-modal-title" className={s.modalTitle}>
                  Lead Details
                </h2>
                <p className={s.modalMeta}>
                  {openDetails.name || "Unknown"} ·{" "}
                  {openDetails.email || openDetails.phone || "No contact"}
                </p>
              </div>
              <button
                type="button"
                className={s.closeBtn}
                onClick={() => setOpenDetails(null)}
              >
                Close
              </button>
            </div>
            <div className={s.detailsFull}>
              {JSON.stringify(openDetails.details, null, 2)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
