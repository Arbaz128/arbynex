import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Surface = "ink" | "graphite" | "paper";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

const base =
  "inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold text-[15px] leading-none whitespace-nowrap min-h-11 md:min-h-12 px-5 transition-[transform,background-color,border-color,color] duration-150 ease-[var(--ease-brand)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2";

export function buttonClass(variant: "primary" | "secondary" = "primary", surface: Surface = "ink") {
  if (variant === "primary") {
    return surface === "paper"
      ? cx(base, "bg-ink text-white hover:-translate-y-px hover:bg-graphite focus-visible:outline-signal-deep")
      : cx(base, "bg-signal text-ink hover:-translate-y-px hover:bg-signal-hover focus-visible:outline-signal");
  }
  return surface === "paper"
    ? cx(base, "border border-slate-deep/40 text-ink hover:border-ink")
    : cx(base, "border border-line text-white hover:border-line-strong");
}

export function ButtonLink({
  variant = "primary",
  surface = "ink",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: "primary" | "secondary"; surface?: Surface }) {
  return <Link {...props} className={cx(buttonClass(variant, surface), className)} />;
}

export function TextLink({
  surface = "ink",
  className,
  ...props
}: ComponentProps<typeof Link> & { surface?: Surface }) {
  return (
    <Link
      {...props}
      className={cx(
        "underline underline-offset-[3px] decoration-1 hover:decoration-2",
        surface === "paper" ? "text-signal-deep" : "text-signal",
        className,
      )}
    />
  );
}

export function Eyebrow({
  children,
  surface = "ink",
  dot,
  as: Tag = "p",
  className,
}: {
  children: ReactNode;
  surface?: Surface;
  dot?: "signal" | "amber";
  as?: "p" | "span" | "div";
  className?: string;
}) {
  return (
    <Tag
      className={cx(
        "text-label flex items-center gap-2",
        surface === "paper" ? "text-slate-deep" : "text-slate",
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden
          className={cx("inline-block size-2 rounded-full", dot === "signal" ? "bg-signal" : "bg-amber")}
        />
      )}
      {children}
    </Tag>
  );
}

export function Chip({ children, tone = "agent", className }: { children: ReactNode; tone?: "agent" | "neutral" | "paper"; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-[0.1em] leading-none",
        tone === "agent" && "bg-agent-fill border border-agent-border text-signal",
        tone === "neutral" && "border border-line text-body",
        tone === "paper" && "border border-slate-deep/30 text-slate-deep bg-white",
        className,
      )}
    >
      {children}
    </span>
  );
}

const surfaceClass: Record<Surface, string> = {
  ink: "bg-ink",
  graphite: "bg-graphite border-y border-line",
  paper: "bg-paper text-slate-deep on-paper",
};

export function Section({
  id,
  surface = "ink",
  labelledBy,
  className,
  children,
  aliases,
}: {
  id?: string;
  surface?: Surface;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
  /** Old anchor IDs kept so links from the previous site still land here. */
  aliases?: string[];
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cx("section-pad relative scroll-mt-20", surfaceClass[surface], className)}>
      {aliases?.map((a) => <span key={a} id={a} className="absolute -top-20" aria-hidden />)}
      <div className="container-site">{children}</div>
    </section>
  );
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  lead,
  surface = "ink",
  className,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  lead?: string;
  surface?: Surface;
  className?: string;
}) {
  const onPaper = surface === "paper";
  return (
    <div className={cx("max-w-[680px]", className)}>
      {eyebrow && <Eyebrow surface={surface}>{eyebrow}</Eyebrow>}
      <h2 id={id} className={cx("text-h2 mt-4", onPaper ? "text-ink" : "text-white")}>
        {title}
      </h2>
      {lead && <p className={cx("text-lead mt-5", onPaper ? "text-slate-deep" : "text-body")}>{lead}</p>}
    </div>
  );
}

export function Card({ className, children, surface = "ink" }: { className?: string; children: ReactNode; surface?: Surface }) {
  return (
    <div
      className={cx(
        "rounded-[16px]",
        surface === "paper"
          ? "bg-white border border-[#E3E7EC] shadow-[0_1px_2px_rgb(11_15_25/0.06)]"
          : "bg-graphite border border-line",
        className,
      )}
    >
      {children}
    </div>
  );
}

export { cx };
