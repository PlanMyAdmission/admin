"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  BarChart2,
  MessageSquare,
  ClipboardList,
  LogOut,
  Menu,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import s from "./layout.module.css";

const NAV = [
  { label: "Dashboard", href: "/dashboard", icon: BarChart2 },
  { label: "Sessions", href: "/sessions", icon: MessageSquare },
  { label: "Enquiries", href: "/enquiries", icon: ClipboardList },
];

export default function DashboardLayout({ children }) {
  const { ready, accessToken, user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (ready && !accessToken) router.replace("/");
  }, [ready, accessToken, router]);

  if (!ready || !accessToken) return null;

  const initials = user?.email ? user.email[0].toUpperCase() : "A";
  const pageTitle =
    NAV.find((n) => pathname === n.href || pathname.startsWith(n.href + "/"))
      ?.label ?? "Admin";

  return (
    <div className={s.shell}>
      <aside
        className={`${s.sidebar}${sidebarOpen ? " " + s.sidebarOpen : ""}`}
      >
        <div className={s.sidebarLogo}>
          <Image
            src="/logos/digiiq-logo.png"
            alt="DigiIQ"
            width={160}
            height={28}
            style={{ height: "28px", width: "auto" }}
          />
        </div>
        <nav className={s.sidebarNav}>
          {NAV.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link
                key={href}
                href={href}
                className={`${s.navItem}${active ? " " + s.navItemActive : ""}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className={s.sidebarFooter}>
          <Image
            src="/mnm.png"
            alt="Mahindra"
            width={80}
            height={18}
            style={{ height: "18px", width: "auto" }}
          />
          <span className={s.sidebarFooterText}>Mahindra Electric</span>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className={s.sidebarOverlay}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className={s.main}>
        <header className={s.topbar}>
          <div className={s.topbarLeft}>
            <button
              className={`${s.iconBtn} ${s.mobileMenuBtn}`}
              aria-label="Toggle menu"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              <Menu size={18} />
            </button>
            <span className={s.topbarTitle}>{pageTitle}</span>
          </div>
          <div className={s.topbarRight}>
            <div className={s.avatar}>{initials}</div>
            <button className={s.iconBtn} aria-label="Logout" onClick={logout}>
              <LogOut size={16} />
            </button>
          </div>
        </header>
        <main className={s.pageContent}>{children}</main>
      </div>
    </div>
  );
}
