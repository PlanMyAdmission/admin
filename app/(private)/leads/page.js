"use client";

import { useState, useEffect } from "react";
import apiClient from "@/lib/api";
import Header from "@/components/layout/Header";
import LeadsTable from "@/components/dashboard/LeadsTable";

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    try {
      setIsLoading(true);
      const response = await apiClient.get("/dashboard/leads");
      setLeads(response.data.data || []);
      setNextCursor(response.data.pagination?.nextCursor ?? null);
    } catch (error) {
      console.error("Failed to load leads:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header title="Leads" />

      <main className="flex-1 overflow-auto px-8 py-8 bg-white">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#111111]">Leads</h2>
          <p className="text-sm text-[#888888] mt-1">
            Search, filter, and manage all captured leads.
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-14 bg-[#f0f0f0] rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : (
          <LeadsTable leads={leads} initialNextCursor={nextCursor} />
        )}
      </main>
    </div>
  );
}
