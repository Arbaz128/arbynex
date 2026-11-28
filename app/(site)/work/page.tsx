import type { Metadata } from "next";
import { home } from "@/content/home";
import { CaseCards } from "@/components/site/home/Sections2";
import { CtaBand, PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Production software ARBYNEX has shipped: a zero-touch hosting platform, Floww messaging automation on the Meta Graph API, DokanOS retail POS and Toolrift.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "Work", path: "/work" }]))} />
      <PageHero eyebrow={home.proofWork.eyebrow} title={home.proofWork.h2} lead={home.proofWork.lead} location="work_index" showTalk={false} />
      <Section labelledBy="cases-title" className="pt-0!">
        <h2 id="cases-title" className="sr-only">Case studies</h2>
        <CaseCards />
        {/* TODO(arbaz): confirm NDA line */}
        <p className="mt-10 text-[16px] text-body">Some client work is under NDA; we&apos;re happy to walk you through it on a call.</p>
      </Section>
      <CtaBand title="Want this discipline on your agents?" location="work_band" />
    </>
  );
}
