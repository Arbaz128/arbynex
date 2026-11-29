// Generates /llms.txt and /llms-full.txt from the content files.
import { agents } from "@/content/agents";
import { cases } from "@/content/cases";
import { homeServices, tryDemo } from "@/content/demos";
import { faq } from "@/content/faq";
import { home } from "@/content/home";
import { plans, pricingFootnote, usd } from "@/content/pricing";
import { site, SITE_URL } from "@/content/site";

const price = (p: (typeof plans)[number]) =>
  p.monthly ? `from ${usd(p.setup)} setup + ${usd(p.monthly)}/month` : `from ${usd(p.setup)}`;

export function llmsTxt(): string {
  return [
    `# ${site.name}`,
    "",
    `> ${site.description}`,
    "",
    `- Category: ${site.category}`,
    `- Founder: ${site.founder.schemaName}`,
    `- Serves: teams in the US, UK and UAE`,
    `- Contact: ${site.contact.email}`,
    `- Process: free 30-minute AI audit, then a free working demo on your data within 72 hours`,
    `- Ownership: the client owns the code, accounts, prompts and data. Monthly, cancel anytime.`,
    "",
    "## Agents",
    ...agents.map((a) => `- [${a.name}](${SITE_URL}/agents/${a.slug}): ${a.outcome}`),
    "",
    "## Pricing",
    ...plans.map((p) => `- ${p.name}: ${price(p)}. ${p.forWho}.`),
    `- ${pricingFootnote}`,
    `- [Pricing page](${SITE_URL}/pricing)`,
    "",
    "## For home services",
    `- [Missed-call text-back for plumbers and HVAC](${SITE_URL}/home-services): ${homeServices.lead}`,
    "",
    "## Try it",
    `- [Try an agent trained on your website](${SITE_URL}/try): ${tryDemo.lead}`,
    "",
    "## Key pages",
    `- [Free AI audit](${SITE_URL}/audit)`,
    `- [How it works](${SITE_URL}/#how-it-works)`,
    `- [Work](${SITE_URL}/work)`,
    `- [Custom SaaS and MVPs](${SITE_URL}/saas)`,
    `- [About](${SITE_URL}/about)`,
    `- [Full details](${SITE_URL}/llms-full.txt)`,
    "",
  ].join("\n");
}

export function llmsFullTxt(): string {
  const parts: string[] = [llmsTxt(), "## How it works", ...home.how.steps.map((s) => `${s.n}. ${s.title}: ${s.text}`), ""];
  parts.push("## Reliability", ...home.reliability.items.map((i) => `- ${i.strong} ${i.rest}`), "");
  for (const a of agents) {
    parts.push(
      `## ${a.name}`,
      a.lead,
      "",
      "Handles:",
      ...a.handles.map((h) => `- ${h}`),
      "",
      `Works with tools like: ${a.tools.join(", ")}.`,
      "",
      "Guardrails:",
      ...a.guardrails.map((g) => `- ${g}`),
      "",
      ...a.faq.map((f) => `Q: ${f.q}\nA: ${f.a}`),
      "",
    );
  }
  parts.push("## Missed-call text-back for home services", homeServices.lead, "", ...homeServices.steps.map((x, i) => `${i + 1}. ${x.title}: ${x.text}`), "", ...homeServices.rules.map((r) => `- ${r}`), "", ...homeServices.faq.map((f) => `Q: ${f.q}
A: ${f.a}`), "");
  parts.push("## Work", ...cases.map((c) => `- [${c.name}](${SITE_URL}/work/${c.slug}): ${c.summary}`), "");
  parts.push("## FAQ", ...faq.map((f) => `Q: ${f.q}\nA: ${f.a}`), "");
  return parts.join("\n");
}
