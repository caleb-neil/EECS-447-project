// Small wrapper around fetch for the backend API (/api is proxied by Vite).
// Errors come back as ApiError with the server's message, HTTP status and,
// for validation errors, per-field messages in `fields`.

export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields ?? {};
  }
}

// Builds "?a=1&b=2", skipping empty values.
function queryString(params) {
  if (!params) return "";
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "" && value !== false) qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `?${s}` : "";
}

async function request(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Is the backend running?");
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    // A 401 on anything but login means the session ended: tell AuthProvider.
    if (res.status === 401 && path !== "/auth/login") window.dispatchEvent(new Event("auth:expired"));
    if (res.status === 502 || res.status === 504 || (res.status === 500 && !data)) {
      throw new ApiError(res.status, "Can't reach the server. Is the backend running?");
    }
    throw new ApiError(res.status, data?.error ?? `Request failed (${res.status}).`, data?.fields);
  }
  return data;
}

export const api = {
  get: (path, params) => request("GET", path + queryString(params)),
  post: (path, body = {}) => request("POST", path, body),
  patch: (path, body) => request("PATCH", path, body),
  put: (path, body) => request("PUT", path, body),
  del: (path) => request("DELETE", path),
};
