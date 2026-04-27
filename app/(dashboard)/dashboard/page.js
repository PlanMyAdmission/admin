"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { analyticsService } from "@/services/analytics.service";
import { agentService } from "@/services/agent.service";
import { useApi } from "@/lib/api";
import s from "./page.module.css";

const C = {
  purple: "#9b8cef",
  yellow: "#fbbf24",
  green: "#4ade80",
  red: "#f87171",
};

const PRESETS = [
  { label: "7d", days: 7, gran: "day" },
  { label: "30d", days: 30, gran: "day" },
  { label: "90d", days: 90, gran: "week" },
];

const TT = {
  contentStyle: {
    background: "#0e1018",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 8,
    fontSize: 12,
  },
  labelStyle: { color: "#f0f0f2", marginBottom: 4 },
  cursor: { stroke: "rgba(255,255,255,0.08)" },
};

function fmtDate(d) {
  if (!d) return "";
  return new Date(String(d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

function fmtMs(ms) {
  if (ms == null) return "—";
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.round(ms)}ms`;
}

function Sk({ w = 80, h = 14 }) {
  return <div className={s.skeleton} style={{ width: w, height: h }} />;
}

export default function DashboardPage() {
  const { apiFetch } = useApi();
  const [agents, setAgents] = useState([]);
  const [agentId, setAgentId] = useState("");
  const [preset, setPreset] = useState(PRESETS[1]);
  const [summary, setSummary] = useState(null);
  const [series, setSeries] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingAgents, setLoadingAgents] = useState(true);

  useEffect(() => {
    agentService(apiFetch)
      .list()
      .then((body) => {
        const items = body?.data?.agents ?? [];
        setAgents(items);
        if (items.length > 0) setAgentId(items[0].id);
      })
      .catch(() => {})
      .finally(() => setLoadingAgents(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!agentId) return;
    const to = new Date().toISOString();
    const from = new Date(Date.now() - preset.days * 86_400_000).toISOString();
    const fetchStats = () => {
      setSummary(null);
      setSeries(null);
      setLoading(true);
      Promise.all([
        analyticsService(apiFetch).summary(agentId, {
          from,
          to,
          metrics: ["volume", "latency", "tools"],
        }),
        analyticsService(apiFetch).series(agentId, {
          from,
          to,
          granularity: preset.gran,
          metrics: ["chats", "sessions", "duration", "response_time"],
        }),
      ])
        .then(([sumBody, serBody]) => {
          setSummary(sumBody?.data ?? null);
          setSeries(serBody?.data ?? null);
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    };
    fetchStats();
  }, [agentId, preset]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loadingAgents) {
    return (
      <div className={s.page}>
        <Sk w={220} h={36} />
      </div>
    );
  }

  if (!loadingAgents && agents.length === 0) {
    return (
      <div className={s.page}>
        <div className={s.empty}>
          No agents found. Create an agent first to see stats.
        </div>
      </div>
    );
  }

  const vol = summary?.volume;
  const lat = summary?.latency;
  const tools = summary?.tools ?? [];
  const durationData = (series?.duration ?? []).map((r) => ({
    ...r,
    avg_s:
      r.avg_duration_ms != null ? +(r.avg_duration_ms / 1000).toFixed(1) : null,
  }));

  return (
    <div className={s.page}>
      <div className={s.controls}>
        <select
          className={s.select}
          value={agentId}
          onChange={(e) => setAgentId(e.target.value)}
        >
          {agents.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
        <div className={s.presets}>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              className={`${s.presetBtn}${preset.label === p.label ? " " + s.presetBtnActive : ""}`}
              onClick={() => setPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className={s.summaryGrid}>
        {[
          { label: "Total Chats", val: vol?.total_chats },
          { label: "Total Sessions", val: vol?.total_sessions },
          {
            label: "Avg First Token",
            val: fmtMs(lat?.avg_first_text_token_ms),
          },
          { label: "Avg VDB Search", val: fmtMs(lat?.avg_vdb_search_ms) },
        ].map(({ label, val }) => (
          <div key={label} className={s.summaryCard}>
            <span className={s.summaryLabel}>{label}</span>
            <span className={s.summaryValue}>
              {loading ? <Sk w={56} h={26} /> : (val ?? "—")}
            </span>
          </div>
        ))}
      </div>

      <div className={s.chartsGrid}>
        <div className={s.chartCard}>
          <div className={s.chartTitle}>Chats Over Time</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={series?.chats ?? []}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gChat" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.purple} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={C.purple} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
              />
              <XAxis
                dataKey="date"
                tickFormatter={fmtDate}
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip {...TT} labelFormatter={fmtDate} />
              <Area
                type="monotone"
                dataKey="count"
                name="Chats"
                stroke={C.purple}
                strokeWidth={2}
                fill="url(#gChat)"
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className={s.chartCard}>
          <div className={s.chartTitle}>Sessions by Channel</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={series?.sessions ?? []}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
              />
              <XAxis
                dataKey="date"
                tickFormatter={fmtDate}
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip {...TT} labelFormatter={fmtDate} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, color: "rgba(240,240,242,0.6)" }}
              />
              <Bar
                dataKey="web"
                name="Web"
                fill={C.purple}
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="voice"
                name="Voice"
                fill={C.yellow}
                radius={[3, 3, 0, 0]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={s.chartCard}>
          <div className={s.chartTitle}>Avg Session Duration</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart
              data={durationData}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
              />
              <XAxis
                dataKey="date"
                tickFormatter={fmtDate}
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                unit="s"
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                {...TT}
                labelFormatter={fmtDate}
                formatter={(v) => [`${v}s`, "Avg Duration"]}
              />
              <Line
                type="monotone"
                dataKey="avg_s"
                name="Avg Duration"
                stroke={C.green}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className={s.chartCard}>
          <div className={s.chartTitle}>Response Times</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart
              data={series?.response_time ?? []}
              margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(255,255,255,0.04)"
              />
              <XAxis
                dataKey="date"
                tickFormatter={fmtDate}
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                unit="ms"
                tick={{ fill: "rgba(240,240,242,0.38)", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                {...TT}
                labelFormatter={fmtDate}
                formatter={(v) => [`${Math.round(v)}ms`]}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 11, color: "rgba(240,240,242,0.6)" }}
              />
              <Line
                type="monotone"
                dataKey="first_text_token_ms"
                name="First Token"
                stroke={C.purple}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="first_audio_chunk_ms"
                name="First Audio"
                stroke={C.yellow}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="vdb_search_ms"
                name="VDB Search"
                stroke={C.green}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {tools.length > 0 && (
        <div className={s.tableCard}>
          <div className={s.tableHeader}>
            <span className={s.tableTitle}>Tool Usage</span>
          </div>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Calls</th>
                <th>Avg Duration</th>
              </tr>
            </thead>
            <tbody>
              {tools.map((t) => (
                <tr key={t.tool_name}>
                  <td className={s.toolName}>{t.tool_name}</td>
                  <td>{t.count}</td>
                  <td>{fmtMs(t.avg_ms)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
