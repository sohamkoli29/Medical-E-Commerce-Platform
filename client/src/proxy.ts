import { NextResponse, type NextRequest } from "next/server";

/**
 * Route guard (Next.js 16 renamed middleware.ts to proxy.ts).
 *
 * This only decides where to send people. It reads the JWT payload to check expiry and role
 * but does NOT verify the signature: the client never holds JWT_SECRET. The Express API
 * verifies the token on every request, so a forged cookie gets a page shell and no data.
 */
const COOKIE_NAME = process.env.AUTH_COOKIE_NAME ?? "dawa_token";

const PROTECTED = ["/account", "/checkout", "/orders", "/admin"];
const ADMIN_ONLY = ["/admin"];

interface SessionHint {
  role: "USER" | "ADMIN";
  exp: number;
}

function readSession(token: string | undefined): SessionHint | null {
  if (!token) return null;
  const part = token.split(".")[1];
  if (!part) return null;
  try {
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const payload = JSON.parse(json) as Partial<SessionHint>;
    if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) return null;
    if (payload.role !== "USER" && payload.role !== "ADMIN") return null;
    return { role: payload.role, exp: payload.exp };
  } catch {
    return null;
  }
}

const matches = (path: string, prefixes: string[]) =>
  prefixes.some((p) => path === p || path.startsWith(`${p}/`));

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = readSession(request.cookies.get(COOKIE_NAME)?.value);

  if (matches(pathname, PROTECTED) && !session) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    const res = NextResponse.redirect(url);
    // Drop an expired or malformed cookie so the login page starts clean.
    if (request.cookies.has(COOKIE_NAME)) res.cookies.delete(COOKIE_NAME);
    return res;
  }

  if (matches(pathname, ADMIN_ONLY) && session?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/account", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/account/:path*", "/checkout/:path*", "/orders/:path*", "/admin/:path*"],
};
