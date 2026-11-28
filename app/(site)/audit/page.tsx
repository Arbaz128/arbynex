import type { Metadata } from "next";
import { Check } from "lucide-react";
import { audit } from "@/content/audit";
import { AuditForm } from "@/components/site/AuditForm";
import { Card, Eyebrow } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Free AI audit",
  description:
    "Book a free 30-minute AI audit. We find the workflows where an agent pays for itself fastest, then build a working demo on your data within 72 hours.",
  alternates: { canonical: "/audit" },
};

export default async function AuditPage({ searchParams }: PageProps<"/audit">) {
  const sp = await searchParams;
  const type = sp.type === "saas" ? "saas" : "agent";
  const saas = type === "saas";

  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "Free AI audit", path: "/audit" }]))} />
      <section aria-labelledby="page-title" className="relative overflow-hidden pb-24 pt-10 md:pt-16">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
        <div className="container-site relative grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Eyebrow dot="signal">{saas ? audit.saasEyebrow : audit.eyebrow}</Eyebrow>
            <h1 id="page-title" className="text-display mt-5 text-white">
              {saas ? audit.saasH1 : audit.h1}
            </h1>
            <p className="text-lead mt-6 text-body">{saas ? audit.saasLead : audit.lead}</p>

            <h2 className="text-label mt-10 text-slate">What you get</h2>
            <ul className="mt-4 grid gap-3">
              {audit.youGet.map((g) => (
                <li key={g} className="flex gap-3 text-[16px] text-white">
                  <Check size={18} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-signal" />
                  {g}
                </li>
              ))}
            </ul>

            <h2 className="text-label mt-10 text-slate">What happens next</h2>
            <ol className="mt-4 grid gap-4">
              {audit.next.map((s) => (
                <li key={s.n} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-agent-border bg-agent-fill font-mono text-[12px] text-signal tabular">{s.n}</span>
                  <span>
                    <span className="block text-[16px] font-semibold text-white">{s.title}</span>
                    <span className="block text-[15px] text-body">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-7">
            <Card className="p-5 md:p-8">
              <p className="text-label text-slate">Step 1 of 2 · Tell us about the work</p>
              <div className="mt-6">
                <AuditForm type={type} />
              </div>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
