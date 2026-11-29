import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { caseDescription, cases, getCase } from "@/content/cases";
import { pageMeta } from "@/lib/seo";
import { FlowDiagram } from "@/components/site/FlowDiagram";
import { CtaBand } from "@/components/site/PageHero";
import { Eyebrow, Section } from "@/components/site/ui";
import { JsonLd } from "@/components/site/JsonLd";
import { breadcrumbSchema, caseStudySchema, graph } from "@/lib/schema";

export const dynamicParams = false;

export function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) return {};
  return pageMeta({ title: `${c.name} case study`, description: caseDescription(c), path: `/work/${c.slug}` });
}

export default async function CasePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const c = getCase(slug);
  if (!c) notFound();
  const others = cases.filter((x) => x.slug !== c.slug);

  return (
    <>
      <JsonLd
        data={graph(
          caseStudySchema(c),
          breadcrumbSchema([
            { name: "Work", path: "/work" },
            { name: c.name, path: `/work/${c.slug}` },
          ]),
        )}
      />
      <section data-hero aria-labelledby="page-title" className="relative overflow-hidden pb-14 pt-10 md:pt-16">
        <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
        <div className="container-site relative max-w-[900px]">
          <nav aria-label="Breadcrumb" className="font-mono text-[12px] uppercase tracking-[0.12em] text-slate">
            <Link href="/work" className="hover:text-fg">Work</Link> <span aria-hidden>/</span> {c.name}
          </nav>
          <h1 id="page-title" className="text-page mt-5 text-fg">{c.name}</h1>
          <p className="text-lead mt-6 max-w-[680px] text-body">{c.summary}</p>
          <ul className="mt-8 flex flex-wrap gap-2">
            {c.stack.map((s) => (
              <li key={s} className="rounded-full border border-line px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.1em] text-slate">{s}</li>
            ))}
          </ul>
          {c.url && (
            <a href={c.url} target="_blank" rel="noopener" className="mt-6 inline-flex min-h-11 items-center gap-1.5 text-[15px] text-accent underline underline-offset-[3px]">
              {c.url.replace(/^https?:\/\//, "")} <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden />
            </a>
          )}
        </div>
      </section>

      <Section labelledBy="context-title" className="pt-6!">
        <div className="mx-auto grid max-w-[900px] gap-14">
          <div>
            <Eyebrow>Context</Eyebrow>
            <h2 id="context-title" className="text-h3 mt-3 text-fg">The problem</h2>
            <p className="mt-4 text-[17px] leading-relaxed text-body">{c.context}</p>
          </div>
          <div>
            <Eyebrow>What we built</Eyebrow>
            <h2 className="text-h3 mt-3 text-fg">The system</h2>
            <ul className="mt-5 grid gap-3">
              {c.built.map((b) => (
                <li key={b} className="flex gap-3 text-[17px] leading-relaxed text-body">
                  <Check size={18} strokeWidth={1.5} aria-hidden className="mt-1 shrink-0 text-accent" />
                  {b}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Eyebrow>How it works</Eyebrow>
            <h2 className="text-h3 mt-3 text-fg">The flow</h2>
            <div className="mt-6">
              <FlowDiagram nodes={c.diagram} label={`${c.name} system flow: ${c.diagram.map((n) => n.label).join(" to ")}`} />
            </div>
          </div>
          <div>
            <Eyebrow>Outcome</Eyebrow>
            <h2 className="text-h3 mt-3 text-fg">What it does</h2>
            <ul className="mt-5 grid gap-3">
              {c.outcome.map((o) => (
                <li key={o} className="rounded-[12px] border border-agent-border bg-agent-fill px-4 py-3 text-[17px] text-fg">{o}</li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] text-slate">Real facts only. More detail is available on a call.</p>
          </div>
        </div>
      </Section>

      <Section surface="graphite" labelledBy="more-title">
        <h2 id="more-title" className="text-h3 text-fg">More work</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/work/${o.slug}`} className="block h-full rounded-[16px] border border-line bg-canvas p-5 hover:border-line-strong">
                <span className="block text-[17px] font-semibold text-fg">{o.name}</span>
                <span className="mt-1 block text-[14px] text-body">{o.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand title="Agents engineered like this, for your business." lead="Book a free AI audit. Demo on your data within 72 hours." location={`case_${c.slug}`} />
    </>
  );
}
