import type { Metadata } from "next";
import { site } from "@/content/site";
import type { PageSeo } from "@/content/seo";

// Next.js replaces the whole `openGraph` object when a page sets it, so every page
// builds the full set here (type, site name, locale, url, image) instead of
// relying on the layout.
const DEFAULT_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: `${site.name}: ${site.masterLine}` };

/**
 * Full metadata for a page. `ownImage` is for routes with their own
 * opengraph-image file, which Next adds itself.
 */
export function pageMeta(p: PageSeo, { ownImage = false }: { ownImage?: boolean } = {}): Metadata {
  const fullTitle = p.absolute ? p.title : `${p.title} · ${site.name}`;
  return {
    title: p.absolute ? { absolute: p.title } : p.title,
    description: p.description,
    alternates: { canonical: p.path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_US",
      url: p.path,
      title: fullTitle,
      description: p.description,
      ...(ownImage ? {} : { images: [DEFAULT_IMAGE] }),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: p.description,
      ...(ownImage ? {} : { images: [DEFAULT_IMAGE.url] }),
    },
  };
}
