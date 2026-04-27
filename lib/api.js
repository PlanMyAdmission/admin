"use client";

import { useCallback } from "react";
import { useAuth, isTokenExpired } from "./auth-context";

const BASE = process.env.NEXT_PUBLIC_API_URL;

export function useApi() {
  const { accessToken, refresh, logout } = useAuth();

  const apiFetch = useCallback(
    async (path, options = {}) => {
      let token = accessToken;

      if (isTokenExpired(token)) {
        token = await refresh();
        if (!token) {
          logout();
          throw new Error("UNAUTHENTICATED");
        }
      }

      const headers = (t) => ({
        "Content-Type": "application/json",
        ...options.headers,
        Authorization: `Bearer ${t}`,
      });

      let res = await fetch(`${BASE}${path}`, {
        ...options,
        headers: headers(token),
      });

      if (res.status === 401) {
        token = await refresh();
        if (!token) {
          logout();
          throw new Error("UNAUTHENTICATED");
        }
        res = await fetch(`${BASE}${path}`, {
          ...options,
          headers: headers(token),
        });
      }

      return res;
    },
    [accessToken, refresh, logout],
  );

  return { apiFetch };
}
