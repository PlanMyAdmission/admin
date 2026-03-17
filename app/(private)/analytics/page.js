"use client";

import { useState, useEffect, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
} from "recharts";
import apiClient from "@/lib/api";
import Header from "@/components/layout/Header";

function fmtDuration(seconds) {
  if (!seconds || seconds < 1) return "—";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}

function fmtNumber(n) {
  if (n === null || n === undefined) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(Math.round(n));
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const DONUT_COLORS = ["#111111", "#555555", "#888888", "#aaaaaa", "#d0d0d0"];

function MetricCell({ label, value, sub, border = true }) {
  return (
    <div className={`px-6 py-5 ${border ? "border-r border-[#e5e5e5]" : ""}`}>
      <p className="text-xs font-medium text-[#888888] whitespace-nowrap">
        {label}
      </p>
      <p className="text-2xl font-bold text-[#111111] mt-1 leading-none">
        {value}
      </p>
      {sub && <p className="text-xs text-[#888888] mt-1">{sub}</p>}
    </div>
  );
}

const PERIODS = [
  { label: "7d", days: 7 },
  { label: "14d", days: 14 },
  { label: "30d", days: 30 },
  { label: "90d", days: 90 },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState(30);
  const [analytics, setAnalytics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeChart, setActiveChart] = useState("conversations");

  const load = useCallback(async (days) => {
    setIsLoading(true);
    try {
      const [analyticsRes, leadsRes] = await Promise.all([
        apiClient.get("/dashboard/analytics", { params: { days } }),
        apiClient.get("/dashboard/leads", { params: { limit: 100 } }),
      ]);
      setAnalytics(analyticsRes.data);
      setLeads(leadsRes.data.data || []);
    } catch (err) {
      console.error("Failed to load analytics", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load(period);
  }, [period, load]);

  const leadStatusData = (() => {
    const counts = {};
    leads.forEach((l) => {
      const s = l.lead_status || "new";
      counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({
        name,
        value,
        fill: DONUT_COLORS[i % DONUT_COLORS.length],
      }));
  })();

  const s = analytics?.summary;
  const daily = analytics?.daily ?? [];
  const hasTokenData = daily.some((d) => d.tokens > 0);

  const chartSeries = {
    conversations: {
      key: "conversations",
      label: "Number of Conversations",
      color: "#3b82f6",
    },
    messages: { key: "messages", label: "Total Messages", color: "#8b5cf6" },
    tokens: { key: "tokens", label: "Total Tokens", color: "#10b981" },
  };
  const activeSeries = chartSeries[activeChart];

  const chartData = daily.map((d) => ({ ...d, date: fmtDate(d.date) }));

  if (isLoading) {
    return (
      <div className="flex flex-col h-screen overflow-hidden">
        <Header title="Analytics" />
        <main className="flex-1 overflow-auto px-8 py-8 bg-white space-y-6">
          <div className="bg-white border border-[#e5e5e5] rounded-xl h-24 animate-pulse" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-white border border-[#e5e5e5] rounded-xl h-72 animate-pulse"
              />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header title="Analytics" />

      <main className="flex-1 overflow-auto px-8 py-8 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#111111]">Analytics</h2>
            <p className="text-sm text-[#888888] mt-1">
              Real metrics from your conversation data.
            </p>
          </div>
          <div className="flex items-center gap-1 bg-[#f5f5f5] rounded-lg p-1">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                onClick={() => setPeriod(p.days)}
                className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                  period === p.days
                    ? "bg-white text-[#111111] shadow-sm"
                    : "text-[#888888] hover:text-[#111111]"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white border border-[#e5e5e5] rounded-xl overflow-x-auto">
            <div className="flex min-w-max">
              <MetricCell
                label="Conversations"
                value={fmtNumber(s?.total_conversations)}
                sub={`last ${period} days`}
              />
              <MetricCell
                label="Avg Duration"
                value={fmtDuration(s?.avg_duration_seconds)}
                sub={
                  s?.max_duration_seconds
                    ? `max ${fmtDuration(s.max_duration_seconds)}`
                    : null
                }
              />
              <MetricCell
                label="Total Messages"
                value={fmtNumber(s?.total_messages)}
                sub={
                  s?.avg_messages_per_conversation > 0
                    ? `${s.avg_messages_per_conversation} avg per chat`
                    : null
                }
              />
              {hasTokenData && (
                <MetricCell
                  label="Total Tokens"
                  value={fmtNumber(s?.total_tokens)}
                  sub={
                    s?.avg_tokens_per_message > 0
                      ? `${s.avg_tokens_per_message} avg per msg`
                      : null
                  }
                />
              )}
              <MetricCell
                label="Active Agents"
                value={fmtNumber(s?.active_agents)}
                sub="unique agents"
                border={false}
              />
            </div>
          </div>

          <div className="bg-white border border-[#e5e5e5] rounded-xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#888888] uppercase tracking-wide">
                  {activeSeries.label}
                </p>
                <p className="text-2xl font-bold text-[#111111] mt-0.5 leading-none">
                  {fmtNumber(
                    daily.reduce((sum, d) => sum + d[activeSeries.key], 0),
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-[#f5f5f5] rounded-lg p-1">
                {Object.entries(chartSeries)
                  .filter(([k]) => k !== "tokens" || hasTokenData)
                  .map(([k]) => (
                    <button
                      key={k}
                      onClick={() => setActiveChart(k)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors capitalize ${
                        activeChart === k
                          ? "bg-white text-[#111111] shadow-sm"
                          : "text-[#888888] hover:text-[#111111]"
                      }`}
                    >
                      {k}
                    </button>
                  ))}
              </div>
            </div>
            <div className="px-2 pb-4">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor={activeSeries.color}
                          stopOpacity={0.15}
                        />
                        <stop
                          offset="95%"
                          stopColor={activeSeries.color}
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#f0f0f0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: "#aaaaaa" }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#aaaaaa" }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={fmtNumber}
                      width={40}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid #e5e5e5",
                        borderRadius: 8,
                        fontSize: 12,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                      }}
                      labelStyle={{ color: "#888888", marginBottom: 4 }}
                      formatter={(v) => [fmtNumber(v), activeSeries.label]}
                    />
                    <Area
                      type="monotone"
                      dataKey={activeSeries.key}
                      stroke={activeSeries.color}
                      strokeWidth={2}
                      fill="url(#areaGrad)"
                      dot={false}
                      activeDot={{
                        r: 4,
                        fill: activeSeries.color,
                        stroke: "white",
                        strokeWidth: 2,
                      }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-48 flex items-center justify-center text-sm text-[#888888]">
                  No data for this period
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-[#e5e5e5] rounded-xl p-6">
              <p className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-1">
                Lead Status Distribution
              </p>
              <p className="text-2xl font-bold text-[#111111] mb-5">
                {fmtNumber(leads.length)}
              </p>
              {leadStatusData.length > 0 ? (
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <ResponsiveContainer width={160} height={160}>
                    <PieChart>
                      <Pie
                        data={leadStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={44}
                        outerRadius={72}
                        paddingAngle={2}
                        dataKey="value"
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#fff",
                          border: "1px solid #e5e5e5",
                          borderRadius: 8,
                          fontSize: 12,
                        }}
                        formatter={(v, name) => [v, name]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <ul className="space-y-2 w-full">
                    {leadStatusData.map((d) => {
                      const total = leadStatusData.reduce(
                        (s, x) => s + x.value,
                        0,
                      );
                      const pct = Math.round((d.value / total) * 100);
                      return (
                        <li
                          key={d.name}
                          className="flex items-center gap-2 text-sm"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ background: d.fill }}
                          />
                          <span className="text-[#111111] capitalize truncate">
                            {d.name}
                          </span>
                          <span className="ml-auto pl-3 font-semibold text-[#111111] shrink-0">
                            {d.value}
                            <span className="font-normal text-xs text-[#888888] ml-1">
                              ({pct}%)
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <p className="text-sm text-[#888888] py-6 text-center">
                  No lead data available
                </p>
              )}
            </div>

            <div className="bg-white border border-[#e5e5e5] rounded-xl p-6">
              <p className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-1">
                Conversation Volume
              </p>
              <p className="text-2xl font-bold text-[#111111] mb-3">
                {fmtDuration(s?.avg_duration_seconds)}
                <span className="text-sm font-normal text-[#888888] ml-2">
                  avg duration
                </span>
              </p>
              {chartData.length > 0 &&
              chartData.some((d) => d.conversations > 0) ? (
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart
                    data={chartData}
                    margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="convGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#f59e0b"
                          stopOpacity={0.15}
                        />
                        <stop
                          offset="95%"
                          stopColor="#f59e0b"
                          stopOpacity={0.01}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#f0f0f0"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 10, fill: "#aaaaaa" }}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                    />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        background: "#fff",
                        border: "1px solid #e5e5e5",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                      formatter={(v) => [v, "Conversations"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="conversations"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#convGrad)"
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-[#888888] py-6 text-center">
                  No data for this period
                </p>
              )}
              <p className="text-xs text-[#aaaaaa] mt-2 text-center">
                Duration measured from first to last message per conversation
              </p>
            </div>
          </div>

          <div className="bg-white border border-[#e5e5e5] rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#f0f0f0]">
              <p className="text-sm font-semibold text-[#111111]">
                Summary — last {period} days
              </p>
            </div>
            <table className="w-full text-sm">
              <tbody className="divide-y divide-[#f5f5f5]">
                {[
                  {
                    label: "Total conversations",
                    value: fmtNumber(s?.total_conversations),
                  },
                  {
                    label: "Average conversation duration",
                    value: fmtDuration(s?.avg_duration_seconds),
                    note: "first → last message",
                  },
                  {
                    label: "Longest conversation",
                    value: fmtDuration(s?.max_duration_seconds),
                  },
                  {
                    label: "Total messages exchanged",
                    value: fmtNumber(s?.total_messages),
                  },
                  {
                    label: "Avg messages per conversation",
                    value:
                      s?.avg_messages_per_conversation > 0
                        ? s.avg_messages_per_conversation
                        : "—",
                  },
                  ...(hasTokenData
                    ? [
                        {
                          label: "Total tokens consumed",
                          value: fmtNumber(s?.total_tokens),
                        },
                        {
                          label: "Avg tokens per message",
                          value:
                            s?.avg_tokens_per_message > 0
                              ? s.avg_tokens_per_message
                              : "—",
                        },
                      ]
                    : []),
                  {
                    label: "Unique agents active",
                    value: fmtNumber(s?.active_agents),
                  },
                ].map(({ label, value, note }) => (
                  <tr key={label} className="hover:bg-[#fafafa]">
                    <td className="px-6 py-3 text-[#555555]">
                      {label}
                      {note && (
                        <span className="ml-2 text-xs text-[#aaaaaa]">
                          ({note})
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3 font-semibold text-[#111111] text-right">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
