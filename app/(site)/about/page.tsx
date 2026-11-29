import type { Metadata } from "next";
import Image from "next/image";
import { home } from "@/content/home";
import { site } from "@/content/site";
import { Logo } from "@/components/site/Logo";
import { CtaBand } from "@/components/site/PageHero";
import { Card, Eyebrow, Section, SectionHeader } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, graph } from "@/lib/schema";

export const metadata: Metadata = {
  title: "About",
  description:
    "ARBYNEX is founded by Muhammad Arbaz, who has spent three years shipping production software for US clients. AI Agents as a Service, built properly.",
  alternates: { canonical: "/about" },
};

const principles = [
  { n: "01", title: "Real numbers or no numbers.", text: "Every figure we show is real or clearly labelled as an example." },
  { n: "02", title: "Agents act only on what you approved.", text: "Approved knowledge, approved actions, approval steps for anything sensitive." },
  { n: "03", title: "A person is always one step away.", text: "Handoff with full context whenever the agent is unsure." },
  { n: "04", title: "Every action is logged.", text: "A log you can read any time, not a black box." },
  { n: "05", title: "You own everything.", text: "Code, accounts, prompts and data stay with you." },
  { n: "06", title: "Improve every month.", text: "We review the logs, fix what was missed and add what's next." },
];

const how = [
  { title: "You work with the founder", text: "No account managers between you and the person building your agent." },
  { title: "Built in your accounts", text: "Your cloud, your model keys, your phone numbers. We get least-privilege access." },
  { title: "Small scope first", text: "One agent, one workflow, proven on real cases before it grows." },
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={graph(breadcrumbSchema([{ name: "About", path: "/about" }]))} />
      <section data-hero aria-labelledby="page-title" className="relative overflow-hidden pb-16 pt-10 md:pb-24 md:pt-16">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
        <div className="container-site relative grid items-center gap-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <Logo height={30} />
            <p className="text-label mt-3 text-slate">{site.category}</p>
            <h1 id="page-title" className="text-page mt-10 text-white">Built properly. Run for you.</h1>
            <p className="text-lead mt-6 max-w-[620px] text-body">{home.founder.aboutLead}</p>
            {/* TODO(arbaz): confirm location line */}
            <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.12em] text-slate">{site.locationLine}</p>
          </div>
          <div className="md:col-span-5">
            <div className="relative mx-auto aspect-[4/5] max-w-[380px] overflow-hidden rounded-[16px] border border-line bg-graphite">
              <Image src={site.founder.photo} alt="Muhammad Arbaz, founder of ARBYNEX" fill priority sizes="(min-width: 768px) 380px, 100vw" className="object-cover" />
            </div>
            <p className="mt-4 text-center text-[15px] text-white">
              {site.founder.name} <span className="text-slate">· Founder</span>
            </p>
          </div>
        </div>
      </section>

      <Section surface="graphite" labelledBy="story-title">
        <div className="mx-auto max-w-[760px]">
          <Eyebrow surface="graphite">The story</Eyebrow>
          <h2 id="story-title" className="text-h2 mt-4 text-white">From production software to production agents.</h2>
          <div className="mt-6 grid gap-5 text-[17px] leading-relaxed text-body">
            <p>For three years I&apos;ve shipped software for US clients where mistakes cost money: messaging automation on the Meta Graph API, Stripe billing, and a hosting platform that takes a customer from payment to a live Windows server in 2–5 minutes with no human involved.</p>
            <p>That work taught one lesson: the demo is the easy part. What matters is what happens at 2 AM, when a webhook retries, an input is strange or a customer is upset. Systems need rules, logs, approvals and someone watching.</p>
            <p>ARBYNEX applies that discipline to AI agents. We build them around your workflows, run them in your accounts and improve them every month. You&apos;ll work with me directly.</p>
          </div>
          <blockquote className="mt-10 border-s-2 border-signal ps-5 text-[24px] font-medium leading-snug tracking-[-0.015em] text-white">
            &ldquo;{home.founder.quote}&rdquo;
          </blockquote>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <a href={site.contact.linkedinFounder} target="_blank" rel="noopener" className="text-signal underline underline-offset-[3px]">LinkedIn (founder)</a>
            <a href={site.contact.linkedinCompany} target="_blank" rel="noopener" className="text-signal underline underline-offset-[3px]">LinkedIn (company)</a>
          </p>
        </div>
      </Section>

      <Section labelledBy="principles-title">
        <SectionHeader id="principles-title" eyebrow="Principles" title="Six rules we don't bend." />
        <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((p) => (
            <li key={p.n}>
              <Card className="h-full p-6">
                <p className="font-mono text-[13px] text-signal tabular">{p.n}</p>
                <h3 className="mt-3 text-[19px] font-semibold tracking-[-0.02em] text-white">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-body">{p.text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </Section>

      <Section surface="paper" labelledBy="how-we-work-title">
        <SectionHeader id="how-we-work-title" eyebrow="How we work" title="Small team, direct line, your accounts." surface="paper" />
        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {how.map((h) => (
            <li key={h.title}>
              <Card surface="paper" className="h-full p-6">
                <h3 className="text-[19px] font-semibold text-ink">{h.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-deep">{h.text}</p>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand title="Let's find your first agent." lead="A free 30-minute audit, then a working demo on your data within 72 hours." location="about_band" />
    </>
  );
}
