import type { MetadataRoute } from "next";
import { agents } from "@/content/agents";
import { cases } from "@/content/cases";
import { SITE_URL } from "@/content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const page = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
  });
  return [
    page("/", 1),
    page("/audit", 0.9),
    page("/agents", 0.9),
    page("/home-services", 0.9),
    page("/try", 0.8),
    ...agents.map((a) => page(`/agents/${a.slug}`, 0.8)),
    page("/pricing", 0.9),
    page("/work", 0.7),
    ...cases.map((c) => page(`/work/${c.slug}`, 0.6)),
    page("/saas", 0.6),
    page("/about", 0.6),
    page("/privacy", 0.2),
    page("/terms", 0.2),
  ];
}
