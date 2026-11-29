"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { industries } from "@/content/industries";
import { AgentLog } from "../AgentLog";
import { TextLink } from "../ui";

/** WAI-ARIA tabs with automatic activation and arrow/Home/End keys. */
export function IndustryTabs() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const last = industries.length - 1;
    let next = active;
    if (e.key === "ArrowRight") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const ind = industries[active];

  return (
    <div className="mt-12">
      <div
        role="tablist"
        aria-label="Industries"
        onKeyDown={onKey}
        className="scroll-thin -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 md:mx-0 md:flex-wrap md:px-0"
      >
        {industries.map((i, idx) => (
          <button
            key={i.id}
            ref={(el) => {
              tabs.current[idx] = el;
            }}
            role="tab"
            id={`tab-${i.id}`}
            aria-selected={idx === active}
            aria-controls={`panel-${i.id}`}
            tabIndex={idx === active ? 0 : -1}
            onClick={() => setActive(idx)}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-[15px] transition-colors duration-150 ${
              idx === active ? "border-signal bg-agent-fill text-white" : "border-line text-body hover:border-line-strong hover:text-white"
            }`}
          >
            {i.label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`panel-${ind.id}`}
        aria-labelledby={`tab-${ind.id}`}
        tabIndex={0}
        className="mt-8 grid gap-8 rounded-[16px] lg:grid-cols-12 lg:gap-10"
      >
        <div className="lg:col-span-6">
          <p className="text-label text-slate">Usual first agent</p>
          <h3 className="text-h3 mt-3 text-white">{ind.firstAgent}</h3>
          <ul className="mt-6 grid gap-3">
            {ind.handles.map((h) => (
              <li key={h} className="flex gap-3 text-[16px] text-body">
                <Check size={18} strokeWidth={1.5} aria-hidden className="mt-0.5 shrink-0 text-signal" />
                {h}
              </li>
            ))}
          </ul>
          {ind.note && <p className="mt-6 max-w-[520px] text-[15px] leading-relaxed text-slate">{ind.note}</p>}
          {ind.link && (
            <p className="mt-6">
              <TextLink href={ind.link.href}>
                {ind.link.label} <span aria-hidden>→</span>
              </TextLink>
            </p>
          )}
        </div>
        <div className="lg:col-span-6">
          <AgentLog
            key={ind.id}
            rows={ind.log}
            mode="static"
            title={`Agent log · ${ind.label}`}
            caption="Illustrative day"
            maxRows={4}
            summary={`Illustrative day for ${ind.label}: ${ind.log.map((r) => r.action).join("; ")}.`}
          />
        </div>
      </div>
    </div>
  );
}
