import type { Metadata } from "next";
import { tryDemo as t } from "@/content/demos";
import { SiteDemo } from "@/components/site/demos/SiteDemo";
import { Eyebrow } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Try an AI agent trained on your website",
  description:
    "Enter your website and chat with a demo AI agent that answers from your own pages, in about 20 seconds. Then get the real one built on your data in 72 hours.",
  alternates: { canonical: "/try" },
};

export default function TryPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "Try it", path: "/try" }]))} />
      <section data-hero aria-labelledby="page-title" className="relative overflow-hidden pb-20 pt-10 md:pb-28 md:pt-16">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
        <div className="container-site relative">
          <div className="max-w-[820px]">
            <Eyebrow dot="signal">{t.eyebrow}</Eyebrow>
            <h1 id="page-title" className="text-page mt-5 text-white">
              {t.h1}
            </h1>
            <p className="text-lead mt-6 max-w-[620px] text-body">{t.lead}</p>
          </div>
          <div className="mt-10">
            <SiteDemo />
          </div>
        </div>
      </section>
    </>
  );
}
