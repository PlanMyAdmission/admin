"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { getUser } from "@/lib/auth";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (getUser()) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f7f7f7] via-[#f3f3f3] to-[#eeeeee] flex items-center justify-center px-4">
      <div className="text-center rounded-2xl border border-[#e5e5e5] bg-white px-8 py-10 shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#111111] text-white text-lg font-bold">
          AB
        </div>
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#e5e5e5] border-t-[#111111]"></div>
        <p className="mt-4 text-sm text-[#666666]">Redirecting...</p>
      </div>
    </div>
  );
}
