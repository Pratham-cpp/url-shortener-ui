// The only place that talks to the backend.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

// The access token lives in this variable only. Unlike localStorage, it is gone when the page
// closes and cannot be read later by an injected script. After a reload, the HttpOnly refresh
// cookie gets a new one.
let accessToken: string | null = null;
let onSessionEnded: () => void = () => {};

/** An error answer from the API. `code` is stable; `message` is written for people. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fields: Record<string, string> = {},
    readonly sql?: string,
  ) {
    super(message);
  }
}

export function setSessionEndedHandler(handler: () => void) {
  onSessionEnded = handler;
}

async function send(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);
  if (init.body) headers.set("Content-Type", "application/json");
  try {
    return await fetch(`${API_URL}/api/v1${path}`, { ...init, headers, credentials: "include" });
  } catch {
    throw new ApiError(0, "unreachable", "The server cannot be reached. Please try again in a moment.");
  }
}

async function toError(response: Response): Promise<ApiError> {
  const body = await response.json().catch(() => ({}));
  let message = body.detail ?? "Something went wrong";
  const retryAfter = response.headers.get("Retry-After");
  if (response.status === 429 && retryAfter) message = `Too many requests. Try again in ${retryAfter} seconds.`;
  return new ApiError(response.status, body.code ?? "unknown", message, body.fields, body.sql);
}

let refreshing: Promise<boolean> | null = null;

/** Gets a new access token from the refresh cookie. Simultaneous callers share one request. */
export function refreshSession(): Promise<boolean> {
  refreshing ??= doRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function doRefresh(): Promise<boolean> {
  let response = await send("/auth/refresh", { method: "POST" });
  if (response.status === 401) {
    // Another tab may have used the same cookie a moment ago. By now the browser has the new one.
    await new Promise((resolve) => setTimeout(resolve, 300));
    response = await send("/auth/refresh", { method: "POST" });
  }
  if (response.status === 401) {
    accessToken = null;
    return false;
  }
  if (!response.ok) throw await toError(response);
  accessToken = (await response.json()).accessToken;
  return true;
}

/** Calls the API. An expired access token is renewed once, without the caller noticing. */
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  let response = await send(path, init);
  if (response.status === 401) {
    if (await refreshSession()) response = await send(path, init);
    if (response.status === 401) {
      accessToken = null;
      onSessionEnded();
    }
  }
  if (!response.ok) throw await toError(response);
  return response.status === 204 ? (undefined as T) : response.json();
}

export async function authenticate(kind: "login" | "signup", email: string, password: string) {
  const response = await send(`/auth/${kind}`, { method: "POST", body: JSON.stringify({ email, password }) });
  if (!response.ok) throw await toError(response);
  accessToken = (await response.json()).accessToken;
}

export async function logout() {
  accessToken = null;
  await send("/auth/logout", { method: "POST" });
}

export type Link = {
  id: number;
  shortCode: string;
  shortUrl: string;
  originalUrl: string;
  createdAt: string;
  expiresAt: string | null;
  active: boolean;
};

export type LinkPage = { items: Link[]; page: number; size: number; totalItems: number; totalPages: number };

export type LinkStats = {
  linkId: number;
  shortCode: string;
  originalUrl: string;
  days: number;
  totalClicks: number;
  clicksPerDay: { day: string; clicks: number }[];
  topReferrers: { referrer: string | null; clicks: number }[];
};

export type Answer = { sql: string; columns: string[]; rows: unknown[][] };
