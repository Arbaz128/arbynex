import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

// Allow all crawlers, including AI search crawlers, so ARBYNEX can be found and cited.
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/", "/admin/"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      ...[
        // AI search and answer engines
        "GPTBot", "OAI-SearchBot", "ChatGPT-User",
        "ClaudeBot", "Claude-SearchBot", "Claude-User",
        "PerplexityBot", "Perplexity-User",
        "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot", "meta-externalagent", "MistralAI-User", "CCBot",
      ].map((ua) => ({ userAgent: ua, allow: "/", disallow })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
