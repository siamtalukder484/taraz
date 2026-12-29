// Talks to the Express API through the /api proxy (see next.config.ts).
// The access token lives only in memory; the refresh token is an httpOnly cookie
// the browser sends by itself to /api/v1/auth routes.

const BASE = "/api/v1";

export type FieldError = { field: string; message: string };

export class ApiError extends Error {
  status: number;
  errors: FieldError[];

  constructor(status: number, message: string, errors: FieldError[] = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

type ApiBody<T> = { success: boolean; message: string; data: T; errors?: FieldError[] };

let accessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

const send = async <T>(path: string, options: RequestInit = {}): Promise<ApiBody<T>> => {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { ...options, headers, credentials: "same-origin" });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Is it running?");
  }

  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.success) {
    throw new ApiError(res.status, body?.message || "Something went wrong", body?.errors || []);
  }
  return body;
};

// Told when the server says the session is over, so the app can show it as logged out.
let onSessionEnd = () => {};
export const setSessionEndHandler = (handler: () => void) => {
  onSessionEnd = handler;
};

// The server makes every refresh token single-use, so parallel refreshes (two
// requests getting 401 at once, or React running an effect twice) share one call.
let refreshing: Promise<string | null> | null = null;

export const refreshAccessToken = () => {
  refreshing ??= send<{ accessToken: string }>("/auth/refresh-token", { method: "POST" })
    .then((body) => body.data.accessToken)
    .catch((error) => {
      if (error instanceof ApiError && error.status === 401) onSessionEnd();
      return null;
    })
    .then((token) => {
      setAccessToken(token);
      return token;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

// Sends a request; when the access token has expired, refreshes it once and retries.
export const api = async <T = null>(
  path: string,
  { json, ...options }: RequestInit & { json?: unknown } = {}
): Promise<ApiBody<T>> => {
  const init: RequestInit = json === undefined ? options : { ...options, body: JSON.stringify(json) };

  try {
    return await send<T>(path, init);
  } catch (error) {
    const canRetry = error instanceof ApiError && error.status === 401 && accessToken !== null;
    if (!canRetry || !(await refreshAccessToken())) throw error;
    return send<T>(path, init);
  }
};
