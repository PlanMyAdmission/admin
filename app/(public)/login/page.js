"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import apiClient from "@/lib/api";
import { setUser } from "@/lib/auth";
import { validateLogin } from "@/lib/schemas";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setApiError("");

    const validation = validateLogin({ email, password });
    if (Object.keys(validation.errors).length > 0) {
      setErrors(validation.errors);
      return;
    }

    setIsLoading(true);
    try {
      const response = await apiClient.post("/identity/password/login", {
        email,
        password,
      });

      const { access_token, data: user } = response.data.data;
      setUser(user, access_token);
      router.push("/dashboard");
    } catch (error) {
      setApiError(
        error.response?.data?.message || "Login failed. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f7f7f7] via-[#f3f3f3] to-[#eeeeee] px-4 py-8 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-5xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white shadow-sm lg:grid-cols-2">
          <div className="hidden border-r border-[#efefef] bg-[#fafafa] p-10 lg:block">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-lg bg-[#111111]">
              <span className="text-lg font-bold text-white">AB</span>
            </div>
            <h1 className="text-3xl font-bold leading-tight text-[#111111]">
              Admin Dashboard
            </h1>
            <p className="mt-3 text-sm text-[#777777]">
              Sign in to monitor chats, analytics, and runtime performance.
            </p>
          </div>

          <div className="p-6 sm:p-8 md:p-10">
            <div className="mb-8 text-center lg:hidden">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-[#111111]">
                <span className="text-lg font-bold text-white">AB</span>
              </div>
              <h1 className="text-2xl font-bold text-[#111111]">
                Admin Dashboard
              </h1>
              <p className="mt-2 text-[#888888]">Login to manage your bots</p>
            </div>

            <div className="mb-8 hidden lg:block">
              <h2 className="text-2xl font-bold text-[#111111]">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-[#888888]">
                Enter your credentials to continue.
              </p>
            </div>

            {apiError && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-[#111111]"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-opacity-50 ${
                    errors.email ? "border-red-500" : "border-[#e5e5e5]"
                  }`}
                  placeholder="admin@example.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[#111111]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full rounded-lg border px-4 py-2.5 transition focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-opacity-50 ${
                    errors.password ? "border-red-500" : "border-[#e5e5e5]"
                  }`}
                  placeholder="Enter your password"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-500">{errors.password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-lg bg-[#111111] px-4 py-2.5 font-semibold text-white transition duration-200 hover:bg-[#222222] disabled:bg-[#888888]"
              >
                {isLoading ? "Logging in..." : "Login"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
