/** Browser-side token helpers. Token lives in a cookie so server
 * components can read it too. */

export function getToken(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|; )karyvara_token=([^;]*)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function saveToken(token: string) {
  document.cookie = `karyvara_token=${encodeURIComponent(token)}; path=/; max-age=${24 * 3600}; samesite=lax`;
}

export function clearToken() {
  document.cookie = "karyvara_token=; path=/; max-age=0; samesite=lax";
}
