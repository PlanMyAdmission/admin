"use client";

import { useState } from "react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";

const LOG_TYPE_LABELS = {
  stt_session_start: {
    label: "STT connect",
    color: "bg-blue-50 text-blue-500",
  },
  stt_partial: { label: "STT partial", color: "bg-blue-50 text-blue-500" },
  stt_first_partial: {
    label: "STT 1st partial",
    color: "bg-blue-200 text-blue-800",
  },
  stt_final: { label: "STT final", color: "bg-blue-100 text-blue-700" },
  stt_close: { label: "STT close", color: "bg-blue-50 text-blue-400" },
  barge_in: { label: "Barge-in", color: "bg-red-100 text-red-700" },
  llm_request: { label: "User → LLM", color: "bg-amber-100 text-amber-700" },
  llm_stream_start: {
    label: "LLM stream start",
    color: "bg-amber-50 text-amber-500",
  },
  llm_first_token: {
    label: "LLM 1st token",
    color: "bg-amber-200 text-amber-800",
  },
  llm_stream_end: {
    label: "LLM stream end",
    color: "bg-green-50 text-green-500",
  },
  llm_stream_cancel: {
    label: "LLM cancel",
    color: "bg-orange-100 text-orange-700",
  },
  llm_response: { label: "LLM response", color: "bg-green-100 text-green-700" },
  llm_cancel: { label: "LLM abort", color: "bg-orange-100 text-orange-700" },
  llm_error: { label: "LLM error", color: "bg-red-100 text-red-700" },
  tts_connect: { label: "TTS connect", color: "bg-purple-50 text-purple-500" },
  tts_first_audio: {
    label: "TTS 1st audio",
    color: "bg-purple-200 text-purple-800",
  },
  tts_complete: {
    label: "TTS complete",
    color: "bg-purple-100 text-purple-700",
  },
  tts_interrupt: { label: "TTS interrupt", color: "bg-red-100 text-red-600" },
  tts_close: { label: "TTS close", color: "bg-purple-50 text-purple-400" },
  tts_error: { label: "TTS error", color: "bg-red-100 text-red-700" },
};

function LogBadge({ eventType }) {
  const meta = LOG_TYPE_LABELS[eventType] ?? {
    label: eventType,
    color: "bg-gray-100 text-gray-600",
  };
  return (
    <span
      className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${meta.color}`}
    >
      {meta.label}
    </span>
  );
}

function TimingBadge({ metadata }) {
  const ms =
    metadata?.elapsedMs ??
    metadata?.connectMs ??
    metadata?.ttfbMs ??
    metadata?.ttftMs ??
    null;
  if (ms == null) return null;
  const label =
    metadata?.ttfbMs != null
      ? `TTFB ${metadata.ttfbMs}ms`
      : metadata?.ttftMs != null
        ? `TTFT ${metadata.ttftMs}ms`
        : metadata?.connectMs != null
          ? `connect ${metadata.connectMs}ms`
          : `${ms}ms`;
  return (
    <span className="inline-block text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-700">
      {label}
    </span>
  );
}

export default function LogsPanel({ chatId }) {
  const [logs, setLogs] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  if (logs === null && loading) {
    apiClient
      .get(DASHBOARD_ROUTES.chatLogs(chatId), { params: { limit: 300 } })
      .then((res) => setLogs(res.data.data || []))
      .catch(() => setError("Failed to load logs."))
      .finally(() => setLoading(false));
  }

  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-10 bg-[#f0f0f0] rounded animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
        {error}
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <p className="text-center text-sm text-[#888888] py-8">
        No diagnostic logs for this conversation.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {logs.map((log) => (
        <div
          key={log.id}
          className="rounded-xl border border-[#e5e5e5] bg-[#fafafa] px-4 py-2.5"
        >
          <div className="flex items-center gap-2 mb-1">
            <LogBadge eventType={log.event_type} />
            <TimingBadge metadata={log.metadata} />
            <span className="text-[10px] text-[#888888] ml-auto">
              {log.created_at
                ? new Date(log.created_at).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                  })
                : ""}
            </span>
          </div>
          {log.content && (
            <p className="text-xs text-[#333333] whitespace-pre-wrap break-words">
              {log.content}
            </p>
          )}
          {log.metadata && Object.keys(log.metadata).length > 0 && (
            <details className="mt-1">
              <summary className="text-[10px] text-[#aaaaaa] cursor-pointer select-none">
                metadata
              </summary>
              <pre className="text-[10px] text-[#666666] mt-1 overflow-x-auto">
                {JSON.stringify(log.metadata, null, 2)}
              </pre>
            </details>
          )}
        </div>
      ))}
    </div>
  );
}
