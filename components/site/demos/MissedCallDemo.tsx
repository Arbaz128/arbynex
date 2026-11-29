"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUp, CalendarCheck, Phone, PhoneMissed, RotateCcw } from "lucide-react";
import { exampleBusiness, missedCall as c } from "@/content/demos";
import type { LogRow } from "@/content/agent-log";
import { track } from "@/lib/analytics";
import { AgentLog } from "../AgentLog";
import { AuditButton } from "../AuditButton";
import { useDemoChat } from "./useDemoChat";

type Stage = "idle" | "ringing" | "missed" | "chat";

const clock = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export function MissedCallDemo() {
  const [stage, setStage] = useState<Stage>("idle");
  const [input, setInput] = useState("");
  const [log, setLog] = useState<LogRow[]>([]);
  const [textDelay, setTextDelay] = useState(0);
  const missedAt = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { bubbles, tools, busy, turns, offline, send, reset } = useDemoChat("missed-call");

  const booking = tools.find((t) => t.name === "book_visit" && t.done)?.output as { slot?: string; problem?: string } | undefined;
  const atLimit = turns >= 10;

  // Call → rings → missed → the agent texts back.
  useEffect(() => {
    if (stage === "ringing") {
      const t = setTimeout(() => {
        missedAt.current = Date.now();
        setStage("missed");
        setLog([{ time: clock(), state: "waiting", agent: "Sales", action: "Missed call · no one free to answer" }]);
      }, 2600);
      return () => clearTimeout(t);
    }
    if (stage === "missed") {
      const t = setTimeout(() => {
        const secs = Math.max(1, Math.round((Date.now() - missedAt.current) / 1000));
        setTextDelay(secs);
        setStage("chat");
        setLog((l) => [...l, { time: clock(), state: "done", agent: "Sales", action: `Text sent to caller in ${secs}s` }]);
      }, 2400);
      return () => clearTimeout(t);
    }
  }, [stage]);

  // Log each customer reply and the booking.
  const loggedTurns = useRef(0);
  const loggedBooking = useRef(false);
  useEffect(() => {
    const userCount = bubbles.filter((b) => b.role === "user").length;
    if (userCount > loggedTurns.current) {
      loggedTurns.current = userCount;
      // Mirrors the chat into the visible log as it happens.
      setLog((l) => [...l, { time: clock(), state: "done", agent: "Sales", action: "Reply received · agent answering" }]);
    }
    if (booking && !loggedBooking.current) {
      loggedBooking.current = true;
      setLog((l) => [...l, { time: clock(), state: "done", agent: "Sales", action: `Visit booked · ${booking.slot ?? ""}`, chip: "booked" }]);
      track("demo_booked", { demo: "missed-call" });
    }
  }, [bubbles, booking]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [bubbles.length, busy, booking, stage]);

  const start = () => {
    track("demo_start", { demo: "missed-call" });
    setStage("ringing");
  };

  const restart = () => {
    reset();
    setLog([]);
    setInput("");
    loggedTurns.current = 0;
    loggedBooking.current = false;
    setStage("idle");
  };

  const submit = (e?: FormEvent, preset?: string) => {
    e?.preventDefault();
    const text = (preset ?? input).trim();
    if (!text || busy || atLimit) return;
    setInput("");
    send(text);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-6">
        {/* Phone */}
        <div className="mx-auto w-full max-w-[380px] rounded-[36px] border border-line-strong bg-graphite p-3">
          <div className="flex h-[560px] flex-col overflow-hidden rounded-[28px] border border-line bg-ink">
            <div className="border-b border-line px-5 py-3 text-center">
              <span className="text-[14px] font-semibold text-white">{exampleBusiness.short}</span>
            </div>

            {stage === "idle" && (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
                <p className="text-[16px] leading-relaxed text-body">{c.scenario}</p>
                <button
                  type="button"
                  onClick={start}
                  className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-signal px-6 font-semibold text-ink transition-transform duration-150 hover:scale-[1.02]"
                >
                  <Phone size={18} strokeWidth={1.5} aria-hidden />
                  {c.callButton}
                </button>
              </div>
            )}

            {(stage === "ringing" || stage === "missed") && (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center" role="status">
                <span
                  className={`flex size-16 items-center justify-center rounded-full border ${
                    stage === "ringing" ? "live-pulse border-agent-border bg-agent-fill text-signal" : "border-amber/40 text-amber"
                  }`}
                >
                  {stage === "ringing" ? <Phone size={24} strokeWidth={1.5} aria-hidden /> : <PhoneMissed size={24} strokeWidth={1.5} aria-hidden />}
                </span>
                <p className="text-[18px] font-semibold text-white">{stage === "ringing" ? c.ringing : c.missed}</p>
                {stage === "missed" && <p className="text-[15px] text-body">{c.missedNote}</p>}
              </div>
            )}

            {stage === "chat" && (
              <>
                <div ref={scrollRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
                  <p className="text-center font-mono text-[11px] uppercase tracking-[0.1em] text-amber">
                    {c.missed} · text sent in {textDelay}s
                  </p>
                  <Bubble role="agent" text={c.opening} />
                  {bubbles.map((b) => (
                    <Bubble key={b.id} role={b.role} text={b.text} />
                  ))}
                  {busy && <Typing />}
                  {booking && (
                    <div className="rounded-[14px] border border-agent-border bg-agent-fill p-4">
                      <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.1em] text-signal">
                        <CalendarCheck size={16} strokeWidth={1.5} aria-hidden />
                        {c.booked}
                      </p>
                      <p className="mt-2 text-[15px] font-semibold text-white">{booking.slot}</p>
                      {booking.problem && <p className="mt-1 text-[14px] text-body">{booking.problem}</p>}
                    </div>
                  )}
                  {offline && <p className="text-[14px] text-amber">{c.offline}</p>}
                </div>
                {bubbles.length === 0 && !busy && (
                  <div className="flex flex-wrap gap-2 px-4 pb-3">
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
                  <label htmlFor="mc-input" className="sr-only">
                    {c.inputLabel}
                  </label>
                  <input
                    id="mc-input"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={300}
                    placeholder={c.placeholder}
                    disabled={offline || atLimit || Boolean(booking)}
                    className="min-h-11 flex-1 rounded-full border border-line bg-graphite px-4 text-[15px] text-white placeholder:text-slate focus:border-signal focus:outline-none disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    aria-label="Send"
                    disabled={!input.trim() || busy || offline || atLimit || Boolean(booking)}
                    className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-signal text-ink disabled:cursor-default disabled:opacity-40"
                  >
                    <ArrowUp size={18} strokeWidth={1.5} aria-hidden />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
        <p className="mx-auto mt-4 max-w-[380px] text-center text-[13px] leading-relaxed text-slate">{c.privacy}</p>
      </div>

      <div className="flex flex-col gap-6 lg:col-span-6">
        <AgentLog
          rows={log.length ? log : [{ time: "--:--", state: "waiting", agent: "Sales", action: "Waiting for a call" }]}
          mode="feed"
          showLive={false}
          title="Agent log · this call"
          caption={c.label}
          maxRows={8}
          summary="Log of this demo call: missed call, text sent, replies and booking."
        />
        {(booking || offline || atLimit) && (
          <div className="flex flex-wrap items-center gap-4">
            <AuditButton location="demo_missed_call">{c.cta}</AuditButton>
            <button type="button" onClick={restart} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-[15px] text-body hover:text-white">
              <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
              {c.restart}
            </button>
          </div>
        )}
        {stage === "chat" && !booking && !offline && !atLimit && (
          <button type="button" onClick={restart} className="inline-flex min-h-11 w-fit cursor-pointer items-center gap-2 text-[15px] text-body hover:text-white">
            <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
            {c.restart}
          </button>
        )}
      </div>
    </div>
  );
}

function Bubble({ role, text }: { role: "user" | "agent"; text: string }) {
  return (
    <div className={`flex ${role === "user" ? "justify-end" : "justify-start"}`}>
      <p
        className={`max-w-[85%] whitespace-pre-line rounded-[18px] px-4 py-2.5 text-[15px] leading-snug ${
          role === "user" ? "rounded-br-[6px] bg-signal text-ink" : "rounded-bl-[6px] border border-line bg-graphite text-white"
        }`}
      >
        {text}
      </p>
    </div>
  );
}

export function Typing() {
  return (
    <div className="flex justify-start" aria-label="Typing">
      <span className="flex gap-1 rounded-[18px] rounded-bl-[6px] border border-line bg-graphite px-4 py-3.5">
        {[0, 1, 2].map((i) => (
          <span key={i} className="typing-dot inline-block size-1.5 rounded-full bg-slate" style={{ animationDelay: `${i * 150}ms` }} />
        ))}
      </span>
    </div>
  );
}

export { Bubble };
