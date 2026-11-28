"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUp } from "lucide-react";
import type { LogRow } from "@/content/agent-log";
import { calUrl } from "@/content/site";
import { track } from "@/lib/analytics";
import { AgentLog } from "../AgentLog";
import { scriptedReply, suggestedPrompts } from "./demo-script";

type Bubble = { id: string; role: "user" | "agent"; text: string; time: string; booking?: boolean };

const TOOL_LABEL: Record<string, string> = {
  get_pricing: "Reading pricing",
  get_agent_info: "Reading agent details",
  estimate_savings: "Estimating savings",
  book_audit: "Booking link sent",
  create_lead: "Lead sent to the team",
};

const clock = (withSeconds = true) =>
  new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", ...(withSeconds ? { second: "2-digit" } : {}) });

const MAX_TURNS = 12;

export function SiteAgentChat({ layout = "panel", source }: { layout?: "panel" | "sheet"; source: string }) {
  const [demoMode, setDemoMode] = useState(false);
  const [demoBubbles, setDemoBubbles] = useState<Bubble[]>([]);
  const [demoLog, setDemoLog] = useState<LogRow[]>([]);
  const [input, setInput] = useState("");
  const [showLog, setShowLog] = useState(false);
  const [announce, setAnnounce] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [times, setTimes] = useState<Record<string, string>>({});
  const demoId = useRef(0);
  const lastUserText = useRef("");
  const opened = useRef(false);

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/agent" }), []);
  const { messages, sendMessage, status } = useChat({
    transport,
    onError: () => {
      // Missing key, rate limit or provider error: switch to the labelled demo mode.
      setDemoMode(true);
      if (lastUserText.current) runDemo(lastUserText.current);
    },
    onFinish: ({ message }) => {
      setAnnounce(textOf(message));
    },
  });

  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    track("live_agent_open", { source });
  }, [source]);

  // Focus the input when the hero's "Talk to our agent" button asks for it.
  useEffect(() => {
    const focus = () => setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 350);
    window.addEventListener("arbynex:focus-live-agent", focus);
    return () => window.removeEventListener("arbynex:focus-live-agent", focus);
  }, []);

  // Timestamps are recorded once, when a message or tool step first appears.
  useEffect(() => {
    const keys = timeKeys(messages);
    // Syncing from the external message stream: record each step's time once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTimes((prev) => {
      const missing = keys.filter((k) => !(k in prev));
      if (missing.length === 0) return prev;
      const next = { ...prev };
      for (const k of missing) next[k] = clock(!k.endsWith(":msg"));
      return next;
    });
  }, [messages]);
  const stamp = (key: string) => times[key] ?? "";

  const liveBubbles: Bubble[] = messages
    .map((m) => {
      const text = textOf(m);
      const booking = m.parts.some((p) => p.type === "tool-book_audit");
      return { id: m.id, role: m.role === "user" ? "user" : "agent", text, time: stamp(`${m.id}:msg`), booking } as Bubble;
    })
    .filter((b) => b.text || b.booking);

  const liveLog: LogRow[] = [];
  for (const m of messages) {
    if (m.role === "user") liveLog.push({ time: stamp(`${m.id}:log`), state: "done", agent: "Site agent", action: "Message received" });
    for (const t of toolParts(m)) {
      const name = t.name;
      const done = t.state === "output-available";
      const failed = t.state === "output-error";
      liveLog.push({
        time: stamp(`${t.id}:${t.state}`),
        state: failed ? "waiting" : done ? "done" : "waiting",
        agent: "Site agent",
        action: `${TOOL_LABEL[name] ?? name}${done ? " ✓" : failed ? " · failed" : "…"}`,
        chip: name,
      });
    }
  }

  const bubbles = demoMode ? demoBubbles : liveBubbles;
  const logRows = demoMode ? demoLog : liveLog;
  const userTurns = bubbles.filter((b) => b.role === "user").length;
  const busy = !demoMode && (status === "submitted" || status === "streaming");
  const atLimit = userTurns >= MAX_TURNS;

  // Track tool use once per tool call.
  const trackedTools = useRef(new Set<string>());
  useEffect(() => {
    for (const m of messages)
      for (const t of toolParts(m)) {
        if (t.state !== "output-available" || trackedTools.current.has(t.id)) continue;
        trackedTools.current.add(t.id);
        track("live_agent_tool", { tool: t.name });
        if (t.name === "create_lead") track("live_agent_lead_created");
      }
  }, [messages]);

  const lastText = bubbles[bubbles.length - 1]?.text;
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [bubbles.length, lastText]);

  function runDemo(text: string) {
    const s = scriptedReply(text);
    const t = clock(false);
    const n = ++demoId.current;
    setDemoBubbles((b) => [
      ...b,
      { id: `u-${n}`, role: "user", text, time: t },
      { id: `a-${n}`, role: "agent", text: s.reply, time: t, booking: s.log.some((l) => l.chip === "book_audit") },
    ]);
    setDemoLog((l) => [
      ...l,
      { time: clock(), state: "done", agent: "Site agent", action: "Message received" },
      ...s.log.map((r) => ({ ...r, time: clock() })),
    ]);
    setAnnounce(s.reply);
  }

  function send(text: string) {
    const t = text.trim().slice(0, 1200);
    if (!t || busy || atLimit) return;
    lastUserText.current = t;
    setInput("");
    track("live_agent_message");
    if (demoMode) runDemo(t);
    else sendMessage({ text: t });
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const sheet = layout === "sheet";

  return (
    <div className={sheet ? "flex h-full flex-col" : "grid gap-4 lg:grid-cols-12"}>
      <div className={`flex flex-col rounded-[16px] border border-line bg-graphite ${sheet ? "min-h-0 flex-1" : "h-[560px] lg:col-span-7"}`}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <span className="font-mono text-[12px] font-medium uppercase tracking-[0.13em] text-slate">ARBYNEX site agent</span>
          {demoMode ? (
            <span className="rounded-full border border-amber/50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.1em] text-amber">Demo mode: scripted example</span>
          ) : (
            <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-signal">
              <span className="inline-block size-2 rounded-full bg-signal" aria-hidden />
              Online
            </span>
          )}
        </div>

        <div ref={scrollRef} className="scroll-thin min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {bubbles.length === 0 && (
            <div className="rounded-[12px] border border-agent-border bg-agent-fill px-4 py-3 text-[15px] leading-relaxed text-white">
              Hi. I can explain what an agent could do for your business, estimate savings, or book your free audit. What does your team spend the most time on?
            </div>
          )}
          {bubbles.map((b) => (
            <div key={b.id} className={b.role === "user" ? "flex flex-col items-end" : "flex flex-col items-start"}>
              <div
                className={`max-w-[88%] whitespace-pre-wrap rounded-[12px] px-4 py-3 text-[15px] leading-relaxed ${
                  b.role === "user" ? "border border-line bg-ink text-white" : "border border-agent-border bg-agent-fill text-white"
                }`}
              >
                {b.text}
                {b.booking && (
                  <a href={calUrl()} target={calUrl().startsWith("http") ? "_blank" : undefined} rel="noopener" className="mt-3 flex min-h-11 w-fit items-center rounded-[10px] bg-signal px-4 font-semibold text-ink">
                    Pick a time
                  </a>
                )}
              </div>
              <span className="mt-1 font-mono text-[11px] text-slate tabular">
                {b.role === "user" ? "You" : "Agent"} · {b.time}
              </span>
            </div>
          ))}
          {busy && status === "submitted" && <p className="font-mono text-[12px] text-slate">Agent is thinking…</p>}
        </div>

        {bubbles.length === 0 && (
          <div className="flex flex-wrap gap-2 px-5 pb-3">
            {suggestedPrompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => send(p)}
                className="min-h-11 rounded-full border border-line px-3.5 text-left text-[14px] text-body hover:border-line-strong hover:text-white"
              >
                {p}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line p-3">
          <label htmlFor={`agent-input-${layout}`} className="sr-only">
            Message the ARBYNEX site agent
          </label>
          <input
            ref={inputRef}
            id={`agent-input-${layout}`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1200}
            autoComplete="off"
            disabled={atLimit}
            placeholder={atLimit ? "Chat limit reached. Book your audit below." : "Ask about pricing, agents or your audit"}
            className="h-11 min-w-0 flex-1 rounded-[10px] border border-line bg-ink px-3.5 text-[15px] text-white placeholder:text-slate focus:border-signal focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !input.trim() || atLimit}
            aria-label="Send"
            className="flex size-11 shrink-0 items-center justify-center rounded-[10px] bg-signal text-ink disabled:opacity-40"
          >
            <ArrowUp size={18} strokeWidth={2} aria-hidden />
          </button>
        </form>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>

      <div className={sheet ? "mt-3" : "lg:col-span-5"}>
        <button
          type="button"
          onClick={() => setShowLog((s) => !s)}
          aria-expanded={showLog}
          className={`mb-3 min-h-11 rounded-[10px] border border-line px-4 font-mono text-[12px] uppercase tracking-[0.12em] text-slate ${sheet ? "" : "lg:hidden"}`}
        >
          {showLog ? "Hide agent log" : "Show agent log"}
        </button>
        <div className={showLog ? "block" : sheet ? "hidden" : "hidden lg:block"}>
          <AgentLog
            rows={logRows.length ? logRows : [{ time: clock(false), state: "done", agent: "Site agent", action: "Waiting for your first message" }]}
            mode="feed"
            title="Agent log · this conversation"
            caption={demoMode ? "Demo mode: scripted example" : "Live: every step this agent takes"}
            maxRows={sheet ? 4 : 8}
            compact={sheet}
          />
        </div>
      </div>
    </div>
  );
}

function timeKeys(messages: UIMessage[]): string[] {
  const keys: string[] = [];
  for (const m of messages) {
    keys.push(`${m.id}:msg`);
    if (m.role === "user") keys.push(`${m.id}:log`);
    for (const t of toolParts(m)) keys.push(`${t.id}:${t.state}`);
  }
  return keys;
}

type ToolPartInfo = { name: string; id: string; state: string };

/** Tool parts are typed per tool; read them through one loose shape. */
function toolParts(m: UIMessage): ToolPartInfo[] {
  const out: ToolPartInfo[] = [];
  m.parts.forEach((part, i) => {
    const p = part as { type: string; state?: string; toolCallId?: string };
    if (!p.type.startsWith("tool-") || !p.state) return;
    out.push({ name: p.type.slice(5), id: p.toolCallId ?? `${m.id}-${i}`, state: p.state });
  });
  return out;
}

function textOf(m: UIMessage): string {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join("").trim();
}
