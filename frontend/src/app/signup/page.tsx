"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type Role = "student" | "external_reviewer" | "internal_reviewer" | "admin";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const needsCv = useMemo(() => role === "external_reviewer", [role]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (needsCv && !cvFile) {
      setError("External reviewer must upload a CV.");
      return;
    }

    setLoading(true);
    try {
      const form = new FormData();
      form.set("email", email);
      form.set("password", password);
      form.set("role", role);
      if (cvFile) form.set("cv", cvFile);

      await apiFetch("/auth/signup", {
        method: "POST",
        body: form,
      });

      router.push("/me");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Signup failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          <div className="min-h-[640px] rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Create account</h1>
              <p className="text-sm leading-6 text-slate-600">
                External reviewers must upload a CV. Admin/internal reviewer signup may be disabled.
              </p>
            </div>

            <form onSubmit={onSubmit} className="mt-7 grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <input
                  className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </label>
            </div>

            <label className="grid gap-2">
              <span className="text-sm font-medium text-slate-700">Role</span>
              <select
                className="h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm shadow-sm outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                <option value="student">Student</option>
                <option value="external_reviewer">External reviewer</option>
                <option value="internal_reviewer">Internal reviewer</option>
                <option value="admin">Admin</option>
              </select>
              <p className="text-xs text-slate-500">
                Tip: choose external reviewer to see the CV upload field.
              </p>
            </label>

            {needsCv ? (
              <label className="grid gap-2">
                <span className="text-sm font-medium text-slate-700">CV (PDF/DOC/DOCX)</span>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <input
                    className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-sky-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-sky-700"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                    required
                  />
                  <p className="mt-2 text-xs text-slate-500">Max size: 5MB.</p>
                </div>
              </label>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 focus:outline-none focus:ring-4 focus:ring-sky-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>

            <p className="text-center text-sm text-slate-600">
              Already have an account?{" "}
              <a className="font-semibold text-sky-700 hover:text-sky-800" href="/signin">
                Sign in
              </a>
            </p>
          </form>
          </div>
        </div>
      </div>
    </main>
  );
}
