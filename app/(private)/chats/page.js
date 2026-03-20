"use client";

import { useState, useEffect } from "react";
import apiClient from "@/lib/api";
import { DASHBOARD_ROUTES } from "@/lib/dashboardRoutes";
import Header from "@/components/layout/Header";
import ChatsTable from "@/components/dashboard/ChatsTable";

export default function ChatsPage() {
  const [chats, setChats] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadChats();
  }, []);

  const loadChats = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get(DASHBOARD_ROUTES.chatConversations);
      setChats(response.data.data || []);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <Header title="Chats" />

      <main className="flex-1 overflow-auto bg-white px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-6 rounded-2xl border border-[#e7e7e7] bg-gradient-to-r from-[#fafafa] to-[#f3f3f3] p-5 sm:mb-8 sm:p-6">
          <h2 className="text-2xl font-bold text-[#111111]">Chats</h2>
          <p className="mt-1 text-sm text-[#888888]">
            View all bot conversations and read transcripts.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-12 bg-[#f0f0f0] rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : (
          <ChatsTable chats={chats} initialNextCursor={nextCursor} />
        )}
      </main>
    </div>
  );
}
