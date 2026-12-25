import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/* Static policy, no nonces: nonces would make every page dynamic, and the landing pages are static.
   Inline scripts stay allowed for Next's own bootstrap, the theme script, and JSON-LD. Avatars go
   through next/image, so images only ever come from this origin. */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  poweredByHeader: false,
  images: {
    // GitHub profile pictures shown on the dashboard.
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com", pathname: "/u/**" },
    ],
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Sign up was the same GitHub OAuth flow as /login; keep old links working.
      { source: "/signup", destination: "/login", permanent: true },
    ];
  },
};

export default nextConfig;
