"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, API_BASE } from "@/lib/api";

type Me = {
  id: number;
  email: string;
  role: "admin" | "internal_reviewer" | "external_reviewer" | "student";
};

export default function MePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch("/auth/me");
      setMe(data as Me);
    } catch (err: unknown) {
      setMe(null);
      setError(err instanceof Error ? err.message : "Not authenticated");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch(`${API_BASE}/auth/logout`, { method: "POST", credentials: "include" });
    await load();
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          <div className="min-h-[560px] rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <h1 className="text-2xl font-semibold tracking-tight">Session</h1>
                <p className="text-sm leading-6 text-slate-600">Your current authenticated user.</p>
              </div>
              <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                Home
              </Link>
            </div>

            <div className="mt-7">
              {loading ? <p className="text-sm text-slate-600">Loading...</p> : null}

              {!loading && me ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <div className="text-xs font-medium text-slate-500">ID</div>
                        <div className="mt-1 font-semibold text-slate-900">{me.id}</div>
                      </div>
                      <div className="sm:col-span-2">
                        <div className="text-xs font-medium text-slate-500">Email</div>
                        <div className="mt-1 font-semibold text-slate-900">{me.email}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-slate-500">Role</div>
                        <div className="mt-1 font-semibold text-slate-900">{me.role}</div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={logout}
                    className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
                  >
                    Logout
                  </button>
                </div>
              ) : null}

              {!loading && !me ? (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    {error ?? "Not authenticated"}
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Link
                      href="/signin"
                      className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-200"
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/signup"
                      className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
                    >
                      Create account
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
