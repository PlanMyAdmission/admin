"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import apiClient from "@/lib/api";
import { useAuth } from "@/lib/useAuth";
import Header from "@/components/layout/Header";
import Stats from "@/components/dashboard/Stats";
import { MessageSquare, Users, ArrowRight, RefreshCw } from "lucide-react";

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

function StatusBadge({ status }) {
  const map = {
    converted: "bg-emerald-100 text-emerald-700",
    qualified: "bg-blue-100 text-blue-700",
    contacted: "bg-amber-100 text-amber-700",
    lost: "bg-red-100 text-red-700",
    new: "bg-[#f0f0f0] text-[#555555]",
    active: "bg-blue-100 text-blue-700",
    completed: "bg-emerald-100 text-emerald-700",
    archived: "bg-[#f0f0f0] text-[#555555]",
  };
  const cls = map[status] || "bg-[#f0f0f0] text-[#555555]";
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${cls}`}
    >
      {status || "new"}
    </span>
  );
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
      const [statsRes, leadsRes, chatsRes] = await Promise.all([
        apiClient.get("/dashboard/stats"),
        apiClient.get("/dashboard/leads", { params: { limit: 5 } }),
        apiClient.get("/dashboard/chats", { params: { limit: 5 } }),
      ]);
      setStats(statsRes.data);
      setLeads(leadsRes.data.data || []);
      setChats(chatsRes.data.data || []);
    } catch {
      setError("Failed to load dashboard data.");
    } finally {
      isRefresh ? setRefreshing(false) : setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="text-center space-y-3">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#e5e5e5] border-t-[#111111] mx-auto"></div>
          <p className="text-sm text-[#888888]">Loading…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header title="Dashboard" />

      <main className="flex-1 overflow-auto px-8 py-8 bg-white">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-[#111111]">Overview</h2>
            <p className="text-sm text-[#888888] mt-1">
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
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#555555] border border-[#e5e5e5] rounded-lg hover:bg-[#f5f5f5] transition-colors disabled:opacity-50"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : (
          <Stats stats={stats} />
        )}

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#e5e5e5] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-[#888888]" />
                <h3 className="text-sm font-semibold text-[#111111]">
                  Recent Leads
                </h3>
              </div>
              <Link
                href="/leads"
                className="flex items-center gap-1 text-xs text-[#888888] hover:text-[#111111] transition-colors"
              >
                View all <ArrowRight size={12} />
              </Link>
            </div>

            {loading ? (
              <div className="p-6 space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-10 bg-[#f0f0f0] rounded animate-pulse"
                  />
                ))}
              </div>
            ) : leads.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#888888]">
                No leads yet
              </div>
            ) : (
              <ul className="divide-y divide-[#f0f0f0]">
                {leads.map((lead) => (
                  <li
                    key={lead.id}
                    className="flex items-center justify-between px-6 py-3 hover:bg-[#fafafa]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111111] truncate">
                        {lead.user_info?.name ||
                          lead.user_info?.email ||
                          lead.user_info?.phone ||
                          `Anonymous · ${lead.id.slice(0, 8)}`}
                      </p>
                      <p className="text-xs text-[#888888] truncate">
                        {lead.user_info?.name
                          ? lead.user_info.email || lead.user_info.phone || null
                          : lead.user_info?.email
                            ? lead.user_info.phone || null
                            : null}
                      </p>
                    </div>
                    <div className="ml-4 shrink-0">
                      <StatusBadge status={lead.lead_status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white border border-[#e5e5e5] rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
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
                {[...Array(4)].map((_, i) => (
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
                    className="flex items-center justify-between px-6 py-3 hover:bg-[#fafafa]"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#111111] font-mono truncate">
                        {chat.id.slice(0, 8)}…
                      </p>
                      <p className="text-xs text-[#888888]">
                        {chat.created_at
                          ? new Date(chat.created_at).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </p>
                    </div>
                    <p className="ml-4 shrink-0 text-xs text-[#888888] font-mono">
                      {chat.agent_id?.slice(0, 8)}…
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
