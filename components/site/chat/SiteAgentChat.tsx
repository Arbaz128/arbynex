"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowRight, ArrowUp, CalendarCheck, ScrollText, X } from "lucide-react";
import { LogoMark } from "../Logo";
import { ChatText } from "./ChatText";
import type { LogRow } from "@/content/agent-log";
import { calLink, calUrl } from "@/content/site";

const bookingHref = () => (calLink() ? calUrl() : "/audit");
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

export function SiteAgentChat({
  layout = "panel",
  source,
  onClose,
}: {
  layout?: "panel" | "sheet";
  source: string;
  /** Sheet only: renders a close button in the chat header. */
  onClose?: () => void;
}) {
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
  const logPanel = (
    <AgentLog
      rows={logRows.length ? logRows : [{ time: "--:--", state: "done", agent: "Site agent", action: "Waiting for your first message" }]}
      mode="feed"
      title="Agent log · this conversation"
      caption={demoMode ? "Demo mode: scripted example" : "Live: every step this agent takes"}
      maxRows={sheet ? 4 : 8}
      compact={sheet}
      showLive={!demoMode}
    />
  );

  return (
    <div className={sheet ? "flex h-full min-h-0 flex-col" : "grid gap-4 lg:grid-cols-12"}>
      <div
        className={`flex min-h-0 flex-col overflow-hidden ${
          sheet ? "flex-1 bg-ink" : "h-[580px] rounded-[16px] border border-line bg-graphite lg:col-span-7"
        }`}
      >
        {/* Header: identity, status, actions */}
        <div className={`flex items-center gap-3 border-b border-line ${sheet ? "px-4 py-3" : "px-5 py-3.5"}`}>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-agent-border bg-agent-fill">
            <LogoMark size={22} title={null} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] font-semibold text-white">ARBYNEX agent</p>
            {demoMode ? (
              <p className="flex items-center gap-1.5 truncate text-[12px] text-amber">
                <span className="inline-block size-1.5 shrink-0 rounded-full bg-amber" aria-hidden />
                Demo mode: scripted example
              </p>
            ) : (
              <p className="flex items-center gap-1.5 truncate text-[12px] text-slate">
                <span className="inline-block size-1.5 shrink-0 rounded-full bg-signal" aria-hidden />
                Online · replies in seconds
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowLog((v) => !v)}
            aria-expanded={showLog}
            aria-label={showLog ? "Hide agent log" : "Show agent log"}
            title={showLog ? "Hide agent log" : "Show agent log"}
            className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] border transition-colors ${
              showLog ? "border-agent-border bg-agent-fill text-signal" : "border-line text-slate hover:border-line-strong hover:text-white"
            } ${sheet ? "" : "lg:hidden"}`}
          >
            <ScrollText size={18} strokeWidth={1.5} aria-hidden />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close agent"
              className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-line text-white transition-colors hover:border-line-strong"
            >
              <X size={18} strokeWidth={1.5} aria-hidden />
            </button>
          )}
        </div>

        {/* Collapsible log: sheet, and the panel below lg */}
        {showLog && <div className={`border-b border-line p-3 ${sheet ? "" : "lg:hidden"}`}>{logPanel}</div>}

        {/* Messages */}
        <div ref={scrollRef} className={`scroll-thin min-h-0 flex-1 overflow-y-auto py-5 ${sheet ? "px-4" : "px-5"}`}>
          <ol className="flex flex-col gap-4">
            {bubbles.length === 0 && (
              <li className="flex items-end gap-2.5">
                <AgentAvatar />
                <div className="max-w-[85%] rounded-[14px] rounded-bl-[4px] border border-agent-border bg-agent-fill px-4 py-3 text-[15px] leading-relaxed text-white">
                  Hi. I can explain what an agent could do for your business, estimate savings, or book your free audit. What does your team spend the most time on?
                </div>
              </li>
            )}
            {bubbles.map((b) =>
              b.role === "user" ? (
                <li key={b.id} className="flex flex-col items-end">
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-[14px] rounded-br-[4px] border border-line px-4 py-3 text-[15px] leading-relaxed text-white ${
                      sheet ? "bg-graphite" : "bg-ink"
                    }`}
                  >
                    {b.text}
                  </div>
                  <span className="mt-1.5 font-mono text-[11px] text-slate tabular">You · {b.time}</span>
                </li>
              ) : (
                <li key={b.id} className="flex flex-col items-start">
                  <div className="flex w-full items-end gap-2.5">
                    <AgentAvatar />
                    <div className="max-w-[85%] rounded-[14px] rounded-bl-[4px] border border-agent-border bg-agent-fill px-4 py-3 text-[15px] leading-relaxed text-white">
                      <ChatText text={b.text} />
                      {b.booking && (
                        <a
                          href={bookingHref()}
                          target={bookingHref().startsWith("http") ? "_blank" : undefined}
                          rel="noopener"
                          className="mt-3 flex min-h-11 w-fit items-center gap-2 rounded-[10px] bg-signal px-4 font-semibold text-ink transition-colors hover:bg-signal-hover"
                        >
                          <CalendarCheck size={16} strokeWidth={2} aria-hidden />
                          Pick a time
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="ms-[42px] mt-1.5 font-mono text-[11px] text-slate tabular">Agent · {b.time}</span>
                </li>
              ),
            )}
            {busy && status === "submitted" && (
              <li className="flex items-end gap-2.5">
                <AgentAvatar />
                <span role="status" aria-label="Agent is typing" className="flex gap-1 rounded-[14px] rounded-bl-[4px] border border-agent-border bg-agent-fill px-4 py-3.5">
                  <span className="typing-dot inline-block size-1.5 rounded-full bg-signal" />
                  <span className="typing-dot inline-block size-1.5 rounded-full bg-signal [animation-delay:150ms]" />
                  <span className="typing-dot inline-block size-1.5 rounded-full bg-signal [animation-delay:300ms]" />
                </span>
              </li>
            )}
          </ol>

          {bubbles.length === 0 && (
            <div className="mt-6 ps-[42px]">
              <p className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-slate">Try asking</p>
              <ul className={sheet ? "grid gap-2" : "flex flex-wrap gap-2"}>
                {suggestedPrompts.map((p) => (
                  <li key={p}>
                    <button
                      type="button"
                      onClick={() => send(p)}
                      className={`group flex min-h-11 items-center gap-2 border border-line text-left text-[14px] text-body transition-colors hover:border-agent-border hover:bg-agent-fill hover:text-white ${
                        sheet ? "w-full justify-between rounded-[10px] px-3.5 py-2.5" : "rounded-full px-3.5"
                      }`}
                    >
                      {p}
                      {sheet && <ArrowRight size={16} strokeWidth={1.5} aria-hidden className="shrink-0 text-slate group-hover:text-signal" />}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Composer */}
        <form onSubmit={onSubmit} className="border-t border-line p-3">
          <div className="flex items-center gap-2 rounded-[12px] border border-line bg-ink p-1.5 ps-3.5 transition-colors focus-within:border-signal">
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
              placeholder={atLimit ? "Chat limit reached. Book your audit." : "Ask about pricing, agents or your audit"}
              className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-white placeholder:text-slate focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !input.trim() || atLimit}
              aria-label="Send"
              className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-signal text-ink transition-colors hover:bg-signal-hover disabled:bg-line disabled:text-slate"
            >
              <ArrowUp size={18} strokeWidth={2} aria-hidden />
            </button>
          </div>
          {sheet && (
            <p className="mt-2.5 px-1 text-[12px] leading-relaxed text-slate">
              Live AI agent. It only knows what&apos;s on this site. Don&apos;t share sensitive information.
            </p>
          )}
        </form>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>

      {!sheet && <div className="hidden lg:col-span-5 lg:block">{logPanel}</div>}
    </div>
  );
}

function AgentAvatar() {
  return (
    <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full border border-agent-border bg-agent-fill">
      <LogoMark size={16} title={null} />
    </span>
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
