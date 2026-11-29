import type { Metadata } from "next";
import { home } from "@/content/home";
import { AgentsGrid, Reliability, WhyNow } from "@/components/site/home/Sections";
import { CtaBand, PageHero } from "@/components/site/PageHero";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "AI agents for support, operations, sales and voice",
  description:
    "Six AI agents, built and run for you: Customer Support, Operations, Sales & Lead, Voice, Data & Reporting and Custom Agents. AI Agents as a Service.",
  alternates: { canonical: "/agents" },
};

export default function AgentsIndexPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "Agents", path: "/agents" }]))} />
      <PageHero eyebrow={home.agents.eyebrow} title={home.agents.h2} lead={home.agents.lead} location="agents_index" />
      <AgentsGrid headingLevel="h1" />
      <Reliability />
      <WhyNow />
      <CtaBand title="Not sure which agent to start with?" lead="That's what the free audit is for. We find the work an agent pays for fastest." location="agents_index_band" />
    </>
  );
}
