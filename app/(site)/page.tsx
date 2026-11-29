import type { Metadata } from "next";
import { home } from "@/content/home";
import { faq } from "@/content/faq";
import { site } from "@/content/site";
import { Hero, ProofStrip } from "@/components/site/home/Hero";
import { AgentsGrid, AsAService, HowItWorks, Reliability, WhyNow } from "@/components/site/home/Sections";
import { FaqSection, FinalCta, Founder, PricingSection, ProofWork } from "@/components/site/home/Sections2";
import { IndustryTabs } from "@/components/site/home/IndustryTabs";
import { LazyCalculator, LazyLiveAgent } from "@/components/site/LazyIslands";
import { Section, SectionHeader, TextLink } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { SceneVideo } from "@/components/site/SceneVideo";
import { homeServicesScene } from "@/content/scenes";
import { faqSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: { absolute: "ARBYNEX: AI agents, built and run for you" },
  description:
    "AI Agents as a Service: support, operations, sales and voice agents built, run and improved for you every month. Free demo on your data in 72 hours.",
  alternates: { canonical: "/" },
  openGraph: { url: site.url, title: "ARBYNEX: AI agents, built and run for you" },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={graph(faqSchema(faq))} />
      <Hero />
      <ProofStrip />
      <WhyNow />
      <AgentsGrid />
      <AsAService />
      <HowItWorks />
      <Reliability />

      <Section id="live-agent" labelledBy="live-title">
        <SectionHeader id="live-title" eyebrow={home.live.eyebrow} title={home.live.h2} lead={home.live.lead} />
        <div className="mt-12">
          <LazyLiveAgent />
        </div>
      </Section>

      <PricingSection />
      <ProofWork />

      <Section labelledBy="industries-title">
        <SectionHeader id="industries-title" eyebrow={home.industries.eyebrow} title={home.industries.h2} />
        <div className="mt-12 max-w-[960px]">
          <SceneVideo scene={homeServicesScene} />
        </div>
        <IndustryTabs />
      </Section>

      <Section labelledBy="calc-title">
        <SectionHeader id="calc-title" eyebrow={home.calculator.eyebrow} title={home.calculator.h2} />
        <div className="mt-12">
          <LazyCalculator compact />
        </div>
        <p className="mt-6">
          <TextLink href="/pricing#calculator">
            {home.calculator.link} <span aria-hidden>→</span>
          </TextLink>
        </p>
      </Section>

      <Founder />
      <FaqSection />
      <FinalCta />
    </>
  );
}
