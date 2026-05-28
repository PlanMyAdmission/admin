"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { analyticsService } from "@/services/analytics.service";
import { useApi } from "@/lib/api";
import { fmtMs } from "@/lib/fmt";
import DateRangeControls from "@/components/ui/DateRangeControls";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import s from "./page.module.css";

const DEFAULT_PRESET = 30;

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysAgoStr(days) {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function SummaryCard({ label, value, sub }) {
  return (
    <div className={s.card}>
      <div className={s.cardLabel}>{label}</div>
      <div className={s.cardValue}>{value ?? "—"}</div>
      {sub && <div className={s.cardSub}>{sub}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const { apiFetch } = useApi();

  const [preset, setPreset] = useState(DEFAULT_PRESET);
  const [from, setFrom] = useState(daysAgoStr(DEFAULT_PRESET));
  const [to, setTo] = useState(todayStr());

  const [summary, setSummary] = useState(null);
  const [series, setSeries] = useState(null);
  const [tools, setTools] = useState(null);
  const [activeSessions, setActiveSessions] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeSessionsIntervalRef = useRef(null);

  const fetchData = useCallback(
    async (fromVal, toVal) => {
      setLoading(true);
      const svc = analyticsService(apiFetch);
      try {
        const [summaryRes, seriesRes] = await Promise.all([
          svc.getSummary({
            from: new Date(fromVal).toISOString(),
            to: new Date(toVal + "T23:59:59").toISOString(),
            metrics: ["volume", "latency", "tools"],
          }),
          svc.getSeries({
            from: new Date(fromVal).toISOString(),
            to: new Date(toVal + "T23:59:59").toISOString(),
            granularity: "day",
            metrics: ["sessions", "chats", "duration", "response_time"],
          }),
        ]);
        if (summaryRes?.data) {
          setSummary(summaryRes.data);
          setTools(summaryRes.data.tools ?? null);
        }
        if (seriesRes?.data) setSeries(seriesRes.data);
      } catch (_) {}
      setLoading(false);
    },
    [apiFetch],
  );

  const fetchActiveSessions = useCallback(async () => {
    try {
      const res = await analyticsService(apiFetch).getActiveSessions();
      if (res?.data) setActiveSessions(res.data);
    } catch (_) {}
  }, [apiFetch]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchData(from, to);
  }, [from, to, fetchData]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchActiveSessions();
    activeSessionsIntervalRef.current = setInterval(fetchActiveSessions, 15000);
    return () => clearInterval(activeSessionsIntervalRef.current);
  }, [fetchActiveSessions]);

  const handleRangeChange = ({ preset: p, from: f, to: t }) => {
    setPreset(p);
    setFrom(f);
    setTo(t);
  };

  const vol = summary?.volume;
  const lat = summary?.latency;

  return (
    <div className={s.page}>
      <div className={s.toolbar}>
        <DateRangeControls
          preset={preset}
          from={from}
          to={to}
          onChange={handleRangeChange}
        />
      </div>

      <div className={s.cards}>
        <SummaryCard
          label="Total Chats"
          value={vol?.total_chats?.toLocaleString()}
        />
        <SummaryCard
          label="Total Sessions"
          value={vol?.total_sessions?.toLocaleString()}
          sub={
            vol?.sessions_by_channel
              ? `Web: ${vol.sessions_by_channel.web?.total_sessions ?? 0} · Voice: ${vol.sessions_by_channel.voice?.total_sessions ?? 0}`
              : null
          }
        />
        <SummaryCard
          label="Avg First Token"
          value={
            lat?.avg_first_text_token_ms != null
              ? fmtMs(lat.avg_first_text_token_ms)
              : null
          }
        />
        <SummaryCard
          label="Avg VDB Search"
          value={
            lat?.avg_vdb_search_ms != null ? fmtMs(lat.avg_vdb_search_ms) : null
          }
        />
        <SummaryCard
          label="Active Sessions"
          value={activeSessions?.total ?? "—"}
          sub={
            activeSessions?.by_channel
              ? `Web: ${activeSessions.by_channel.web ?? 0} · Voice: ${activeSessions.by_channel.voice ?? 0}`
              : null
          }
        />
      </div>

      {loading && !series && (
        <div className={s.skeletonGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={s.skeletonChart} />
          ))}
        </div>
      )}

      {series && <DashboardCharts series={series} tools={tools} />}
    </div>
  );
}
