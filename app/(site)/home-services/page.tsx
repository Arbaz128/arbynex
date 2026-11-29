import type { Metadata } from "next";
import { Check, ShieldCheck } from "lucide-react";
import { homeServices as h } from "@/content/demos";
import { agentScenes } from "@/content/scenes";
import { CtaBand, PageHero } from "@/components/site/PageHero";
import { SceneVideo } from "@/components/site/SceneVideo";
import { MissedCallDemo } from "@/components/site/demos/MissedCallDemo";
import { Card, Section, SectionHeader } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Missed-call text-back for home services",
  description:
    "For plumbers, HVAC and home services: every missed call gets a text back in seconds, the job is qualified and booked into your calendar. Try the live demo.",
  alternates: { canonical: "/home-services" },
};

export default function HomeServicesPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "Home services", path: "/home-services" }]))} />
      <PageHero
        eyebrow={h.eyebrow}
        title={h.h1}
        lead={h.lead}
        location="home_services"
        primaryLabel="Try the demo"
        primaryHref="#demo"
        showTalk={false}
        aside={<SceneVideo scene={agentScenes["sales-lead-agent"]} />}
      />

      <Section id="demo" labelledBy="demo-title">
        <SectionHeader id="demo-title" eyebrow={h.demoEyebrow} title={h.demoTitle} lead={h.demoLead} />
        <div className="mt-12">
          <MissedCallDemo />
        </div>
      </Section>

      <Section surface="paper" labelledBy="steps-title">
        <SectionHeader id="steps-title" title={h.stepsTitle} surface="paper" />
        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {h.steps.map((s, i) => (
            <li key={s.title}>
              <Card surface="paper" className="h-full p-6">
                <p className="font-mono text-[13px] font-medium text-slate-deep tabular">0{i + 1}</p>
                <h3 className="text-h3 mt-4 text-ink">{s.title}</h3>
                <p className="mt-3 text-[16px] leading-relaxed text-slate-deep">{s.text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section surface="graphite" labelledBy="rules-title">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader id="rules-title" title={h.rulesTitle} surface="graphite" />
            <ul className="mt-8 grid gap-4">
              {h.rules.map((r) => (
                <li key={r} className="flex gap-3 text-[16px] text-body">
                  <ShieldCheck size={20} strokeWidth={1.5} aria-hidden className="shrink-0 text-accent" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <p className="flex gap-3 self-end text-[16px] leading-relaxed text-body">
            <Check size={20} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-accent" />
            {h.works}
          </p>
        </div>
      </Section>

      <CtaBand title={h.ctaTitle} lead={h.ctaLead} location="home_services_band" />
    </>
  );
}
