import { randomBytes } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env, isGoogleAuthEnabled } from "../config/env.js";
import { passport } from "../config/passport.js";
import { authUser } from "../middlewares/auth.js";
import * as authService from "../services/auth.service.js";
import { ApiError } from "../utils/ApiError.js";
import {
  OAUTH_STATE_COOKIE,
  clearAuthCookie,
  clearOAuthStateCookie,
  setAuthCookie,
  setOAuthStateCookie,
} from "../utils/cookies.js";
import { signToken } from "../utils/jwt.js";
import { sendSuccess } from "../utils/response.js";
import { safeRedirectPath } from "../utils/safeRedirect.js";
import type { LoginInput, RegisterInput } from "../validators/auth.validator.js";

function startSession(res: Response, user: { id: string; role: authService.PublicUser["role"] }) {
  setAuthCookie(res, signToken({ sub: user.id, role: user.role }));
}

export async function register(_req: Request, res: Response) {
  const input = res.locals.validated.body as RegisterInput;
  const user = await authService.registerWithEmail(input);
  startSession(res, user);
  sendSuccess(res, user, "Account created", 201);
}

export async function login(_req: Request, res: Response) {
  const input = res.locals.validated.body as LoginInput;
  const user = await authService.loginWithEmail(input);
  startSession(res, user);
  sendSuccess(res, user, "Logged in");
}

export function logout(_req: Request, res: Response) {
  clearAuthCookie(res);
  sendSuccess(res, null, "Logged out");
}

export async function me(req: Request, res: Response) {
  const user = await authService.getUserById(authUser(req).id);
  if (!user) throw ApiError.unauthorized();
  sendSuccess(res, user);
}

const loginPage = (error: string) => `${env.CLIENT_URL}/login?error=${error}`;

/** GET /auth/google?next=/checkout — starts the OAuth dance with a CSRF `state`. */
export function googleStart(req: Request, res: Response, next: NextFunction) {
  if (!isGoogleAuthEnabled) return res.redirect(loginPage("google_unavailable"));

  const state = randomBytes(24).toString("hex");
  const returnTo = safeRedirectPath(req.query.next);
  setOAuthStateCookie(res, JSON.stringify({ state, returnTo }));

  passport.authenticate("google", { session: false, state, prompt: "select_account" })(req, res, next);
}

/** GET /auth/google/callback — Google sends the user back here. */
export function googleCallback(req: Request, res: Response, next: NextFunction) {
  if (!isGoogleAuthEnabled) return res.redirect(loginPage("google_unavailable"));

  let saved: { state?: string; returnTo?: string } = {};
  try {
    const raw: unknown = req.cookies?.[OAUTH_STATE_COOKIE];
    if (typeof raw === "string") saved = JSON.parse(raw) as typeof saved;
  } catch {
    // Treated as a state mismatch below.
  }
  clearOAuthStateCookie(res);

  if (!saved.state || saved.state !== req.query.state) {
    return res.redirect(loginPage("google_failed"));
  }
  if (typeof req.query.error === "string") {
    // e.g. the person pressed Cancel on Google's consent screen.
    return res.redirect(loginPage("google_cancelled"));
  }

  passport.authenticate(
    "google",
    { session: false },
    (err: unknown, user: Express.User | false | null) => {
      if (err || !user) {
        if (err) console.error("Google sign-in failed:", err);
        return res.redirect(loginPage("google_failed"));
      }
      startSession(res, user);
      res.redirect(`${env.CLIENT_URL}${safeRedirectPath(saved.returnTo)}`);
    },
  )(req, res, next);
}
