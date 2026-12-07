import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { Role } from "../generated/prisma/enums.js";
import { durationToSeconds } from "./duration.js";

export interface TokenPayload {
  sub: string;
  role: Role;
}

export const TOKEN_TTL_SECONDS = durationToSeconds(env.JWT_EXPIRES_IN);

const ISSUER = "dawa-api";

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: TOKEN_TTL_SECONDS,
    issuer: ISSUER,
  });
}

/** Returns the payload, or null if the token is missing, expired, tampered with or malformed. */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"], issuer: ISSUER });
    if (typeof decoded === "string" || typeof decoded.sub !== "string") return null;
    const role = (decoded as { role?: unknown }).role;
    if (role !== "USER" && role !== "ADMIN") return null;
    return { sub: decoded.sub, role };
  } catch {
    return null;
  }
}
