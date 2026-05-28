"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  LineChart,
  Area,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { fmtDate, fmtMs } from "@/lib/fmt";
import s from "./DashboardCharts.module.css";

const tickStyle = { fill: "rgba(240,240,242,0.4)", fontSize: 11 };
const gridStyle = { stroke: "rgba(255,255,255,0.05)" };

function chartDate(val) {
  return fmtDate(val, { day: "numeric", month: "short" });
}

function SessionsChart({ data }) {
  return (
    <div className={s.chartCard}>
      <div className={s.chartTitle}>Sessions by Channel</div>
      <ResponsiveContainer width="100%" height={220}>
        <ComposedChart
          data={data}
          margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
          <XAxis dataKey="date" tickFormatter={chartDate} tick={tickStyle} />
          <YAxis tick={tickStyle} />
          <Tooltip
            contentStyle={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelFormatter={(v) => chartDate(v)}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="web"
            name="Web"
            fill="rgba(155,140,239,0.7)"
            radius={[3, 3, 0, 0]}
          />
          <Bar
            dataKey="voice"
            name="Voice"
            fill="rgba(244,0,118,0.6)"
            radius={[3, 3, 0, 0]}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

function ChatsChart({ data }) {
  return (
    <div className={s.chartCard}>
      <div className={s.chartTitle}>Chats Over Time</div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id="chatsGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="rgba(155,140,239,0.4)" />
              <stop offset="95%" stopColor="rgba(155,140,239,0)" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
          <XAxis dataKey="date" tickFormatter={chartDate} tick={tickStyle} />
          <YAxis tick={tickStyle} />
          <Tooltip
            contentStyle={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelFormatter={(v) => chartDate(v)}
          />
          <Area
            type="monotone"
            dataKey="count"
            name="Chats"
            stroke="var(--purple-light)"
            fill="url(#chatsGrad)"
            strokeWidth={2}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function DurationChart({ data }) {
  const formatted = data.map((r) => ({
    ...r,
    avg_s:
      r.avg_duration_ms != null ? +(r.avg_duration_ms / 1000).toFixed(1) : null,
  }));
  return (
    <div className={s.chartCard}>
      <div className={s.chartTitle}>Avg Session Duration</div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart
          data={formatted}
          margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
        >
          <defs>
            <linearGradient id="durGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="rgba(244,0,118,0.3)" />
              <stop offset="95%" stopColor="rgba(244,0,118,0)" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
          <XAxis dataKey="date" tickFormatter={chartDate} tick={tickStyle} />
          <YAxis tick={tickStyle} unit="s" />
          <Tooltip
            contentStyle={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelFormatter={(v) => chartDate(v)}
            formatter={(v) => [`${v}s`, "Avg Duration"]}
          />
          <Area
            type="monotone"
            dataKey="avg_s"
            name="Avg Duration (s)"
            stroke="var(--purple)"
            fill="url(#durGrad)"
            strokeWidth={2}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function ResponseTimeChart({ data }) {
  return (
    <div className={s.chartCard}>
      <div className={s.chartTitle}>Response Times</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart
          data={data}
          margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" {...gridStyle} />
          <XAxis dataKey="date" tickFormatter={chartDate} tick={tickStyle} />
          <YAxis tick={tickStyle} tickFormatter={(v) => fmtMs(v)} />
          <Tooltip
            contentStyle={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontSize: 12,
            }}
            labelFormatter={(v) => chartDate(v)}
            formatter={(v) => [fmtMs(v)]}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line
            type="monotone"
            dataKey="first_text_token_ms"
            name="Text Token"
            stroke="rgba(155,140,239,0.9)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="vdb_search_ms"
            name="VDB Search"
            stroke="rgba(244,0,118,0.8)"
            strokeWidth={2}
            dot={false}
          />
          <Line
            type="monotone"
            dataKey="first_audio_chunk_ms"
            name="Audio Chunk"
            stroke="rgba(74,222,128,0.8)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function ToolsTable({ tools }) {
  if (!tools?.length) return null;
  return (
    <div className={s.chartCard}>
      <div className={s.chartTitle}>Tool Usage</div>
      <div className={s.tableScroll}>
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
                <td>{t.count.toLocaleString()}</td>
                <td>{fmtMs(t.avg_ms)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function DashboardCharts({ series, tools }) {
  if (!series) return null;
  return (
    <div className={s.grid}>
      {series.sessions?.length > 0 && <SessionsChart data={series.sessions} />}
      {series.chats?.length > 0 && <ChatsChart data={series.chats} />}
      {series.duration?.length > 0 && <DurationChart data={series.duration} />}
      {series.response_time?.length > 0 && (
        <ResponseTimeChart data={series.response_time} />
      )}
      {tools?.length > 0 && <ToolsTable tools={tools} />}
    </div>
  );
}
