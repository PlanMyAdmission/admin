"use client";

import {
  MessageSquare,
  Bot,
  Hash,
  Clock,
  Layers,
  CircleHelp,
} from "lucide-react";

function fmtNumber(n) {
  if (n === null || n === undefined) return "—";
  const num = Number(n);
  if (isNaN(num)) return "—";
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString();
}

function fmtDuration(seconds) {
  if (!seconds || Number(seconds) < 1) return null;
  const s = Number(seconds);
  const m = Math.floor(s / 60);
  const rem = Math.round(s % 60);
  return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
}

function StatCard({ label, value, sub, icon: Icon, accent }) {
  return (
    <div className="bg-white border border-[#e5e5e5] rounded-2xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-[#888888] uppercase tracking-widest">
          {label}
        </p>
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center ${accent}`}
        >
          <Icon size={16} strokeWidth={2} />
        </div>
      </div>
      <div>
        <p className="text-4xl font-bold text-[#111111] leading-none tabular-nums">
          {value}
        </p>
        {sub && <p className="text-xs text-[#888888] mt-2">{sub}</p>}
      </div>
    </div>
  );
}

export default function Stats({ stats, leads = [] }) {
  const duration = fmtDuration(stats?.avg_duration_seconds);
  const totalSessions = Number(stats?.total_sessions ?? 0);
  const sessionsWithQuestion = Number(
    stats?.sessions_with_customer_question ?? 0,
  );
  const questionRate =
    totalSessions > 0
      ? `${Math.round((sessionsWithQuestion / totalSessions) * 100)}% of sessions`
      : null;

  const cards = [
    {
      label: "Total Conversations",
      value: fmtNumber(stats?.total_chats),
      sub:
        stats?.chats_last_30_days > 0
          ? `${fmtNumber(stats.chats_last_30_days)} in the last 30 days`
          : "All time",
      icon: MessageSquare,
      accent: "bg-blue-50 text-blue-500",
    },
    {
      label: "Total Sessions",
      value: fmtNumber(totalSessions),
      sub: "Conversation segments by inactivity gap",
      icon: Layers,
      accent: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Sessions With Question",
      value: fmtNumber(sessionsWithQuestion),
      sub: questionRate ?? "No sessions yet",
      icon: CircleHelp,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Active Leads",
      value: fmtNumber(stats?.total_active_leads),
      sub: "Leads with captured user info",
      icon: Bot,
      accent: "bg-violet-50 text-violet-500",
    },
    {
      label: "Total Messages",
      value: fmtNumber(stats?.total_messages),
      sub: "Across all conversations",
      icon: Hash,
      accent: "bg-amber-50 text-amber-500",
    },
    {
      label: "Avg Duration",
      value: duration ?? "—",
      sub: "First to last message per chat",
      icon: Clock,
      accent: "bg-emerald-50 text-emerald-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}
