import type { CookieOptions, Response } from "express";
import { env, isProd } from "../config/env.js";
import { TOKEN_TTL_SECONDS } from "./jwt.js";

/**
 * The browser reaches the API through the Next.js /api rewrite, so this cookie is
 * first-party. `lax` lets it ride along on the top-level redirect back from Google.
 */
const baseOptions: CookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: "lax",
  path: "/",
};

export function setAuthCookie(res: Response, token: string) {
  res.cookie(env.COOKIE_NAME, token, { ...baseOptions, maxAge: TOKEN_TTL_SECONDS * 1000 });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(env.COOKIE_NAME, baseOptions);
}

/** Short-lived cookie that carries the OAuth `state` (CSRF check) and where to return after login. */
export const OAUTH_STATE_COOKIE = "dawa_oauth_state";

export function setOAuthStateCookie(res: Response, value: string) {
  res.cookie(OAUTH_STATE_COOKIE, value, {
    ...baseOptions,
    path: "/api/auth/google",
    maxAge: 10 * 60 * 1000,
  });
}

export function clearOAuthStateCookie(res: Response) {
  res.clearCookie(OAUTH_STATE_COOKIE, { ...baseOptions, path: "/api/auth/google" });
}
