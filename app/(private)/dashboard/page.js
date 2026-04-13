"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import { fetchAllLeads } from "@/lib/leads";
import { useAuth } from "@/lib/useAuth";
import Header from "@/components/layout/Header";
import Stats from "@/components/dashboard/Stats";
import {
  MessageSquare,
  ArrowRight,
  RefreshCw,
  Activity,
  BarChart3,
} from "lucide-react";

function SkeletonCard() {
  return (
    <div className="bg-white border border-[#e5e5e5] rounded-xl p-6 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-3">
          <div className="h-3 bg-[#e5e5e5] rounded w-20"></div>
          <div className="h-8 bg-[#e5e5e5] rounded w-14"></div>
        </div>
        <div className="w-12 h-12 bg-[#e5e5e5] rounded-xl"></div>
      </div>
    </div>
  );
}

function formatDateTime(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Dashboard() {
  const { isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [leads, setLeads] = useState([]);
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!authLoading) loadData();
  }, [authLoading]);

  const loadData = async (isRefresh = false) => {
    isRefresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const agentId = "432dfda2-f957-4177-aa79-055add708051";
      const [statsRes, chatsRes, allLeads] = await Promise.all([
        apiClient.get(DASHBOARD_ROUTES.stats, { params: { agentId } }),
        apiClient.get(DASHBOARD_ROUTES.chats, { params: { limit: 5 } }),
        fetchAllLeads(),
      ]);
      setStats(statsRes.data);
      setLeads(allLeads);
      setChats(chatsRes.data.data || []);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      isRefresh ? setRefreshing(false) : setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-white">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#e5e5e5] border-t-[#111111] mx-auto"></div>
          <p className="text-sm text-[#888888]">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Header title="Dashboard" />

      <main className="flex-1 overflow-auto bg-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="max-w-7xl mx-auto space-y-6">
          <section className="rounded-2xl border border-[#e7e7e7] bg-gradient-to-r from-[#fafafa] to-[#f3f3f3] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#111111]">Overview</h2>
                <p className="text-sm text-[#777777] mt-1">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
              <button
                onClick={() => loadData(true)}
                disabled={refreshing}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#dcdcdc] bg-white px-4 py-2 text-sm font-medium text-[#555555] transition-colors hover:bg-[#f8f8f8] disabled:opacity-50 sm:w-auto"
              >
                <RefreshCw
                  size={15}
                  className={refreshing ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </section>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : (
            <Stats stats={stats} leads={leads} />
          )}

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <section className="xl:col-span-2 bg-white border border-[#e5e5e5] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e5e5] sm:px-6">
                <div className="flex items-center gap-2">
                  <MessageSquare size={16} className="text-[#888888]" />
                  <h3 className="text-sm font-semibold text-[#111111]">
                    Recent Chats
                  </h3>
                </div>
                <Link
                  href="/chats"
                  className="flex items-center gap-1 text-xs text-[#888888] hover:text-[#111111] transition-colors"
                >
                  View all <ArrowRight size={12} />
                </Link>
              </div>

              {loading ? (
                <div className="p-6 space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="h-10 bg-[#f0f0f0] rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : chats.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#888888]">
                  No chats yet
                </div>
              ) : (
                <ul className="divide-y divide-[#f0f0f0]">
                  {chats.map((chat) => (
                    <li
                      key={chat.id}
                      className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-[#fafafa] sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[#111111] font-mono truncate">
                          {chat.id.slice(0, 8)}…
                        </p>
                        <p className="text-xs text-[#888888]">
                          {formatDateTime(chat.created_at)}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs text-[#888888] font-mono">
                        {chat.agent_id?.slice(0, 8)}…
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white border border-[#e5e5e5] rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-4">
                <Activity size={16} className="text-[#888888]" />
                <h3 className="text-sm font-semibold text-[#111111]">
                  Snapshot
                </h3>
              </div>
              <div className="space-y-3 text-sm">
                <div className="rounded-lg bg-[#f7f7f7] border border-[#ececec] px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wide text-[#888888]">
                    Chats Loaded
                  </p>
                  <p className="text-[#111111] font-semibold mt-0.5">
                    {loading ? "…" : chats.length}
                  </p>
                </div>
                <div className="rounded-lg bg-[#f7f7f7] border border-[#ececec] px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wide text-[#888888]">
                    Last Chat
                  </p>
                  <p className="text-[#111111] font-semibold mt-0.5">
                    {loading ? "…" : formatDateTime(chats[0]?.created_at)}
                  </p>
                </div>
                <div className="rounded-lg bg-[#f7f7f7] border border-[#ececec] px-3 py-2.5">
                  <p className="text-[11px] uppercase tracking-wide text-[#888888]">
                    Scope
                  </p>
                  <p className="text-[#111111] font-semibold mt-0.5">
                    Dashboard stats + latest chats
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#efefef] space-y-2">
                <Link
                  href="/chats"
                  className="w-full inline-flex items-center justify-between rounded-lg border border-[#e6e6e6] px-3 py-2.5 text-sm font-medium text-[#333333] hover:bg-[#fafafa] transition-colors"
                >
                  Open chats
                  <ArrowRight size={14} />
                </Link>
                <Link
                  href="/analytics"
                  className="w-full inline-flex items-center justify-between rounded-lg border border-[#e6e6e6] px-3 py-2.5 text-sm font-medium text-[#333333] hover:bg-[#fafafa] transition-colors"
                >
                  Open analytics
                  <BarChart3 size={14} />
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
