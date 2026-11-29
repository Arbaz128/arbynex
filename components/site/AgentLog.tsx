"use client";

import { useEffect, useRef, useState } from "react";
import type { LogRow, LogState } from "@/content/agent-log";

type Mode = "live" | "static" | "feed";

type Props = {
  /** live: the pool rows cycle through. static/feed: the rows to show. */
  rows: LogRow[];
  /** Rows rendered on the server and before the first tick (live mode). */
  initialRows?: LogRow[];
  mode?: Mode;
  title?: string;
  agentsLive?: number;
  caption?: string;
  /** Text summary for screen readers; the visual log is aria-hidden. */
  summary?: string;
  maxRows?: number;
  className?: string;
  compact?: boolean;
  /** Hide the LIVE badge (e.g. scripted demo mode). */
  showLive?: boolean;
};

type Keyed = LogRow & { key: number };

const DOT: Record<LogState, string> = {
  done: "bg-signal",
  waiting: "bg-amber",
  handoff: "bg-white",
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function AgentLog({
  rows,
  initialRows,
  mode = "static",
  title = "Agent log",
  agentsLive,
  caption = "Illustrative activity",
  summary,
  maxRows = 6,
  className = "",
  compact = false,
  showLive = true,
}: Props) {
  const seed = (initialRows ?? rows).slice(0, maxRows);
  const [visible, setVisible] = useState<Keyed[]>(() => seed.map((r, i) => ({ ...r, key: i })));
  const nextKey = useRef(seed.length);
  const cursor = useRef(0);
  const [animated, setAnimated] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Live mode: append a new row every 2.2–3.4 s while on screen and tab visible.
  useEffect(() => {
    if (mode !== "live" || reduced || rows.length === 0) return;
    const el = rootRef.current;
    if (!el) return;
    let onScreen = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // Start the cursor after the last seeded row when it's in the pool.
    const last = seed[seed.length - 1];
    const idx = last ? rows.findIndex((r) => r.time === last.time && r.action === last.action) : -1;
    cursor.current = idx >= 0 ? idx + 1 : 0;

    const schedule = () => {
      clearTimeout(timer);
      if (!onScreen || document.hidden) return;
      timer = setTimeout(() => {
        const row = rows[cursor.current % rows.length];
        cursor.current += 1;
        setAnimated(true);
        setVisible((v) => [...v, { ...row, key: nextKey.current++ }].slice(-maxRows));
        schedule();
      }, 2200 + Math.random() * 1200);
    };

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      schedule();
    });
    io.observe(el);
    const onVis = () => schedule();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearTimeout(timer);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
    // seed is derived from props; re-running on its identity would reset the log.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, reduced, rows, maxRows]);

  // Feed mode: show the latest rows passed in by the parent.
  const shown: Keyed[] =
    mode === "feed" ? rows.slice(-maxRows).map((r, i, arr) => ({ ...r, key: rows.length - arr.length + i })) : visible;

  const live = showLive && (mode === "live" || mode === "feed");
  const header = agentsLive ? `${title} · ${agentsLive} ${agentsLive === 1 ? "agent" : "agents"} live` : title;

  return (
    <div ref={rootRef} className={`rounded-[16px] border border-line bg-graphite ${className}`}>
      {summary && <p className="sr-only">{summary}</p>}
      <div aria-hidden={summary ? true : undefined}>
        <div className={`flex items-center justify-between gap-3 border-b border-line ${compact ? "px-4 py-3" : "px-5 py-4 md:px-6"}`}>
          <span className="font-mono text-[12px] font-medium uppercase tracking-[0.13em] text-slate">{header}</span>
          {live && (
            <span className="flex items-center gap-2 font-mono text-[12px] font-medium uppercase tracking-[0.13em] text-signal">
              <span className={`inline-block size-2 rounded-full bg-signal ${reduced ? "" : "live-pulse"}`} />
              Live
            </span>
          )}
        </div>
        <ol
          className={compact ? "px-4" : "px-5 md:px-6"}
          style={mode === "live" ? { minHeight: `${maxRows * (compact ? 2.75 : 3.25)}rem` } : undefined}
        >
          {shown.map((r) => (
            <li
              key={r.key}
              className={`flex items-baseline gap-3 border-b border-line last:border-b-0 ${compact ? "py-2.5 text-[14px]" : "py-3 text-[14px] md:text-[15px]"} ${
                animated || mode === "feed" ? "row-in" : ""
              }`}
            >
              <span className="min-w-[3.25rem] shrink-0 font-mono text-[13px] text-slate tabular">{r.time}</span>
              <span className={`relative top-[-1px] inline-block size-2 shrink-0 rounded-full ${DOT[r.state]}`} />
              <span className="min-w-0 flex-1 leading-snug">
                <span className="font-medium text-white">{r.agent}</span>
                <span className="text-slate"> · </span>
                <span className={r.state === "waiting" ? "text-amber" : "text-body"}>{r.action}</span>
              </span>
              {r.chip && !compact && (
                <span className="hidden shrink-0 rounded-full border border-agent-border bg-agent-fill px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-signal tabular sm:inline">
                  {r.chip}
                </span>
              )}
            </li>
          ))}
        </ol>
        {caption && (
          <p className={`border-t border-line font-mono text-[11px] uppercase tracking-[0.12em] text-slate ${compact ? "px-4 py-2.5" : "px-5 py-3 md:px-6"}`}>
            {caption}
          </p>
        )}
      </div>
    </div>
  );
}
