import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { prisma } from "../config/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { clearAuthCookie } from "../utils/cookies.js";
import { verifyToken } from "../utils/jwt.js";

function readToken(req: Request): string | null {
  const fromCookie: unknown = req.cookies?.[env.COOKIE_NAME];
  if (typeof fromCookie === "string" && fromCookie) return fromCookie;
  // Bearer fallback is handy for API clients such as Postman.
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.slice(7);
  return null;
}

/**
 * Verifies the JWT and that the user still exists, then attaches { id, role } to req.user.
 * The role comes from the database, so a demoted admin loses access immediately.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = readToken(req);
  if (!token) return next(ApiError.unauthorized());

  const payload = verifyToken(token);
  if (!payload) {
    clearAuthCookie(res);
    return next(ApiError.unauthorized("Your session has expired. Please log in again."));
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, role: true },
  });
  if (!user) {
    clearAuthCookie(res);
    return next(ApiError.unauthorized("Your session has expired. Please log in again."));
  }

  req.user = user;
  next();
}

/** Like requireAuth, but lets anonymous requests through (req.user stays undefined). */
export async function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const token = readToken(req);
  const payload = token ? verifyToken(token) : null;
  if (payload) {
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true },
    });
    if (user) req.user = user;
  }
  next();
}

/** Narrowing helper for controllers that sit behind requireAuth. */
export function authUser(req: Request): Express.User {
  if (!req.user) throw ApiError.unauthorized();
  return req.user;
}
