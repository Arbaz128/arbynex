"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import {
  defaults,
  opsSavings,
  salesSavings,
  supportSavings,
  SINGLE_AGENT_MONTHLY,
  SINGLE_AGENT_SETUP,
  type SavingsResult,
} from "@/lib/savings";
import { track } from "@/lib/analytics";
import { AuditButton } from "./AuditButton";

type Tab = "support" | "ops" | "sales";
const TABS: { id: Tab; label: string }[] = [
  { id: "support", label: "Support" },
  { id: "ops", label: "Operations" },
  { id: "sales", label: "Sales" },
];

type Field = {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  /** "pct" values are stored 0–1 and shown 0–100. */
  unit: "count" | "pct" | "min" | "usd";
};

const FIELDS: Record<Tab, Field[]> = {
  support: [
    { key: "conversations", label: "Conversations per month", min: 0, max: 20000, step: 50, unit: "count" },
    { key: "routineShare", label: "Share that's routine", min: 0, max: 1, step: 0.05, unit: "pct" },
    { key: "minutes", label: "Minutes per conversation", min: 0, max: 60, step: 1, unit: "min" },
    { key: "hourlyCost", label: "Loaded hourly cost", min: 0, max: 200, step: 1, unit: "usd" },
  ],
  ops: [
    { key: "documents", label: "Documents per month", min: 0, max: 20000, step: 50, unit: "count" },
    { key: "minutes", label: "Minutes per document", min: 0, max: 60, step: 1, unit: "min" },
    { key: "agentShare", label: "Share an agent can handle", min: 0, max: 1, step: 0.05, unit: "pct" },
    { key: "hourlyCost", label: "Loaded hourly cost", min: 0, max: 200, step: 1, unit: "usd" },
  ],
  sales: [
    { key: "leads", label: "Leads per month", min: 0, max: 5000, step: 10, unit: "count" },
    { key: "slowShare", label: "Share not answered within 5 minutes", min: 0, max: 1, step: 0.05, unit: "pct" },
    { key: "closeRate", label: "Your close rate", min: 0, max: 1, step: 0.01, unit: "pct" },
    { key: "dealValue", label: "Average deal value", min: 0, max: 100000, step: 100, unit: "usd" },
    { key: "winBackShare", label: "Slow leads you'd win back with instant replies", min: 0, max: 1, step: 0.05, unit: "pct" },
  ],
};

