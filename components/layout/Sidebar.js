"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

import { getUser, logout as authLogout } from "@/lib/auth";

const UNSET = Symbol();
let _userCache = UNSET;
function getUserSnapshot() {
  if (typeof window === "undefined") return null;
  if (_userCache === UNSET) _userCache = getUser();
  return _userCache;
}

import {
  LayoutDashboard,
  MessageSquare,
  FileText,
  BarChart2,
  Lightbulb,
  LogOut,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Chats", href: "/chats", icon: MessageSquare },
  { name: "Messages", href: "/messages", icon: FileText },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
  { name: "Insights", href: "/insights", icon: Lightbulb },
];

export default function Sidebar() {
  const pathname = usePathname();
  const user = useSyncExternalStore(
    () => () => {},
    getUserSnapshot,
    () => null,
  );

  const handleLogout = () => {
    authLogout();
    window.location.href = "/login";
  };

  const isActive = (href) =>
    pathname === href || pathname.startsWith(href + "/");

  return (
    <aside className="w-full border-b border-[#222222] bg-[#111111] md:min-h-screen md:w-56 md:border-b-0 md:border-r">
      <div className="border-b border-[#222222] px-4 py-4 md:px-6 md:py-8">
        <h1 className="text-white font-bold text-lg flex items-center gap-2">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">AB</span>
          </div>
          Admin Bot
        </h1>
      </div>

      <nav className="flex gap-2 overflow-x-auto px-3 py-3 md:flex-1 md:flex-col md:px-4 md:py-6 md:space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm transition-all md:gap-3 md:px-4 ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-[#888888] hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={18} />
                <span className="font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="px-3 pb-3 md:hidden">
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-[#2a2a2a] bg-white/5 px-3 py-2 text-sm font-medium text-[#d0d0d0] hover:bg-white/10 hover:text-white transition-all"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>

      <div className="hidden border-t border-[#222222] px-4 py-6 md:block md:space-y-4">
        {user && (
          <div className="px-4 py-3 bg-white/5 rounded-lg">
            <p className="text-xs text-[#888888] mb-1">Logged in as</p>
            <p className="text-sm text-white font-medium truncate">
              {user.email}
            </p>
            <p className="text-xs text-[#888888] mt-1">
              {user.role || "Admin"}
            </p>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-[#888888] hover:text-white hover:bg-white/5 rounded-lg transition-all text-sm font-medium"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
