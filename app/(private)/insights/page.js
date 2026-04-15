"use client";

import { useState, useEffect, useCallback } from "react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import Header from "@/components/layout/Header";
import {
  MessageSquare,
  AlertTriangle,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";

function timeAgo(iso) {
  if (!iso) return "unknown";
  const date = new Date(iso);
  if (isNaN(date.getTime())) return "unknown";
  const diff = Date.now() - date.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function Badge({ children, color = "gray" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700 border-blue-200",
    amber: "bg-amber-50 text-amber-700 border-amber-200",
    purple: "bg-purple-50 text-purple-700 border-purple-200",
    gray: "bg-gray-50 text-gray-600 border-gray-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[color]}`}
    >
      {children}
    </span>
  );
}

function QuestionCard({ items, icon: Icon, iconColor, title, badge }) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? items : items.slice(0, 5);

  return (
    <div className="rounded-xl border border-[#e5e5e5] bg-white overflow-hidden">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-[#f0f0f0]">
        <div
          className={`w-8 h-8 rounded-lg flex items-center justify-center ${iconColor}`}
        >
          <Icon size={16} strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-[#111111]">{title}</h3>
        </div>
        <Badge color={badge.color}>{badge.text}</Badge>
      </div>
      <ul className="divide-y divide-[#f5f5f5]">
        {shown.map((item, i) => (
          <li
            key={i}
            className="px-5 py-3 hover:bg-[#fafafa] transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="mt-0.5 text-xs font-bold text-[#aaaaaa] w-5 shrink-0 text-right">
                {i + 1}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#111111] font-medium">
                  {item.question || item.topic}
                </p>
                {item.reason && (
                  <p className="text-xs text-[#888888] mt-1">{item.reason}</p>
                )}
                {item.description && (
                  <p className="text-xs text-[#888888] mt-1">
                    {item.description}
                  </p>
                )}
                {item.sample_messages?.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {item.sample_messages.map((msg, j) => (
                      <p
                        key={j}
                        className="text-xs text-[#888888] italic pl-3 border-l-2 border-[#e5e5e5]"
                      >
                        &ldquo;{msg}&rdquo;
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {items.length > 5 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-medium text-[#888888] hover:text-[#111111] border-t border-[#f0f0f0] transition-colors"
        >
          {expanded ? (
            <>
              Show less <ChevronUp size={14} />
            </>
          ) : (
            <>
              Show all {items.length} <ChevronDown size={14} />
            </>
          )}
        </button>
      )}
      {items.length === 0 && (
        <p className="px-5 py-6 text-sm text-[#aaaaaa] text-center">
          None found in this report
        </p>
      )}
    </div>
  );
}

export default function InsightsPage() {
  const [reports, setReports] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [keywordData, setKeywordData] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [insightsRes, keywordsRes] = await Promise.all([
        apiClient.get(DASHBOARD_ROUTES.insights, { params: { limit: 20 } }),
        apiClient.get(DASHBOARD_ROUTES.keywords, { params: { limit: 1 } }),
      ]);
      setReports(insightsRes.data?.data || []);
      setKeywordData(keywordsRes.data?.current || null);
    } catch (err) {
      console.error("Failed to load insights", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const report = reports[activeIdx];

  if (loading) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <Header title="Insights" />
        <main className="flex-1 overflow-auto bg-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8 space-y-6">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-white border border-[#e5e5e5] rounded-xl h-48 animate-pulse"
            />
          ))}
        </main>
      </div>
    );
  }

  if (!reports.length) {
    return (
      <div className="flex h-full flex-col overflow-hidden">
        <Header title="Insights" />
        <main className="flex-1 overflow-auto bg-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#f5f5f5] flex items-center justify-center mb-4">
              <BookOpen size={24} className="text-[#aaaaaa]" />
            </div>
            <h2 className="text-lg font-semibold text-[#111111] mb-1">
              No insight reports yet
            </h2>
            <p className="text-sm text-[#888888] max-w-sm">
              The insight service analyzes conversations every 10 minutes.
              Reports will appear here once the first analysis completes.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Header title="Insights" />

      <main className="flex-1 overflow-auto bg-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 rounded-2xl border border-[#e7e7e7] bg-gradient-to-r from-[#fafafa] to-[#f3f3f3] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#111111]">
                Conversation Insights
              </h2>
              <p className="text-sm text-[#888888] mt-1">
                AI-generated analysis of chatbot conversations. Identifies
                patterns, gaps, and training opportunities.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-[#aaaaaa]" />
              <span className="text-xs text-[#888888]">
                Last report: {timeAgo(report.created_at)}
              </span>
            </div>
          </div>
        </div>

        {reports.length > 1 && (
          <div className="mb-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-[#f5f5f5] p-1">
            {reports.map((r, i) => {
              const date = new Date(r.created_at);
              const dateStr = isNaN(date.getTime())
                ? "Unknown"
                : date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  });
              return (
                <button
                  key={r.id}
                  onClick={() => setActiveIdx(i)}
                  className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeIdx === i
                      ? "bg-white text-[#111111] shadow-sm"
                      : "text-[#888888] hover:text-[#111111]"
                  }`}
                >
                  {dateStr}
                </button>
              );
            })}
          </div>
        )}

        {report.summary && (
          <div className="mb-6 rounded-xl border border-[#e5e5e5] bg-white p-5">
            <p className="text-xs font-semibold text-[#888888] uppercase tracking-wide mb-2">
              Executive Summary
            </p>
            <p className="text-sm text-[#333333] leading-relaxed">
              {report.summary}
            </p>
            <p className="text-xs text-[#aaaaaa] mt-3">
              Based on {report.chats_analyzed} conversations analyzed
            </p>
            {keywordData && (
              <div className="mb-6 rounded-xl border border-[#e5e5e5] bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-[#f0f0f0]">
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Keyword Cloud
                  </h3>
                  <p className="text-xs text-[#888888] mt-1">
                    Most common topics from{" "}
                    {keywordData.messages_analyzed.toLocaleString()} user
                    messages
                  </p>
                </div>
                <div className="px-5 py-6">
                  <div className="flex flex-wrap gap-3 justify-center items-center min-h-[200px]">
                    {(keywordData.keywords || [])
                      .slice(0, 60)
                      .map((kw, idx) => {
                        const maxCount = keywordData.keywords[0]?.count || 1;
                        const minCount =
                          keywordData.keywords[keywordData.keywords.length - 1]
                            ?.count || 1;
                        const normalized =
                          (kw.count - minCount) / (maxCount - minCount || 1);
                        const fontSize = 12 + normalized * 24;
                        const intensity = Math.floor(kw.weight * 255);
                        const gray = 255 - intensity;
                        const color = `rgb(${gray}, ${gray}, ${gray})`;

                        return (
                          <span
                            key={idx}
                            style={{
                              fontSize: `${fontSize}px`,
                              color: color,
                              fontWeight:
                                kw.count > maxCount * 0.7 ? "600" : "400",
                            }}
                            className="hover:text-black transition-colors cursor-default"
                            title={`${kw.word}: ${kw.count} occurrences`}
                          >
                            {kw.word}
                          </span>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="space-y-6">
          <QuestionCard
            items={report.top_questions || []}
            icon={MessageSquare}
            iconColor="bg-blue-50 text-blue-500"
            title="Top Repeated Questions"
            badge={{
              text: `${(report.top_questions || []).length} found`,
              color: "blue",
            }}
          />

          <QuestionCard
            items={report.unanswered_questions || []}
            icon={AlertTriangle}
            iconColor="bg-amber-50 text-amber-500"
            title="Poorly Answered Questions"
            badge={{
              text: `${(report.unanswered_questions || []).length} found`,
              color: "amber",
            }}
          />

          <QuestionCard
            items={report.training_gaps || []}
            icon={BookOpen}
            iconColor="bg-purple-50 text-purple-500"
            title="Training Gaps"
            badge={{
              text: `${(report.training_gaps || []).length} topics`,
              color: "purple",
            }}
          />
        </div>
      </main>
    </div>
  );
}
