export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export async function apiFetch(path: string, init: RequestInit = {}) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      ...(init.headers ?? {}),
    },
  });

  let data: unknown = null;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    data = await res.json().catch(() => null);
  } else {
    data = await res.text().catch(() => null);
  }

  if (!res.ok) {
    const maybeObj = data as { detail?: unknown; message?: unknown } | null;
    const message =
      (maybeObj && (typeof maybeObj.detail === "string" ? maybeObj.detail : undefined)) ||
      (maybeObj && (typeof maybeObj.message === "string" ? maybeObj.message : undefined)) ||
      `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data;
}
