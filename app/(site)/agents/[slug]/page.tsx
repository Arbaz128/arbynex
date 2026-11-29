import { ViewTransition } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { agents, getAgent, type Agent } from "@/content/agents";
import { rowsForAgent } from "@/content/agent-log";
import { agentPricePointer } from "@/content/pricing";
import { AgentIcon } from "@/components/site/AgentIcon";
import { AgentLog } from "@/components/site/AgentLog";
import { AgentExample } from "@/components/site/AgentExample";
import { AgentPageView } from "@/components/site/AgentPageView";
import { SceneVideo } from "@/components/site/SceneVideo";
import { agentScenes } from "@/content/scenes";
import { CtaBand, PageHero } from "@/components/site/PageHero";
import { FaqList } from "@/components/site/home/Sections2";
import { Card, Eyebrow, Section, SectionHeader, TextLink } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, faqSchema, graph, serviceSchema } from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return agents.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/agents/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const a = getAgent(slug);
  if (!a) return {};
  return {
    title: a.name,
    description: a.metaDescription,
    alternates: { canonical: `/agents/${a.slug}` },
    openGraph: { title: `${a.name} · ARBYNEX`, description: a.metaDescription },
  };
}

export default async function AgentPage({ params }: PageProps<"/agents/[slug]">) {
  const { slug } = await params;
  const a = getAgent(slug);
  if (!a) notFound();
  const related = a.related.map((s) => getAgent(s)).filter((x): x is Agent => Boolean(x));
  const pool = rowsForAgent(a.shortName);
  const scene = agentScenes[a.slug];

  return (
    <>
      <JsonLd
        data={graph(
          serviceSchema(a),
          faqSchema(a.faq),
          breadcrumbSchema([
            { name: "Agents", path: "/agents" },
            { name: a.name, path: `/agents/${a.slug}` },
          ]),
        )}
      />
      <AgentPageView slug={a.slug} />
      <PageHero
        eyebrow={`Agent ${String(agents.indexOf(a) + 1).padStart(2, "0")} of ${String(agents.length).padStart(2, "0")}`}
        title={a.h1}
        lead={a.lead}
        location={`agent_${a.slug}`}
        titleSlot={
          <>
            <ViewTransition name={`agent-${a.slug}`} share="morph" default="none">
              <span className="mt-6 inline-flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-graphite">
                  <AgentIcon name={a.icon} className="text-white" />
                </span>
                <span className="text-[19px] font-semibold tracking-[-0.02em] text-white">{a.name}</span>
              </span>
            </ViewTransition>
            <h1 id="page-title" className="text-page mt-5 text-white">
              {a.h1}
            </h1>
          </>
        }
        aside={
          <AgentLog
            mode="live"
            rows={pool}
            title={`Agent log · ${a.shortName}`}
            showLive={false}
            caption="Illustrative activity"
            summary={`Example activity log for the ${a.name}.`}
          />
        }
      />

      {a.slug === "voice-agent" && process.env.NEXT_PUBLIC_VOICE_DEMO_NUMBER && (
        <section aria-labelledby="voice-demo-title" className="border-y border-line bg-graphite py-10">
          <div className="container-site flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
            <div>
              <h2 id="voice-demo-title" className="text-h3 text-white">Call our AI receptionist</h2>
              <p className="mt-2 text-body">Hear it answer, book and take a message. It will tell you it&apos;s an AI.</p>
            </div>
            <a href={`tel:${process.env.NEXT_PUBLIC_VOICE_DEMO_NUMBER}`} className="inline-flex min-h-12 items-center rounded-[10px] bg-signal px-5 font-semibold text-ink">
              Call {process.env.NEXT_PUBLIC_VOICE_DEMO_NUMBER}
            </a>
          </div>
        </section>
      )}

      <Section labelledBy="handles-title">
        <SectionHeader id="handles-title" eyebrow="What it handles" title={`What the ${a.name} handles`} />
        {scene && (
          <div className="mt-12 max-w-[960px]">
            <SceneVideo scene={scene} />
          </div>
        )}
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {a.handles.map((h) => (
            <li key={h}>
              <Card className="flex h-full gap-3 p-5 md:p-6">
                <Check size={18} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-signal" />
                <span className="text-[16px] leading-snug text-white">{h}</span>
              </Card>
            </li>
          ))}
        </ul>
      </Section>

      <Section surface="paper" labelledBy="steps-title">
        <SectionHeader id="steps-title" eyebrow="How it works" title="Four steps to live." surface="paper" />
        <ol className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {a.steps.map((s, i) => (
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

      <Section labelledBy="example-title">
        <SectionHeader id="example-title" eyebrow="Example" title="What it looks like in practice." />
        <div className="mt-12">
          <AgentExample example={a.example} />
        </div>
      </Section>

      <Section surface="graphite" labelledBy="tools-title">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader id="tools-title" eyebrow="Integrations" title="Works with tools like…" surface="graphite" />
            <ul className="mt-8 flex flex-wrap gap-2">
              {a.tools.map((t) => (
                <li key={t} className="rounded-full border border-line bg-ink px-3.5 py-2 text-[14px] text-body">
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[14px] text-slate">Your exact stack is confirmed in the free audit.</p>
          </div>
          <div>
            <Eyebrow surface="graphite">Guardrails</Eyebrow>
            <h2 className="text-h2 mt-4 text-white">Safe by default.</h2>
            <ul className="mt-8 grid gap-4">
              {a.guardrails.map((g) => (
                <li key={g} className="flex gap-3 text-[16px] text-body">
                  <ShieldCheck size={20} strokeWidth={1.5} aria-hidden className="shrink-0 text-signal" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section labelledBy="fit-title">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeader id="fit-title" eyebrow="Good first agent if…" title="Start here when this sounds familiar." />
            <ul className="mt-8 grid gap-4">
              {a.goodFirstIf.map((g) => (
                <li key={g} className="flex gap-3 text-[17px] text-white">
                  <Check size={20} strokeWidth={1.5} aria-hidden className="shrink-0 text-signal" />
                  {g}
                </li>
              ))}
            </ul>
          </div>
          <Card className="self-start p-6 md:p-8">
            <p className="text-label text-slate">Pricing</p>
            <p className="mt-4 text-[22px] font-semibold leading-snug tracking-[-0.02em] text-white tabular">{agentPricePointer(a.pricing)}</p>
            <p className="mt-3 text-[15px] text-body">Model and phone usage is billed at cost to your own accounts. Monthly, cancel anytime.</p>
            <p className="mt-6">
              <TextLink href="/pricing">
                See all plans <span aria-hidden>→</span>
              </TextLink>
            </p>
          </Card>
        </div>
      </Section>

      <Section surface="paper" labelledBy="agent-faq-title">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader id="agent-faq-title" eyebrow="FAQ" title={`${a.shortName === "Custom" ? "Custom agent" : a.name} questions`} surface="paper" />
          </div>
          <div className="lg:col-span-8">
            <FaqList items={a.faq} />
          </div>
        </div>
      </Section>

      <Section labelledBy="related-title">
        <h2 id="related-title" className="text-h3 text-white">Related agents</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {related.map((r) => (
            <li key={r.slug}>
              <Link href={`/agents/${r.slug}`} className="group flex items-center gap-4 rounded-[16px] border border-line bg-graphite p-5 hover:border-line-strong">
                <AgentIcon name={r.icon} className="shrink-0 text-slate group-hover:text-white" />
                <span className="flex-1">
                  <span className="block text-[17px] font-semibold text-white">{r.name}</span>
                  <span className="mt-0.5 block text-[14px] text-body">{r.outcome}</span>
                </span>
                <ArrowRight size={18} strokeWidth={1.5} aria-hidden className="text-signal" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand title={`See a ${a.name} working on your data, in 72 hours.`} lead="Book a free 30-minute AI audit. No cost, no obligation." location={`agent_${a.slug}_band`} />
    </>
  );
}
