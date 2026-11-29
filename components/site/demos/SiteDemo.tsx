"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Globe, RotateCcw } from "lucide-react";
import { tryDemo as c } from "@/content/demos";
import { track } from "@/lib/analytics";
import { AuditButton } from "../AuditButton";
import { Bubble, Typing } from "./MissedCallDemo";
import { useDemoChat } from "./useDemoChat";

type Ctx = { name: string; host: string; content: string };
type ErrorCode = keyof typeof c.errors;

export function SiteDemo() {
  const [url, setUrl] = useState("");
  const [reading, setReading] = useState(false);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [site, setSite] = useState<{ ctx: Ctx; sig: string } | null>(null);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const siteRef = useRef(site);
  useEffect(() => {
    siteRef.current = site;
  }, [site]);

  const { bubbles, busy, turns, offline, send, reset } = useDemoChat("site", () =>
    siteRef.current ? { ctx: siteRef.current.ctx, sig: siteRef.current.sig } : {},
  );
  const atLimit = turns >= 10;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [bubbles.length, busy]);

  const build = async (e: FormEvent) => {
    e.preventDefault();
    if (reading || !url.trim()) return;
    setError(null);
    setReading(true);
    try {
      const res = await fetch("/api/try/read", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json()) as { ctx?: Ctx; sig?: string; error?: ErrorCode };
      if (!res.ok || !data.ctx || !data.sig) {
        setError(data.error && data.error in c.errors ? data.error : "unreachable");
        return;
      }
      setSite({ ctx: data.ctx, sig: data.sig });
      track("demo_site_built", { host: data.ctx.host });
    } catch {
      setError("unreachable");
    } finally {
      setReading(false);
    }
  };

  const submit = (e?: FormEvent, preset?: string) => {
    e?.preventDefault();
    const text = (preset ?? input).trim();
    if (!text || busy || atLimit || !site) return;
    setInput("");
    send(text);
  };

  const restart = () => {
    reset();
    setSite(null);
    setInput("");
    setError(null);
  };

  if (!site) {
    return (
      <form onSubmit={build} className="max-w-[640px]">
        <label htmlFor="try-url" className="text-label text-slate">
          {c.urlLabel}
        </label>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Globe size={18} strokeWidth={1.5} aria-hidden className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-slate" />
            <input
              id="try-url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              inputMode="url"
              autoComplete="url"
              maxLength={300}
              placeholder={c.urlPlaceholder}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "try-error" : undefined}
              className="min-h-12 w-full rounded-[10px] border border-line bg-graphite ps-11 pe-4 text-[16px] text-white placeholder:text-slate focus:border-signal focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={reading || !url.trim()}
            className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-[10px] bg-signal px-5 font-semibold text-ink disabled:cursor-default disabled:opacity-50"
          >
            {reading ? c.reading : c.submit}
          </button>
        </div>
        <p role="status" className="mt-3 min-h-6 text-[14px]">
          {error ? (
            <span id="try-error" className="text-amber">
              {c.errors[error]}
            </span>
          ) : (
            <span className="text-slate">{c.privacy}</span>
          )}
        </p>
      </form>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-7">
        <div className="flex h-[520px] flex-col overflow-hidden rounded-[16px] border border-line bg-graphite">
          <div className="border-b border-line px-5 py-3">
            <p className="text-[15px] font-semibold text-white">{site.ctx.name}</p>
            <p className="font-mono text-[12px] text-slate">{c.readyNote(site.ctx.host)}</p>
          </div>
          <div ref={scrollRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto bg-ink px-4 py-4" aria-live="polite">
            {bubbles.map((b) => (
              <Bubble key={b.id} role={b.role} text={b.text} />
            ))}
            {busy && <Typing />}
            {offline && <p className="text-[14px] text-amber">{c.offline}</p>}
          </div>
          {bubbles.length === 0 && !busy && (
            <div className="flex flex-wrap gap-2 bg-ink px-4 pb-3">
              {c.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => submit(undefined, s)}
                  className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-[13px] text-body hover:border-line-strong hover:text-white"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={submit} className="flex items-center gap-2 border-t border-line p-3">
            <label htmlFor="try-input" className="sr-only">
              {c.inputLabel}
            </label>
            <input
              id="try-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={400}
              placeholder={c.placeholder}
              disabled={offline || atLimit}
              className="min-h-11 flex-1 rounded-[10px] border border-line bg-ink px-4 text-[15px] text-white placeholder:text-slate focus:border-signal focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              aria-label="Send"
              disabled={!input.trim() || busy || offline || atLimit}
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-signal text-ink disabled:cursor-default disabled:opacity-40"
            >
              <ArrowUp size={18} strokeWidth={1.5} aria-hidden />
            </button>
          </form>
        </div>
        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-slate">{c.label}</p>
      </div>
      <div className="lg:col-span-5">
        <h3 className="text-h3 text-white">{c.afterTitle}</h3>
        <p className="mt-4 text-[16px] leading-relaxed text-body">{c.afterLead}</p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <AuditButton location="demo_site">{c.cta}</AuditButton>
          <button type="button" onClick={restart} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[15px] text-body hover:text-white">
            <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
            {c.restart}
          </button>
        </div>
      </div>
    </div>
  );
}
