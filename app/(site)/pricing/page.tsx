import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { compareRows, plans, pricingFaq } from "@/content/pricing";
import { home } from "@/content/home";
import { PricingCards } from "@/components/site/PricingCards";
import { LazyCalculator } from "@/components/site/LazyIslands";
import { FaqList } from "@/components/site/home/Sections2";
import { CtaBand } from "@/components/site/PageHero";
import { PageEvent } from "@/components/site/AgentPageView";
import { Eyebrow, Section, SectionHeader } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, faqSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Clear pricing for AI agents: Single Agent from $2,500 setup + $990/month, Agent Team from $5,000 + $2,490/month, Custom from $10,000. Monthly, cancel anytime.",
  alternates: { canonical: "/pricing" },
};

function Cell({ v }: { v: boolean | string }) {
  if (typeof v === "string") return <span className="font-mono text-[13px] text-ink tabular">{v}</span>;
  return v ? (
    <>
      <Check size={18} strokeWidth={1.75} className="mx-auto text-signal-deep" aria-hidden />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus size={18} strokeWidth={1.5} className="mx-auto text-slate-deep/60" aria-hidden />
      <span className="sr-only">Not included</span>
    </>
  );
}

export default function PricingPage() {
  return (
    <>
      <JsonLd data={graph(faqSchema(pricingFaq), breadcrumbSchema([{ name: "Pricing", path: "/pricing" }]))} />
      <PageEvent name="pricing_view" />
      <section data-hero aria-labelledby="page-title" className="on-paper bg-paper pb-20 pt-10 md:pb-28 md:pt-16">
        <div className="container-site">
          <div className="max-w-[760px]">
            <Eyebrow surface="paper">{home.pricing.eyebrow}</Eyebrow>
            <h1 id="page-title" className="text-display mt-5 text-ink">{home.pricing.h2}</h1>
            <p className="text-lead mt-6 text-slate-deep">{home.pricing.lead}</p>
          </div>
          <div className="mt-14">
            <PricingCards headingLevel="h2" />
          </div>
        </div>
      </section>

      <Section surface="paper" labelledBy="compare-title" className="pt-0!">
        <h2 id="compare-title" className="text-h3 text-ink">Compare plans</h2>
        <div className="relative mt-6 overflow-x-auto rounded-[16px] border border-[#E3E7EC] bg-white">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <caption className="sr-only">What each plan includes</caption>
            <thead>
              <tr className="border-b border-[#E3E7EC]">
                <th scope="col" className="p-4 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-slate-deep">Included</th>
                {plans.map((p) => (
                  <th key={p.id} scope="col" className="p-4 text-center text-[15px] font-semibold text-ink">{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareRows.map((r) => (
                <tr key={r.label} className="border-b border-[#EEF1F4] last:border-0">
                  <th scope="row" className="p-4 text-[15px] font-normal text-slate-deep">{r.label}</th>
                  <td className="p-4 text-center"><Cell v={r.single} /></td>
                  <td className="p-4 text-center"><Cell v={r.team} /></td>
                  <td className="p-4 text-center"><Cell v={r.custom} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="calculator" labelledBy="calculator-title">
        <SectionHeader id="calculator-title" eyebrow={home.calculator.eyebrow} title={home.calculator.h2} lead="Move the sliders to your numbers. Every formula is shown under the inputs." />
        <div className="mt-12">
          <LazyCalculator />
        </div>
      </Section>

      <Section surface="paper" labelledBy="pricing-faq-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="pricing-faq-title" eyebrow="FAQ" title="Pricing questions" surface="paper" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={pricingFaq} />
          </div>
        </div>
      </Section>

      <CtaBand title="Get your real number in a free audit." lead="30 minutes, then a working demo on your data within 72 hours." location="pricing_band" />
    </>
  );
}
