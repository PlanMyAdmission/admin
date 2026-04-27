"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn, Lock, Mail } from "lucide-react";
import { useAuth, decodeToken } from "@/lib/auth-context";
import Image from "next/image";
import s from "./login.module.css";

const GATEWAY = process.env.NEXT_PUBLIC_API_URL;

export default function LoginPage() {
  const { login, accessToken, ready, logout } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && accessToken) router.replace("/dashboard");
  }, [ready, accessToken, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      const payload = decodeToken(data.access_token);
      if (payload?.role !== "admin") {
        fetch(`${GATEWAY}/auth/session/logout`, {
          method: "POST",
          credentials: "include",
        }).catch(() => {});
        logout();
        setError("Access denied. Admin accounts only.");
        setLoading(false);
        return;
      }
      setLoading(false);
      router.replace("/dashboard");
    } catch (err) {
      const code = err?.code ?? err?.error?.code;
      setError(
        code === "INVALID_CREDENTIALS"
          ? "Invalid email or password."
          : (err?.message ?? err?.error?.message ?? "Something went wrong."),
      );
      setLoading(false);
    }
  };

  return (
    <div className={s.root}>
      <aside className={s.brandPanel} aria-hidden="true">
        <div className={s.bp}>
          <Image
            src="/logos/digiiq-logo.png"
            alt="DigiIQ"
            width={160}
            height={28}
            className={s.brandLogo}
            style={{ height: "28px", width: "auto" }}
          />
        </div>
        <div className={`${s.bp} ${s.brandVisual}`}>
          <h2 className={s.brandHeading}>
            Intelligent
            <br />
            <span className={s.brandAccent}>Agent Platform</span>
            <br />
            for Mahindra
          </h2>
        </div>
        <div className={`${s.bp} ${s.brandFooterRow}`}>
          <Image
            src="/mnm.png"
            alt="Mahindra"
            width={80}
            height={18}
            className={s.mnmLogo}
            style={{ height: "18px", width: "auto" }}
          />
          <span className={s.brandFooterText}>
            Mahindra &amp; Mahindra Ltd.
          </span>
        </div>
      </aside>

      <main className={s.formPanel}>
        <div className={s.formInner}>
          <div className={s.mobileLogo} aria-hidden="true">
            <Image
              src="/logos/digiiq-logo.png"
              alt="DigiIQ"
              width={160}
              height={28}
              className={s.brandLogo}
              style={{ height: "28px", width: "auto" }}
            />
          </div>
          <div>
            <h1 className={s.formHeadingTitle}>Sign In</h1>
          </div>
          <div className={s.headingRule} />
          <form onSubmit={handleSubmit} noValidate>
            <div className={s.field}>
              <label htmlFor="email" className={s.fieldLabel}>
                Email
              </label>
              <div className={s.inputWrap}>
                <span className={s.inputIcon}>
                  <Mail size={16} />
                </span>
                <input
                  id="email"
                  type="email"
                  className={s.input}
                  placeholder="you@mahindra.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className={s.field}>
              <label htmlFor="password" className={s.fieldLabel}>
                Password
              </label>
              <div className={s.inputWrap}>
                <span className={s.inputIcon}>
                  <Lock size={16} />
                </span>
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  className={`${s.input} ${s.inputWithToggle}`}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className={s.pwToggle}
                  aria-label="Toggle password visibility"
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <a href="#" className={s.forgotLink}>
              Forgot password?
            </a>
            {error && (
              <div className={s.errorMsg} role="alert">
                {error}
              </div>
            )}
            <button type="submit" className={s.btnSubmit} disabled={loading}>
              <LogIn size={16} />
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
