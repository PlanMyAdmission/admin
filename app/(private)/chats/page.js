"use client";

import { useState, useEffect } from "react";
import apiClient from "@/lib/api";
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
      const response = await apiClient.get("/dashboard/chats");
      setChats(response.data.data || []);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch (error) {
      console.error("Failed to load chats:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header title="Chats" />

      <main className="flex-1 overflow-auto px-8 py-8 bg-white">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#111111]">Chats</h2>
          <p className="text-sm text-[#888888] mt-1">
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
