/**
 * In-memory session token holder for authenticated API requests.
 * Keeps bearer tokens out of localStorage/sessionStorage to reduce exposure.
 */

let activeAuthToken: string | null = null;

export function setAuthToken(token: string | null | undefined): void {
  activeAuthToken = token && token.trim() ? token.trim() : null;
}

export function getAuthToken(): string | null {
  return activeAuthToken;
}

export function clearAuthToken(): void {
  activeAuthToken = null;
}

export function getAuthHeaders(extraHeaders?: HeadersInit): Headers {
  const headers = new Headers(extraHeaders);
  if (activeAuthToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${activeAuthToken}`);
  }
  return headers;
}

export async function authFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const headers = getAuthHeaders(init?.headers);
  return fetch(input, {
    ...init,
    headers,
  });
}
