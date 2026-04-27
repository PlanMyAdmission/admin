"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext(null);
const GATEWAY = process.env.NEXT_PUBLIC_API_URL;

function getTokenExp(token) {
  try {
    return JSON.parse(atob(token.split(".")[1])).exp;
  } catch {
    return 0;
  }
}

export function isTokenExpired(token, bufferSeconds = 30) {
  if (!token) return true;
  return Date.now() / 1000 >= getTokenExp(token) - bufferSeconds;
}

export function decodeToken(token) {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const refreshPromise = useRef(null);
  const router = useRouter();

  const clear = useCallback(() => {
    setAccessToken(null);
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    if (refreshPromise.current) return refreshPromise.current;

    refreshPromise.current = fetch(`${GATEWAY}/auth/session/refresh`, {
      method: "POST",
      credentials: "include",
    })
      .then(async (res) => {
        if (!res.ok) {
          clear();
          return null;
        }
        const { data } = await res.json();
        setAccessToken(data.access_token);
        setUser(data.user);
        return data.access_token;
      })
      .catch(() => {
        clear();
        return null;
      })
      .finally(() => {
        refreshPromise.current = null;
      });

    return refreshPromise.current;
  }, [clear]);

  useEffect(() => {
    refresh().finally(() => setReady(true));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const login = useCallback(async (email, password) => {
    const res = await fetch(`${GATEWAY}/auth/password/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const body = await res.json();
    if (!res.ok) throw body;

    const { access_token, data: user } = body.data;
    setAccessToken(access_token);
    setUser(user);
    return { access_token, user };
  }, []);

  const logout = useCallback(() => {
    clear();
    fetch(`${GATEWAY}/auth/session/logout`, {
      method: "POST",
      credentials: "include",
    }).catch(() => {});
    router.push("/login");
  }, [clear, router]);

  return (
    <AuthContext.Provider
      value={{ accessToken, user, ready, login, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
