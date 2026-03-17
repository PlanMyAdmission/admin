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
    <div className="min-h-screen bg-[#f5f5f5] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white border border-[#e5e5e5] rounded-xl shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-[#111111] rounded-lg flex items-center justify-center mx-auto mb-4">
              <span className="text-white text-lg font-bold">AB</span>
            </div>
            <h1 className="text-2xl font-bold text-[#111111]">
              Admin Dashboard
            </h1>
            <p className="text-[#888888] mt-2">Login to manage your bots</p>
          </div>

          {apiError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#111111] mb-2"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-opacity-50 transition ${
                  errors.email ? "border-red-500" : "border-[#e5e5e5]"
                }`}
                placeholder="admin@example.com"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#111111] mb-2"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-opacity-50 transition ${
                  errors.password ? "border-red-500" : "border-[#e5e5e5]"
                }`}
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#111111] hover:bg-[#222222] disabled:bg-[#888888] text-white font-semibold py-2.5 px-4 rounded-lg transition duration-200"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
