import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Cookieless analytics. Only loads in production builds. */
export function Analytics() {
  if (process.env.NODE_ENV !== "production") return null;
  return (
    <>
      <VercelAnalytics />
      <SpeedInsights />
    </>
  );
}
