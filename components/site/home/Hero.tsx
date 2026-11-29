import { Check } from "lucide-react";
import { dayLog, heroInitialRows } from "@/content/agent-log";
import { home } from "@/content/home";
import { cta } from "@/content/site";
import { AgentLog } from "../AgentLog";
import { Eyebrow } from "../ui";
import { AuditButton } from "../AuditButton";
import { TalkToAgentButton } from "../TalkToAgentButton";

export function Hero() {
  const h = home.hero;
  return (
    <section data-hero aria-labelledby="hero-title" className="relative overflow-hidden pb-16 pt-10 md:pb-24 md:pt-16 lg:pb-28 lg:pt-20">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
      <div className="container-site relative grid items-center gap-12 xl:grid-cols-12 xl:gap-12">
        <div className="xl:col-span-7">
          <Eyebrow dot="signal" as="p">{h.eyebrow}</Eyebrow>
          <h1 id="hero-title" className="text-display mt-5 max-w-[12ch] text-white">
            {h.h1}
          </h1>
          <p className="text-lead mt-6 max-w-[600px] text-body">{h.lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AuditButton location="hero">{cta.audit}</AuditButton>
            <TalkToAgentButton />
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-slate">
            {h.trust.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check size={14} strokeWidth={2} aria-hidden className="text-signal" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="w-full max-w-[640px] xl:col-span-5 xl:max-w-none">
          <AgentLog
            mode="live"
            title="Agent log · example"
            showLive={false}
            rows={dayLog}
            initialRows={heroInitialRows}
            summary={h.logSummary}
            caption="Illustrative activity"
          />
        </div>
      </div>
    </section>
  );
}

export function ProofStrip() {
  return (
    <section aria-label="Track record" className="border-y border-line bg-ink">
      <ul className="container-site scroll-thin flex snap-x snap-mandatory overflow-x-auto md:grid md:grid-cols-3 md:overflow-visible">
        {home.proof.map((p, i) => (
          <li
            key={p}
            className={`flex shrink-0 snap-start items-start gap-2.5 whitespace-nowrap py-5 pe-6 font-mono text-[12px] font-medium uppercase leading-[1.7] tracking-[0.1em] text-slate md:min-w-0 md:whitespace-normal md:py-6 md:pe-5 ${
              i > 0 ? "border-s border-line ps-6 md:ps-5" : ""
            }`}
          >
            <span aria-hidden className="mt-[0.6em] inline-block size-1.5 shrink-0 rounded-full bg-signal" />
            <span className="text-balance">{p}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
