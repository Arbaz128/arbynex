import type { ReactNode } from "react";
import { Eyebrow } from "./ui";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <section aria-labelledby="page-title" className="section-pad">
      <div className="container-site max-w-[760px]">
        <Eyebrow>Legal · draft for review</Eyebrow>
        <h1 id="page-title" className="text-h2 mt-4 text-white">{title}</h1>
        <p className="mt-3 font-mono text-[12px] uppercase tracking-[0.12em] text-slate">Last updated {updated}</p>
        <div className="mt-10 grid gap-8 text-[17px] leading-relaxed text-body [&_a]:text-signal [&_a]:underline [&_a]:underline-offset-[3px] [&_h2]:text-[22px] [&_h2]:font-semibold [&_h2]:tracking-[-0.02em] [&_h2]:text-white [&_li]:ms-5 [&_li]:list-disc [&_ul]:mt-3 [&_ul]:grid [&_ul]:gap-2">
          {children}
        </div>
      </div>
    </section>
  );
}
