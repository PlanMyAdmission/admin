"use client";

import { useState } from "react";
import {
  X,
  Download,
  MessageSquare,
  Activity,
  Monitor,
  Star,
} from "lucide-react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import { downloadApiFile } from "@/lib/download";
import LogsPanel from "./LogsPanel";
import { CLIENT_EVENT_LABELS } from "./chatFormatters";

export default function TranscriptPanel({ chatId, onClose }) {
  const [messages, setMessages] = useState(null);
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [conversationRating, setConversationRating] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("transcript");
  const [isExporting, setIsExporting] = useState(false);

  if (messages === null && loading) {
    Promise.all([
      apiClient.get(DASHBOARD_ROUTES.chatTranscript(chatId), {
        params: { limit: 100 },
      }),
      apiClient.get(DASHBOARD_ROUTES.chatLogs(chatId), {
        params: { limit: 300, sortOrder: "asc" },
      }),
      apiClient.get(DASHBOARD_ROUTES.chatById(chatId)),
    ])
      .then(([transcriptRes, logsRes, chatRes]) => {
        const transcript = transcriptRes.data.data || [];
        const clientEvents = (logsRes.data.data || [])
          .filter((log) => log.event_type?.startsWith("client_"))
          .map((log) => ({
            id: `event-${log.id}`,
            role: "system",
            content: CLIENT_EVENT_LABELS[log.event_type] ?? log.content,
            created_at: log.created_at,
          }));
        const merged = [...transcript, ...clientEvents].sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at),
        );
        setMessages(merged);
        if (chatRes.data?.device_info) {
          setDeviceInfo(chatRes.data.device_info);
        }
        if (chatRes.data?.user_info?.conversationRating) {
          setConversationRating(chatRes.data.user_info.conversationRating);
        }
      })
      .catch(() => setError("Failed to load transcript."))
      .finally(() => setLoading(false));
  }

  const handleExport = async (format) => {
    setIsExporting(true);
    try {
      await downloadApiFile(DASHBOARD_ROUTES.chatTranscriptExport(chatId), {
        params: { format },
        fallbackFilename: `transcript-${chatId}.${format}`,
      });
    } catch (exportError) {
      console.error("Failed to export transcript", exportError);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="w-full max-w-lg bg-white shadow-xl flex flex-col h-full">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e5e5e5]">
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              Conversation Detail
            </p>
            <p className="text-xs text-[#888888] font-mono mt-0.5">{chatId}</p>
            {conversationRating && (
              <div className="flex items-center gap-0.5 mt-1">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    size={12}
                    className={
                      i < conversationRating
                        ? "text-amber-400 fill-amber-400"
                        : "text-[#e0e0e0]"
                    }
                  />
                ))}
                <span className="text-[10px] text-[#888888] ml-1">
                  User rating
                </span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {activeTab === "transcript" && (
              <div className="relative group">
                <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#e5e5e5] rounded-lg hover:bg-[#f5f5f5] transition-colors">
                  <Download size={13} />
                  {isExporting ? "Exporting…" : "Export"}
                </button>
                <div className="absolute right-0 top-full mt-1 bg-white border border-[#e5e5e5] rounded-lg shadow-lg overflow-hidden hidden group-hover:block z-10">
                  <button
                    onClick={() => handleExport("json")}
                    disabled={isExporting}
                    className="block w-full text-left px-4 py-2 text-xs hover:bg-[#f5f5f5]"
                  >
                    JSON
                  </button>
                  <button
                    onClick={() => handleExport("csv")}
                    disabled={isExporting}
                    className="block w-full text-left px-4 py-2 text-xs hover:bg-[#f5f5f5]"
                  >
                    CSV
                  </button>
                </div>
              </div>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-[#888888] hover:text-[#111111] hover:bg-[#f5f5f5] rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="flex border-b border-[#e5e5e5]">
          <button
            onClick={() => setActiveTab("transcript")}
            className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors border-b-2 -mb-px ${
              activeTab === "transcript"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#888888] hover:text-[#555555]"
            }`}
          >
            <MessageSquare size={13} />
            Transcript
          </button>
          <button
            onClick={() => setActiveTab("logs")}
            className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors border-b-2 -mb-px ${
              activeTab === "logs"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#888888] hover:text-[#555555]"
            }`}
          >
            <Activity size={13} />
            STT / TTS / LLM Logs
          </button>
          <button
            onClick={() => setActiveTab("device")}
            className={`flex items-center gap-1.5 px-5 py-3 text-xs font-medium transition-colors border-b-2 -mb-px ${
              activeTab === "device"
                ? "border-[#111111] text-[#111111]"
                : "border-transparent text-[#888888] hover:text-[#555555]"
            }`}
          >
            <Monitor size={13} />
            Device
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === "transcript" ? (
            <div className="space-y-3">
              {loading && (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className={`h-16 bg-[#f0f0f0] rounded-xl animate-pulse ${i % 2 === 0 ? "mr-12" : "ml-12"}`}
                    />
                  ))}
                </div>
              )}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  {error}
                </div>
              )}
              {!loading && !error && messages?.length === 0 && (
                <p className="text-center text-sm text-[#888888] py-8">
                  No messages in this chat
                </p>
              )}
              {!loading &&
                messages?.map((msg) => {
                  const isUser = msg.role === "user";
                  if (msg.role === "system") {
                    return (
                      <div key={msg.id} className="flex justify-center">
                        <div className="max-w-[92%] rounded-xl px-3 py-2 bg-[#f7f7f7] border border-[#e5e5e5]">
                          <p className="text-xs text-[#555555] text-center">
                            {msg.content}
                          </p>
                          <p className="text-[10px] mt-1 text-[#aaaaaa] text-center">
                            {msg.created_at
                              ? new Date(msg.created_at).toLocaleTimeString(
                                  "en-US",
                                  {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )
                              : ""}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                          isUser
                            ? "bg-[#111111] text-white rounded-br-sm"
                            : "bg-[#f0f0f0] text-[#111111] rounded-bl-sm"
                        }`}
                      >
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">
                          {msg.content}
                        </p>
                        <p
                          className={`text-xs mt-1.5 ${isUser ? "text-white/50" : "text-[#888888]"}`}
                        >
                          {msg.created_at
                            ? new Date(msg.created_at).toLocaleTimeString(
                                "en-US",
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                },
                              )
                            : ""}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          ) : activeTab === "device" ? (
            <DeviceInfoPanel deviceInfo={deviceInfo} loading={loading} />
          ) : (
            <LogsPanel chatId={chatId} />
          )}
        </div>
      </div>
    </div>
  );
}

const DEVICE_LABELS = {
  browser: "Browser",
  os: "OS",
  userAgent: "User Agent",
  platform: "Platform",
  language: "Language",
  timezone: "Timezone",
  viewport: "Viewport",
  screen: "Screen",
  deviceMemory: "Device Memory",
  hardwareConcurrency: "CPU Cores",
  connectionType: "Connection",
  cookiesEnabled: "Cookies",
  touchSupport: "Touch",
};

function DeviceInfoPanel({ deviceInfo, loading }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-8 bg-[#f0f0f0] rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (!deviceInfo || Object.keys(deviceInfo).length === 0) {
    return (
      <p className="text-center text-sm text-[#888888] py-8">
        No device information available
      </p>
    );
  }

  return (
    <div className="space-y-1">
      {Object.entries(deviceInfo).map(([key, value]) => {
        if (value == null || value === "") return null;
        const label = DEVICE_LABELS[key] || key;
        const display =
          typeof value === "object" ? JSON.stringify(value) : String(value);
        return (
          <div
            key={key}
            className="flex items-start gap-3 py-2 border-b border-[#f0f0f0] last:border-0"
          >
            <span className="text-xs font-medium text-[#888888] w-28 shrink-0">
              {label}
            </span>
            <span className="text-xs text-[#111111] break-all">{display}</span>
          </div>
        );
      })}
    </div>
  );
}
