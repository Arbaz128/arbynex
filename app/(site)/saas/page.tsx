import type { Metadata } from "next";
import { Check } from "lucide-react";
import { saasFrom, usd } from "@/content/pricing";
import { CaseCards } from "@/components/site/home/Sections2";
import { PageHero } from "@/components/site/PageHero";
import { AuditButton } from "@/components/site/AuditButton";
import { Card, Section, SectionHeader } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Custom SaaS and MVP builds",
  description:
    "SaaS platforms and MVPs built end to end: billing, multi-tenant apps, automation backends and integrations. Fixed quote, weekly demos. From $10,000.",
  alternates: { canonical: "/saas" },
};

const build = [
  { title: "SaaS platforms", text: "Multi-tenant apps with accounts, roles, billing and an admin you can run the business from." },
  { title: "MVPs", text: "The smallest version that proves the idea with real users, built so it can grow." },
  { title: "Billing and subscriptions", text: "Stripe plans, trials, invoices, webhooks and the edge cases that cost money when missed." },
  { title: "Automation backends", text: "Event-driven systems that run without a person in the loop, with logs and alerts." },
  { title: "Integrations", text: "APIs, webhooks and data syncs between your product and the tools your customers use." },
  { title: "AI inside your product", text: "Assistants, search and document understanding, evaluated before release." },
];

const process = [
  { n: "01", title: "Scope", text: "A free scoping call and a written scope: what's in, what's out." },
  { n: "02", title: "Fixed quote", text: "One price for the agreed scope, with milestones." },
  { n: "03", title: "Weekly demos", text: "Working software every week, on a staging link you can click." },
  { n: "04", title: "Launch", text: "Production deploy, monitoring and a handover of every account." },
  { n: "05", title: "Support", text: "Fixes and improvements after launch, monthly if you want it." },
];

export default function SaasPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "SaaS", path: "/saas" }]))} />
      <PageHero
        eyebrow="Custom SaaS & MVPs"
        title="Need a product, not an agent?"
        lead="We build SaaS platforms and MVPs end to end: billing, multi-tenant apps, automation backends and integrations. The same team that built a platform that takes a payment and hands over a live server in 2–5 minutes."
        primaryLabel="Book a free scoping call"
        primaryHref="/audit?type=saas"
        showTalk={false}
        location="saas_hero"
      />

      <Section labelledBy="build-title">
        <SectionHeader id="build-title" eyebrow="What we build" title="Products that run without babysitting." />
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {build.map((b) => (
            <li key={b.title}>
              <Card className="h-full p-6">
                <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">{b.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-body">{b.text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section surface="paper" labelledBy="process-title">
        <SectionHeader id="process-title" eyebrow="How we work" title="Scope, fixed quote, weekly demos." surface="paper" />
        <ol className="mt-12 grid gap-4 md:grid-cols-5">
          {process.map((s) => (
            <li key={s.n}>
              <Card surface="paper" className="h-full p-5">
                <p className="font-mono text-[13px] text-slate-deep tabular">{s.n}</p>
                <h3 className="mt-3 text-[18px] font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-deep">{s.text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="saas-proof-title">
        <SectionHeader id="saas-proof-title" eyebrow="Proof" title="Shipped and running." />
        <div className="mt-12">
          <CaseCards />
        </div>
      </Section>

      <section data-hide-sticky aria-labelledby="saas-cta" className="section-pad border-t border-line">
        <div className="container-site text-center">
          <p className="text-label text-slate">Pricing</p>
          <h2 id="saas-cta" className="text-h2 mt-4 text-white tabular">From {usd(saasFrom)}.</h2>
          <p className="text-lead mx-auto mt-5 max-w-[560px] text-body">Fixed quote after a free scoping call. You own the code, the accounts and the data.</p>
          <ul className="mx-auto mt-8 flex max-w-[560px] flex-wrap justify-center gap-x-6 gap-y-2 text-[15px] text-body">
            {["Fixed price", "Weekly demos", "Full handover"].map((x) => (
              <li key={x} className="flex items-center gap-2">
                <Check size={16} strokeWidth={1.5} className="text-signal" aria-hidden />
                {x}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex justify-center">
            <AuditButton location="saas_band" href="/audit?type=saas">Book a free scoping call</AuditButton>
          </div>
        </div>
      </section>
    </>
  );
}