const FORMULA: Record<Tab, string> = {
  support: "Hours saved per month = conversations × routine share × minutes ÷ 60. Value = hours × hourly cost.",
  ops: "Hours saved per month = documents × share an agent can handle × minutes ÷ 60. Value = hours × hourly cost.",
  sales: "Extra deals per month = leads × share answered slowly × close rate × share won back. Value = extra deals × average deal value.",
};

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const num = (n: number, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

function useAnimatedNumber(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240;
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const p = duration === 0 ? 1 : Math.min(1, (t - start) / duration);
      const val = a + (target - a) * (1 - Math.pow(1 - p, 3));
      setV(val);
      from.current = val;
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

function compute(tab: Tab, values: Record<string, number>): SavingsResult {
  if (tab === "support") return supportSavings(values as typeof defaults.support);
  if (tab === "ops") return opsSavings(values as typeof defaults.ops);
  return salesSavings(values as typeof defaults.sales);
}

export function Calculator({ compact = false, initialTab = "support" }: { compact?: boolean; initialTab?: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const [values, setValues] = useState<Record<Tab, Record<string, number>>>({
    support: { ...defaults.support },
    ops: { ...defaults.ops },
    sales: { ...defaults.sales },
  });
  const usedTabs = useRef(new Set<Tab>());
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();

  const result = compute(tab, values[tab]);
  const hours = useAnimatedNumber(result.hoursSaved);
  const deals = useAnimatedNumber(result.extraDeals);
  const value = useAnimatedNumber(result.monthlyValue);

  const set = (key: string, raw: number, f: Field) => {
    const v = Number.isFinite(raw) ? Math.min(Math.max(raw, f.min), f.unit === "pct" ? 1 : Number.MAX_SAFE_INTEGER) : 0;
    setValues((s) => ({ ...s, [tab]: { ...s[tab], [key]: v } }));
    if (!usedTabs.current.has(tab)) {
      usedTabs.current.add(tab);
      track("calculator_used", { tab });
    }
  };

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let n = i;
    if (e.key === "ArrowRight") n = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + TABS.length) % TABS.length;
    else return;
    e.preventDefault();
    setTab(TABS[n].id);
    tabRefs.current[n]?.focus();
  };

  return (
    <div className="rounded-[16px] border border-line bg-graphite">
      <div role="tablist" aria-label="Calculator type" onKeyDown={onTabKey} className="flex gap-1 border-b border-line p-2">
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`${uid}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            className={`min-h-11 flex-1 rounded-[10px] px-3 text-[15px] transition-colors sm:flex-none sm:px-5 ${
              tab === t.id ? "bg-ink text-white" : "text-body hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${tab}`} className="grid gap-8 p-5 md:p-8 lg:grid-cols-12 lg:gap-10">
        <div className="grid gap-6 lg:col-span-7">
          {FIELDS[tab].map((f) => {
            const v = values[tab][f.key];
            const shown = f.unit === "pct" ? Math.round(v * 100) : v;
            const id = `${uid}-${tab}-${f.key}`;
            return (
              <div key={f.key}>
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor={id} className="text-[15px] text-body">
                    {f.label}
                  </label>
                  <div className="flex items-center gap-1.5 rounded-[10px] border border-line bg-ink px-2.5 focus-within:border-signal">
                    {f.unit === "usd" && <span className="font-mono text-[13px] text-slate">$</span>}
                    <input
                      id={id}
                      type="number"
                      inputMode="decimal"
                      min={f.min}
                      max={f.unit === "pct" ? 100 : undefined}
                      step={f.unit === "pct" ? 1 : f.step}
                      value={shown}
                      onChange={(e) => set(f.key, f.unit === "pct" ? Number(e.target.value) / 100 : Number(e.target.value), f)}
                      className="h-10 w-24 bg-transparent text-right font-mono text-[14px] text-white tabular outline-none"
                    />
                    {f.unit === "pct" && <span className="font-mono text-[13px] text-slate">%</span>}
                    {f.unit === "min" && <span className="font-mono text-[13px] text-slate">min</span>}
                  </div>
                </div>
                <input
                  type="range"
                  aria-label={`${f.label} slider`}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={Math.min(v, f.max)}
                  onChange={(e) => set(f.key, Number(e.target.value), f)}
                  className="mt-3 h-6 w-full cursor-pointer accent-[#2CE5A7]"
                />
              </div>
            );
          })}
          {!compact && (
            <details className="group rounded-[10px] border border-line px-4">
              <summary className="flex min-h-11 cursor-pointer items-center text-[15px] text-white">How we calculate this</summary>
              <p className="pb-4 font-mono text-[13px] leading-relaxed text-body">{FORMULA[tab]}</p>
              <p className="pb-4 text-[14px] text-slate">
                Plan comparison uses the Single Agent plan: ${num(SINGLE_AGENT_SETUP)} setup + ${num(SINGLE_AGENT_MONTHLY)}/month. Model and phone usage is billed at cost and not included.
              </p>
            </details>
          )}
        </div>

        <div className="lg:col-span-5">
          <dl aria-live="polite" className="grid gap-3">
            {tab === "sales" ? (
              <ResultCard label="Extra deals per month" value={num(deals, 1)} />
            ) : (
              <ResultCard label="Hours saved per month" value={num(hours)} />
            )}
            <ResultCard label="Value per month" value={money(value)} highlight />
            <ResultCard
              label="vs Single Agent plan"
              value={result.netVsPlan >= 0 ? `${money(result.netVsPlan)} ahead` : `${money(-result.netVsPlan)} short`}
              sub={`after the ${money(SINGLE_AGENT_MONTHLY)}/month fee`}
            />
            {result.paybackMonths !== null && (
              <ResultCard label="Payback on setup" value={`${num(result.paybackMonths, 1)} months`} sub={`on the ${money(SINGLE_AGENT_SETUP)} setup`} />
            )}
          </dl>
          <p className="mt-5 text-[13px] leading-relaxed text-slate">
            Estimate based on your inputs. Not a guarantee. Get your real numbers in the free audit.
          </p>
          <div className="mt-5">
            <AuditButton location={compact ? "calculator_teaser" : "calculator"} className="w-full whitespace-normal text-center">
              Get the real number in your free audit
            </AuditButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function ResultCard({ label, value, sub, highlight }: { label: string; value: string; sub?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-[10px] border p-4 ${highlight ? "border-agent-border bg-agent-fill" : "border-line bg-ink"}`}>
      <dt className="font-mono text-[12px] uppercase tracking-[0.12em] text-slate">{label}</dt>
      <dd className={`mt-1.5 text-[28px] font-semibold leading-tight tracking-[-0.02em] tabular ${highlight ? "text-signal" : "text-white"}`}>
        {value}
        {sub && <span className="mt-0.5 block text-[13px] font-normal tracking-normal text-slate">{sub}</span>}
      </dd>
    </div>
  );
}
