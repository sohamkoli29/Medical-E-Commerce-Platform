/**
 * Only allow same-site relative paths as post-login destinations
 * ("/account" yes; "//evil.com", "https://evil.com", "/\\evil.com" no).
 */
export function safeRedirectPath(value: unknown, fallback = "/account"): string {
  if (typeof value !== "string" || value.length > 300) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
