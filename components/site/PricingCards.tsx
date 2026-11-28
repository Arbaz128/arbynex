import { Check } from "lucide-react";
import { plans, pricingFootnote, usd } from "@/content/pricing";
import { Card, cx } from "./ui";

export function PricingCards({ headingLevel = "h3" }: { headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <div>
      <ul className="grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <li key={p.id}>
            <Card surface="paper" className={cx("flex h-full flex-col p-6 md:p-8", p.featured && "ring-1 ring-ink")}>
              <div className="flex items-center justify-between gap-3">
                <H className="text-[20px] font-semibold tracking-[-0.02em] text-ink">{p.name}</H>
                {p.featured && (
                  <span className="rounded-full bg-ink px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-white">
                    Up to 3 agents
                  </span>
                )}
              </div>
              <p className="mt-2 text-[15px] text-slate-deep">{p.forWho}</p>
              <p className="mt-6 text-ink tabular">
                <span className="text-[14px] text-slate-deep">from </span>
                <span className="text-[40px] font-semibold leading-none tracking-[-0.03em]">{usd(p.setup)}</span>
                {p.monthly ? (
                  <span className="mt-2 block text-[16px] text-slate-deep">
                    setup + <span className="font-semibold text-ink">{usd(p.monthly)}</span>/month
                  </span>
                ) : (
                  <span className="mt-2 block text-[16px] text-slate-deep">scoped per project</span>
                )}
              </p>
              <ul className="mt-6 grid gap-2.5 border-t border-[#E3E7EC] pt-6">
                {p.includes.map((i) => (
                  <li key={i} className="flex gap-2.5 text-[15px] leading-snug text-slate-deep">
                    <Check size={16} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0 text-signal-deep" />
                    {i}
                  </li>
                ))}
              </ul>
            </Card>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-[760px] text-[14px] leading-relaxed text-slate-deep">{pricingFootnote}</p>
    </div>
  );
}
