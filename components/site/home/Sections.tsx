import { ViewTransition } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { agents } from "@/content/agents";
import { reliabilityRows } from "@/content/agent-log";
import { home } from "@/content/home";
import { verifiedStats } from "@/content/stats";
import { AgentIcon } from "../AgentIcon";
import { AgentLog } from "../AgentLog";
import { CountUp } from "../CountUp";
import { Card, Section, SectionHeader, TextLink } from "../ui";
import { AuditButton } from "../AuditButton";

export function WhyNow() {
  const s = verifiedStats();
  const h = home.whyNow;
  if (s.length === 0) return null;
  return (
    <Section labelledBy="why-now-title">
      <SectionHeader id="why-now-title" eyebrow={h.eyebrow} title={h.h2} lead={h.lead} />
      <ul className="mt-14 grid gap-4 lg:grid-cols-3">
        {s.map((stat) => (
          <li key={stat.sourceUrl} className="reveal">
            <Card className="flex h-full flex-col p-6 md:p-8">
              <p className="text-[56px] font-semibold leading-none tracking-[-0.035em] text-signal md:text-[64px]">
                <CountUp value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-5 text-[17px] leading-snug text-white">{stat.label}</p>
              <p className="mt-auto pt-6 font-mono text-[12px] leading-relaxed text-slate">
                Source:{" "}
                <a href={stat.sourceUrl} target="_blank" rel="noopener" className="underline underline-offset-[3px] hover:text-white">
                  {stat.sourceName} ({stat.year})
                </a>
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function AgentsGrid({ headingLevel = "h2" }: { headingLevel?: "h2" | "h1" }) {
  const h = home.agents;
  return (
    <Section id="agents" labelledBy="agents-title" aliases={["services", "ai"]}>
      {headingLevel === "h2" ? (
        <SectionHeader id="agents-title" eyebrow={h.eyebrow} title={h.h2} lead={h.lead} />
      ) : (
        <h2 id="agents-title" className="sr-only">All six agents</h2>
      )}
      <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${headingLevel === "h2" ? "mt-14" : ""}`}>
        {agents.map((a) => (
          <li key={a.slug} className="reveal">
            <Link
              href={`/agents/${a.slug}`}
              className="group flex h-full flex-col rounded-[16px] border border-line bg-graphite p-6 transition-colors duration-150 hover:border-line-strong md:p-7"
            >
              <ViewTransition name={`agent-${a.slug}`} share="morph" default="none">
                <span className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-ink">
                    <AgentIcon name={a.icon} className="text-slate transition-colors group-hover:text-white" />
                  </span>
                  <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">{a.name}</h3>
                </span>
              </ViewTransition>
              <p className="mt-4 text-[16px] leading-snug text-white">{a.outcome}</p>
              <ul className="mt-4 grid gap-2">
                {a.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5 text-[15px] leading-snug text-body">
                    <Check size={16} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-signal" />
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <p className="flex items-center gap-2 rounded-[10px] border border-line bg-ink px-3 py-2 font-mono text-[12px] text-slate">
                  <span className="inline-block size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                  <span className="type-line min-w-0 max-w-full truncate tabular">{a.sampleLog}</span>
                </p>
                <span className="mt-4 flex items-center gap-1.5 text-[15px] font-medium text-signal">
                  {h.cardLink}
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-[16px] text-body">
        {h.saasLine}{" "}
        <TextLink href="/saas">
          Custom SaaS <span aria-hidden>→</span>
        </TextLink>
      </p>
    </Section>
  );
}

export function AsAService() {
  const h = home.service;
  return (
    <Section surface="paper" labelledBy="service-title">
      <SectionHeader id="service-title" eyebrow={h.eyebrow} title={h.h2} surface="paper" />
      <ol className="mt-14 grid gap-4 lg:grid-cols-3">
        {h.columns.map((c) => (
          <li key={c.n} className="reveal">
            <Card surface="paper" className="flex h-full flex-col p-6 md:p-8">
              <p className="font-mono text-[40px] font-medium leading-none tracking-[-0.02em] text-ink tabular">{c.n}</p>
              <h3 className="text-h3 mt-6 text-ink">{c.title}</h3>
              <p className="mt-3 text-[16px] leading-relaxed text-slate-deep">{c.text}</p>
              <p className="mt-auto flex items-center gap-2 pt-6 font-mono text-[12px] text-slate-deep">
                <span className="rounded-full border border-slate-deep/30 px-2 py-0.5 uppercase tracking-[0.1em]">{c.detail[0]}</span>
                <span>{c.detail[1]}</span>
              </p>
            </Card>
          </li>
        ))}
      </ol>
      <p className="mt-10 max-w-[760px] text-[19px] font-semibold leading-snug tracking-[-0.01em] text-ink">{h.ownership}</p>
    </Section>
  );
}

export function HowItWorks() {
  const h = home.how;
  return (
    <Section id="how-it-works" labelledBy="how-title" aliases={["process"]}>
      <SectionHeader id="how-title" eyebrow={h.eyebrow} title={h.h2} />
      <div className="relative mt-14">
        {/* Progress line: fills as you scroll (CSS scroll-driven, progressive enhancement). */}
        <div aria-hidden className="absolute bottom-6 start-[19px] top-6 w-px bg-line lg:bottom-auto lg:end-[10%] lg:start-[20px] lg:top-[19px] lg:h-px lg:w-auto">
          <div className="progress-fill h-full w-full bg-signal" />
        </div>
        <ol className="relative grid gap-10 lg:grid-cols-5 lg:gap-6">
          {h.steps.map((s) => (
            <li key={s.n} className="flex gap-5 lg:flex-col lg:gap-6">
              <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-agent-border bg-agent-fill font-mono text-[13px] font-medium text-signal tabular">
                {s.n}
              </span>
              <div>
                <h3 className="text-[19px] font-semibold tracking-[-0.02em] text-white">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-body">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-14">
        <AuditButton location="how_it_works" className="whitespace-normal text-center">{h.cta}</AuditButton>
      </div>
    </Section>
  );
}

export function Reliability() {
  const h = home.reliability;
  return (
    <Section surface="graphite" labelledBy="reliability-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <SectionHeader id="reliability-title" eyebrow={h.eyebrow} title={h.h2} lead={h.lead} surface="graphite" />
          <ul className="mt-10 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {h.items.map((i) => (
              <li key={i.strong} className="flex gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-agent-border bg-agent-fill">
                  <Check size={14} strokeWidth={2} className="text-signal" aria-hidden />
                </span>
                <p className="text-[16px] leading-snug text-body">
                  <strong className="font-semibold text-white">{i.strong}</strong> {i.rest}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-5 lg:pt-12">
          <AgentLog
            rows={reliabilityRows}
            mode="static"
            title="Agent log · approvals"
            caption="Example run"
            summary="Example run: an agent hands a legal question to the owner, and a refund above the limit waits for human approval before it is sent."
            className="bg-ink!"
          />
        </div>
      </div>
    </Section>
  );
}
