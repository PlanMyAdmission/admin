"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { CheckCircle, XCircle, Clock, Eye, Info } from "lucide-react";
import { enquiryService } from "@/services/enquiry.service";
import { useApi } from "@/lib/api";
import { fmtDateTime } from "@/lib/fmt";
import s from "./page.module.css";

const STATUS_OPTS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
];

const DATA_START_NOTE =
  "Enquiry records are available from April 28, 2026 onward because enquiry tracking started being recorded recently.";

function StatusBadge({ status }) {
  const map = {
    pending: {
      cls: s.statusPending,
      icon: <Clock size={10} />,
      label: "Pending",
    },
    success: {
      cls: s.statusSuccess,
      icon: <CheckCircle size={10} />,
      label: "Success",
    },
    failed: {
      cls: s.statusFailed,
      icon: <XCircle size={10} />,
      label: "Failed",
    },
  };
  const { cls, icon, label } = map[status] ?? {
    cls: s.statusPending,
    icon: null,
    label: status,
  };
  return (
    <span className={`${s.badge} ${cls}`}>
      {icon}
      {label}
    </span>
  );
}

function InfoTip({ text }) {
  const btnRef = useRef(null);
  const [pos, setPos] = useState(null);

  const show = () => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const gap = 10;
    const width = Math.min(300, window.innerWidth - 24);
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - width / 2),
      window.innerWidth - width - 12,
    );
    setPos({ top: rect.bottom + gap, left, width });
  };

  const hide = () => setPos(null);

  return (
    <span className={s.infoWrap}>
      <button
        ref={btnRef}
        type="button"
        className={s.infoBtn}
        aria-label={text}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
      >
        <Info size={12} />
      </button>
      {pos && (
        <span className={s.infoTooltip} role="tooltip" style={pos}>
          {text}
        </span>
      )}
    </span>
  );
}

export default function EnquiriesPage() {
  const { apiFetch } = useApi();
  const [status, setStatus] = useState("");
  const [enquiries, setEnquiries] = useState([]);
  const [openQuery, setOpenQuery] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffsetId, setNextOffsetId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(
    (st, offsetId, append = false) => {
      setLoading(true);
      const params = { limit: 25 };
      if (st) params.status = st;
      if (offsetId) params.offset_id = offsetId;
      enquiryService(apiFetch)
        .list(params)
        .then((body) => {
          const d = body?.data;
          if (!d) return;
          setEnquiries((prev) =>
            append ? [...prev, ...d.enquiries] : d.enquiries,
          );
          setHasMore(d.has_more);
          setNextOffsetId(d.next_offset_id);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    },
    [apiFetch],
  );

  useEffect(() => {
    const fetchEnquiries = () => load(status, null);
    fetchEnquiries();
  }, [status]);

  return (
    <div className={s.page}>
      <div className={s.controls}>
        <select
          className={s.select}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {STATUS_OPTS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <div className={s.dataNote}>
          <InfoTip text={DATA_START_NOTE} />
          <span>Data from April 28, 2026 onward</span>
        </div>
      </div>

      <div className={s.tableCard}>
        <div className={s.tableScroll}>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Mobile</th>
                <th>Test Drive</th>
                <th>Query</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading && enquiries.length === 0 ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>
                    {[110, 100, 100, 60, 180, 70].map((w, j) => (
                      <td key={j}>
                        <div className={s.skeleton} style={{ width: w }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className={s.empty}>
                    No enquiries found
                  </td>
                </tr>
              ) : (
                enquiries.map((e) => (
                  <tr key={e.id}>
                    <td className={s.dateCell}>{fmtDateTime(e.createdAt)}</td>
                    <td className={s.nameCell}>{e.first_name}</td>
                    <td>{e.mobile_phone}</td>
                    <td>
                      {e.test_drive_required ? (
                        <span className={s.testDriveYes}>Yes</span>
                      ) : (
                        <span className={s.textMuted}>No</span>
                      )}
                    </td>
                    <td className={s.queryCell}>
                      {e.query_requirement ? (
                        <div className={s.queryWrap}>
                          <span className={s.queryText}>
                            {e.query_requirement}
                          </span>
                          <button
                            type="button"
                            className={s.iconBtn}
                            title="Read full query"
                            aria-label={`Read full query for ${e.first_name || "enquiry"}`}
                            onClick={() => setOpenQuery(e)}
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className={s.textMuted}>—</span>
                      )}
                    </td>
                    <td>
                      <StatusBadge status={e.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {hasMore && (
          <div className={s.footer}>
            <button
              className={s.loadMoreBtn}
              onClick={() => load(status, nextOffsetId, true)}
              disabled={loading}
            >
              {loading ? "Loading…" : "Load more"}
            </button>
          </div>
        )}
      </div>
      {openQuery && (
        <div
          className={s.modalBackdrop}
          role="presentation"
          onClick={() => setOpenQuery(null)}
        >
          <div
            className={s.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="query-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.modalHeader}>
              <div>
                <h2 id="query-modal-title" className={s.modalTitle}>
                  Enquiry Query
                </h2>
                <p className={s.modalMeta}>
                  {openQuery.first_name || "Unknown"} ·{" "}
                  {openQuery.mobile_phone || "No mobile"}
                </p>
              </div>
              <button
                type="button"
                className={s.closeBtn}
                onClick={() => setOpenQuery(null)}
              >
                Close
              </button>
            </div>
            <div className={s.queryFull}>{openQuery.query_requirement}</div>
          </div>
        </div>
      )}
    </div>
  );
}
