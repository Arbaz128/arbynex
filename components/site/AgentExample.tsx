import type { AgentExample as Example } from "@/content/agents";
import { AgentLog } from "./AgentLog";
import { Chip } from "./ui";

/** Labelled example: chat transcript, run log or report preview. Never real client data. */
export function AgentExample({ example }: { example: Example }) {
  if (example.kind === "run") {
    return (
      <div className="max-w-[760px]">
        <AgentLog rows={example.log} mode="static" title="Agent log · example run" caption="Example run" maxRows={8} summary={example.log.map((r) => `${r.time} ${r.action}`).join(". ")} />
      </div>
    );
  }

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <figure className="rounded-[16px] border border-line bg-graphite lg:col-span-7">
        <figcaption className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <span className="font-mono text-[12px] uppercase tracking-[0.13em] text-slate">
            {example.kind === "chat" ? example.channel : "Weekly report · Monday 07:00"}
          </span>
          <Chip tone="neutral">Example</Chip>
        </figcaption>
        {example.kind === "chat" ? (
          <ol className="space-y-3 p-5">
            {example.messages.map((m, i) =>
              m.from === "system" ? (
                <li key={i} className="py-2 text-center font-mono text-[12px] uppercase tracking-[0.1em] text-slate">
                  {m.text}
                </li>
              ) : (
                <li key={i} className={m.from === "agent" ? "flex justify-end" : "flex justify-start"}>
                  <p
                    className={`max-w-[85%] rounded-[12px] px-4 py-3 text-[15px] leading-relaxed text-white ${
                      m.from === "agent" ? "border border-agent-border bg-agent-fill" : "border border-line bg-ink"
                    }`}
                  >
                    <span className="sr-only">{m.from === "agent" ? "Agent: " : "Customer: "}</span>
                    {m.text}
                  </p>
                </li>
              ),
            )}
          </ol>
        ) : (
          <dl className="grid gap-3 p-5 sm:grid-cols-3">
            {example.kpis.map((k) => (
              <div key={k.label} className={`rounded-[10px] border p-4 ${k.flagged ? "border-amber/50" : "border-line"} bg-ink`}>
                <dt className="font-mono text-[12px] uppercase tracking-[0.12em] text-slate">{k.label}</dt>
                <dd className="mt-2 text-[26px] font-semibold tracking-[-0.02em] text-white tabular">{k.value}</dd>
                <dd className={`mt-1 text-[13px] ${k.flagged ? "text-amber" : "text-body"}`}>{k.change}</dd>
              </div>
            ))}
          </dl>
        )}
      </figure>
      <div className="lg:col-span-5">
        <AgentLog rows={example.log} mode="static" title="Agent log" caption="Example run" maxRows={8} summary={example.log.map((r) => `${r.time} ${r.action}`).join(". ")} />
      </div>
    </div>
  );
}
