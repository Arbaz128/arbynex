import type { NextConfig } from "next";
import path from "path";

const isDev = process.env.NODE_ENV !== "production";

// Only what the site needs: self, Cal.com, Cloudflare Turnstile, Vercel analytics.
// 'unsafe-inline' for scripts is required by statically rendered Next.js pages
// without nonces (nonces would force every page to render dynamically).
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://app.cal.com https://cal.com https://challenges.cloudflare.com https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.cal.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.cal.com https://cal.com https://challenges.cloudflare.com https://vitals.vercel-insights.com https://va.vercel-scripts.com",
  "frame-src https://app.cal.com https://cal.com https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
  { key: "X-Frame-Options", value: "DENY" },
];

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    // Old site only had "/" and "/demo" (retired: it now redirects to /try). Old section anchors (#services,
    // #ai, #process, #contact) are handled by alias IDs on the new home page.
    return [
      { source: "/demo", destination: "/try", permanent: true },
      { source: "/contact", destination: "/audit", permanent: true },
      { source: "/services", destination: "/agents", permanent: true },
      { source: "/agents/sales-agent", destination: "/agents/sales-lead-agent", permanent: true },
      { source: "/agents/support-agent", destination: "/agents/customer-support-agent", permanent: true },
    ];
  },
};

export default nextConfig;
