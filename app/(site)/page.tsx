import type { Metadata } from "next";
import { home } from "@/content/home";
import { homeFaq } from "@/content/faq";
import { homeServicesScene } from "@/content/scenes";
import { Hero, ProofStrip } from "@/components/site/home/Hero";
import { AgentsGrid, HowItWorks } from "@/components/site/home/Sections";
import { FaqSection, FinalCta, Founder, PricingSection } from "@/components/site/home/Sections2";
import { IndustryTabs } from "@/components/site/home/IndustryTabs";
import { LazyLiveAgent } from "@/components/site/LazyIslands";
import { SceneVideo } from "@/components/site/SceneVideo";
import { Section, SectionHeader, TextLink } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { faqSchema, graph } from "@/lib/schema";
import { seo } from "@/content/seo";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta(seo.home);

// Order: what it is → see it work → what you get → how it works (and why it's
// safe) → who it's for → price → who you'll work with → questions → book.
export default function HomePage() {
  return (
    <>
      <JsonLd data={graph(faqSchema(homeFaq))} />
      <Hero />
      <ProofStrip />

      <Section id="live-agent" labelledBy="live-title">
        <SectionHeader id="live-title" eyebrow={home.live.eyebrow} title={home.live.h2} lead={home.live.lead} />
        <div className="mt-12">
          <LazyLiveAgent />
        </div>
        <p className="mt-8">
          <TextLink href="/try">
            {home.live.tryLink} <span aria-hidden>→</span>
          </TextLink>
        </p>
      </Section>

      <AgentsGrid />
      <HowItWorks />

      <Section labelledBy="industries-title">
        <SectionHeader id="industries-title" eyebrow={home.industries.eyebrow} title={home.industries.h2} />
        <div className="mt-12 max-w-[960px]">
          <SceneVideo scene={homeServicesScene} />
        </div>
        <IndustryTabs />
      </Section>

      <PricingSection />
      <Founder />
      <FaqSection items={homeFaq} />
      <FinalCta />
    </>
  );
}
