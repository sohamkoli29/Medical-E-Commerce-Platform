import type { NextConfig } from "next";

/**
 * The browser only ever talks to this Next.js origin. `/api/*` is proxied to Express,
 * so the auth cookie is first-party on localhost and on Vercel (no third-party cookie issues).
 */
function apiOrigin(raw: string | undefined): string {
  const value = (raw ?? "http://localhost:5000").trim().replace(/\/+$/, "").replace(/\/api$/, "");
  // Accept "dawa-api.onrender.com" as well as "https://dawa-api.onrender.com".
  const withProtocol = /^https?:\/\//.test(value) ? value : `https://${value}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    throw new Error(`API_URL "${raw}" is not a valid URL. Use something like https://dawa-api.onrender.com`);
  }
}

const API_URL = apiOrigin(process.env.API_URL);

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  images: {
    // Medicine art ships locally in /public/medicines; allow a stable placeholder host
    // and Google avatars (used after Google sign-in).
    remotePatterns: [
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
