import { agents, getAgent } from "@/content/agents";
import { ogImage, ogSize } from "@/lib/og";

export const alt = "ARBYNEX agent";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return agents.map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = getAgent(slug);
  return ogImage({ eyebrow: a?.name ?? "AI agent", title: a?.h1 ?? "AI agents, built and run for you.", logRow: a ? `${a.shortName} · ${a.sampleLog.split(" · ")[1]}` : "" });
}
