import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <div className="w-full max-w-2xl">
          <div className="min-h-[420px] rounded-3xl border border-slate-200 bg-white p-10 shadow-sm">
            <div className="flex items-start justify-between gap-6">
              <div className="space-y-2">
                <p className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                  FastAPI + Next.js + SQLite
                </p>
                <h1 className="text-3xl font-semibold tracking-tight">ConfEval</h1>
                <p className="text-sm leading-6 text-slate-600">
                  Sign in or create an account. External reviewers must upload a CV during signup.
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <Link
                href="/signup"
                className="inline-flex h-11 items-center justify-center rounded-xl bg-sky-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-200"
              >
                Create account
              </Link>
              <Link
                href="/signin"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
              >
                Sign in
              </Link>
            </div>

            <div className="mt-5">
              <Link href="/me" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                View current session 
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-500">
            Roles: admin, internal reviewer, external reviewer, student
          </p>
        </div>
      </div>
    </main>
  );
}
