import type { ReactNode } from "react";
import { cta } from "@/content/site";
import { AuditButton } from "./AuditButton";
import { TalkToAgentButton } from "./TalkToAgentButton";
import { Eyebrow } from "./ui";

/** Inner-page hero: eyebrow, H1, lead, CTAs, optional right column. */
export function PageHero({
  eyebrow,
  title,
  lead,
  aside,
  primaryLabel = cta.audit,
  primaryHref = "/audit",
  showTalk = true,
  location,
  titleSlot,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  aside?: ReactNode;
  primaryLabel?: string;
  primaryHref?: string;
  showTalk?: boolean;
  location: string;
  /** Replaces the plain H1 (e.g. to wrap it in a view transition). */
  titleSlot?: ReactNode;
}) {
  return (
    <section data-hero aria-labelledby="page-title" className="relative overflow-hidden pb-16 pt-10 md:pb-20 md:pt-16">
      <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
      <div className={`container-site relative grid items-center gap-12 ${aside ? "xl:grid-cols-12 xl:gap-12" : ""}`}>
        <div className={aside ? "xl:col-span-7" : "max-w-[820px]"}>
          <Eyebrow dot="signal">{eyebrow}</Eyebrow>
          {titleSlot ?? (
            <h1 id="page-title" className="text-page mt-5 text-white">
              {title}
            </h1>
          )}
          <p className="text-lead mt-6 max-w-[620px] text-body">{lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AuditButton location={location} href={primaryHref}>
              {primaryLabel}
            </AuditButton>
            {showTalk && <TalkToAgentButton />}
          </div>
        </div>
        {aside && <div className="w-full max-w-[640px] xl:col-span-5 xl:max-w-none">{aside}</div>}
      </div>
    </section>
  );
}

export function CtaBand({ title, lead, location }: { title: string; lead?: string; location: string }) {
  return (
    <section data-hide-sticky aria-labelledby="cta-band-title" className="section-pad border-t border-line bg-ink">
      <div className="container-site text-center">
        <h2 id="cta-band-title" className="text-h2 mx-auto max-w-[760px] text-white">
          {title}
        </h2>
        {lead && <p className="text-lead mx-auto mt-5 max-w-[620px] text-body">{lead}</p>}
        <div className="mt-8 flex justify-center">
          <AuditButton location={location}>{cta.audit}</AuditButton>
        </div>
      </div>
    </section>
  );
}
