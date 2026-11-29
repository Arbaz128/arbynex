import type { CaseNode } from "@/content/cases";

/** Small system diagram in brand styles: nodes joined by arrows, vertical on mobile. */
export function FlowDiagram({ nodes, label }: { nodes: CaseNode[]; label: string }) {
  return (
    <figure aria-label={label} className="rounded-[16px] border border-line bg-graphite p-5 md:p-8">
      <ol className="flex flex-col items-stretch gap-0 md:flex-row md:items-center">
        {nodes.map((n, i) => (
          <li key={n.label} className="flex flex-col items-center md:flex-1 md:flex-row">
            <div
              className={`w-full rounded-[12px] border px-4 py-3 text-center ${
                i === nodes.length - 1 ? "border-agent-border bg-agent-fill" : "border-line bg-canvas"
              }`}
            >
              <span className="block text-[15px] font-medium text-fg">{n.label}</span>
              {n.sub && <span className="mt-0.5 block font-mono text-[11px] uppercase tracking-[0.1em] text-slate">{n.sub}</span>}
            </div>
            {i < nodes.length - 1 && (
              <svg aria-hidden viewBox="0 0 24 24" className="my-1 size-6 shrink-0 rotate-90 text-accent md:mx-1 md:my-0 md:rotate-0">
                <path d="M4 12h14m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="mt-5 font-mono text-[11px] uppercase tracking-[0.12em] text-slate">How it works · simplified</figcaption>
    </figure>
  );
}
