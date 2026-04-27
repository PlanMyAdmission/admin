"use client";

import { useState, useEffect, useCallback } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { enquiryService } from "@/services/enquiry.service";
import { useApi } from "@/lib/api";
import s from "./page.module.css";

const STATUS_OPTS = [
  { value: "", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
];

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

export default function EnquiriesPage() {
  const { apiFetch } = useApi();
  const [status, setStatus] = useState("");
  const [enquiries, setEnquiries] = useState([]);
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
      </div>

      <div className={s.tableCard}>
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
                  <td className={s.dateCell}>
                    {new Date(e.created_at).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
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
                    {e.query_requirement ?? (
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
    </div>
  );
}
