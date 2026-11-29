import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { cases } from "@/content/cases";
import { faq as globalFaq } from "@/content/faq";
import type { Faq } from "@/content/agents";
import { home } from "@/content/home";
import { approvedTestimonials } from "@/content/testimonials";
import { cta, site, whatsappUrl } from "@/content/site";
import { PricingCards } from "../PricingCards";
import { Card, Section, SectionHeader, TextLink, cx } from "../ui";
import { AuditButton } from "../AuditButton";
import { ContactLink } from "../ContactLink";
import { CalEmbed } from "../CalEmbed";

export function PricingSection() {
  const h = home.pricing;
  return (
    <Section id="pricing" surface="paper" labelledBy="pricing-title">
      <SectionHeader id="pricing-title" eyebrow={h.eyebrow} title={h.h2} lead={h.lead} surface="paper" />
      <div className="mt-14">
        <PricingCards />
      </div>
      <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
        <AuditButton location="home_pricing" surface="paper">{cta.audit}</AuditButton>
        <TextLink href="/pricing#calculator" surface="paper">
          {h.secondary} <span aria-hidden>→</span>
        </TextLink>
      </div>
    </Section>
  );
}

export function CaseCards({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {cases.map((c) => (
        <li key={c.slug} className="reveal">
          <Link href={`/work/${c.slug}`} className="group flex h-full flex-col rounded-[16px] border border-line bg-graphite p-6 transition-colors hover:border-line-strong md:p-8">
            <H className="text-h3 text-white">{c.name}</H>
            <p className="mt-3 text-[16px] leading-relaxed text-body">{c.summary}</p>
            <p className="mt-auto flex flex-wrap gap-2 pt-6">
              {c.stack.map((s) => (
                <span key={s} className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-slate">
                  {s}
                </span>
              ))}
            </p>
            <span className="mt-6 flex items-center gap-1.5 text-[15px] font-medium text-signal">
              Read the case
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ProofWork() {
  const h = home.proofWork;
  const quotes = approvedTestimonials();
  return (
    <Section id="work" labelledBy="work-title">
      <SectionHeader id="work-title" eyebrow={h.eyebrow} title={h.h2} lead={h.lead} />
      <div className="mt-14">
        <CaseCards />
      </div>
      {quotes.length > 0 && (
        <ul className="mt-14 grid gap-4 md:grid-cols-2" aria-label="What clients say">
          {quotes.map((t) => (
            <li key={t.name}>
              <Card className="p-6 md:p-8">
                <blockquote className="text-[19px] leading-snug text-white">&ldquo;{t.quote}&rdquo;</blockquote>
                <p className="mt-5 font-mono text-[12px] uppercase tracking-[0.12em] text-slate">
                  {t.name} · {t.role}, {t.company}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function Founder() {
  const h = home.founder;
  return (
    <Section labelledBy="founder-title">
      <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-5 lg:col-span-4">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[16px] border border-line bg-graphite">
            <Image
              src={site.founder.photo}
              alt="Muhammad Arbaz, founder of ARBYNEX"
              fill
              sizes="(min-width: 1024px) 380px, (min-width: 768px) 40vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
        <div className="md:col-span-7 lg:col-span-8">
          <SectionHeader id="founder-title" eyebrow={h.eyebrow} title={h.h2} />
          <p className="mt-6 max-w-[680px] text-[17px] leading-relaxed text-body">{h.copy}</p>
          {/* TODO(arbaz): approve quote */}
          <blockquote className="mt-8 max-w-[680px] border-s-2 border-signal ps-5 text-[22px] font-medium leading-snug tracking-[-0.015em] text-white md:text-[26px]">
            &ldquo;{h.quote}&rdquo;
          </blockquote>
          <p className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
            <TextLink href="/work">
              {h.workLink} <span aria-hidden>→</span>
            </TextLink>
            <a href={site.contact.linkedinFounder} target="_blank" rel="noopener" className="underline underline-offset-[3px] text-signal">
              LinkedIn (founder)
            </a>
            <a href={site.contact.linkedinCompany} target="_blank" rel="noopener" className="underline underline-offset-[3px] text-signal">
              LinkedIn (company)
            </a>
          </p>
        </div>
      </div>
    </Section>
  );
}

export function FaqList({ items, surface = "paper" }: { items: Faq[]; surface?: "paper" | "ink" }) {
  const onPaper = surface === "paper";
  return (
    <ul className={cx("divide-y border-y", onPaper ? "divide-[#DDE2E8] border-[#DDE2E8]" : "divide-line border-line")}>
      {items.map((f) => (
        <li key={f.q}>
          <details className="group">
            <summary
              className={cx(
                "flex min-h-14 cursor-pointer items-center justify-between gap-6 py-5 text-[17px] font-medium md:text-[18px]",
                onPaper ? "text-ink" : "text-white",
              )}
            >
              <h3 className="font-medium">{f.q}</h3>
              <ChevronDown size={20} strokeWidth={1.5} aria-hidden className={cx("shrink-0 transition-transform group-open:rotate-180", onPaper ? "text-slate-deep" : "text-slate")} />
            </summary>
            <p className={cx("max-w-[680px] pb-6 text-[16px] leading-relaxed", onPaper ? "text-slate-deep" : "text-body")}>{f.a}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function FaqSection({ items = globalFaq }: { items?: Faq[] }) {
  const h = home.faq;
  return (
    <Section id="faq" surface="paper" labelledBy="faq-title">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <SectionHeader id="faq-title" eyebrow={h.eyebrow} title={h.h2} surface="paper" />
        </div>
        <div className="lg:col-span-8">
          <FaqList items={items} />
        </div>
      </div>
    </Section>
  );
}

export function FinalCta({ title = home.final.h2, lead = home.final.lead }: { title?: string; lead?: string }) {
  const wa = whatsappUrl();
  return (
    <section id="book" data-hide-sticky aria-labelledby="final-title" className="section-pad relative scroll-mt-20 border-t border-line bg-ink">
      <span id="contact" className="absolute -top-20" aria-hidden />
      <div className="container-site">
        <div className="mx-auto max-w-[760px] text-center">
          <h2 id="final-title" className="text-h2 text-white">{title}</h2>
          <p className="text-lead mx-auto mt-5 max-w-[620px] text-body">{lead}</p>
          <div className="mt-8 flex justify-center">
            <AuditButton location="final_cta">{cta.audit}</AuditButton>
          </div>
          <p className="mt-8 flex flex-wrap justify-center gap-x-3 gap-y-2 font-mono text-[12px] font-medium uppercase tracking-[0.12em] text-slate">
            <ContactLink kind="email" href={`mailto:${site.contact.email}`} className="inline-flex min-h-11 items-center hover:text-white">
              {site.contact.email}
            </ContactLink>
            {wa && (
              <>
                <span aria-hidden className="inline-flex items-center">·</span>
                <ContactLink kind="whatsapp" href={wa} className="inline-flex min-h-11 items-center hover:text-white">
                  WhatsApp
                </ContactLink>
              </>
            )}
            <span aria-hidden className="inline-flex items-center">·</span>
            <a href={site.contact.linkedinCompany} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center hover:text-white">
              LinkedIn
            </a>
          </p>
        </div>
        <div className="mx-auto mt-12 max-w-[1000px]">
          <CalEmbed location="final_cta" />
        </div>
      </div>
    </section>
  );
}
