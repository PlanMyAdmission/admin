"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { getUser } from "./auth";

export const useAuth = () => {
  const router = useRouter();
  const pathname = usePathname();
  const user = getUser();
  const isLoginPage = pathname === "/login";

  useEffect(() => {
    if (!user && !isLoginPage) {
      router.push("/login");
    } else if (user && isLoginPage) {
      router.push("/dashboard");
    }
  }, [isLoginPage, router, user]);

  return { isLoading: false };
};
