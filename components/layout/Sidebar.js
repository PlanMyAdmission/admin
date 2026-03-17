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
  Users,
  MessageSquare,
  BarChart2,
  LogOut,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Leads", href: "/leads", icon: Users },
  { name: "Chats", href: "/chats", icon: MessageSquare },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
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
    <aside className="w-56 min-h-screen bg-[#111111] border-r border-[#222222] flex flex-col">
      <div className="px-6 py-8 border-b border-[#222222]">
        <h1 className="text-white font-bold text-lg flex items-center gap-2">
          <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
            <span className="text-white text-sm font-bold">AB</span>
          </div>
          Admin Bot
        </h1>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-[#888888] hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={20} />
                <span className="text-sm font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-6 border-t border-[#222222] space-y-4">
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
