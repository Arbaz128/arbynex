export type Plan = {
  id: "single" | "team" | "custom";
  name: string;
  setup: number;
  monthly: number | null;
  forWho: string;
  includes: string[];
  featured?: boolean;
};

export const plans: Plan[] = [
  {
    id: "single",
    name: "Single Agent",
    setup: 2500,
    monthly: 990,
    forWho: "One agent, one workflow, fully run by us",
    includes: [
      "Build and integration",
      "Hosting and monitoring",
      "Human handoff and approvals",
      "Monthly improvements and report",
      "You own everything",
    ],
  },
  {
    id: "team",
    name: "Agent Team",
    setup: 5000,
    monthly: 2490,
    forWho: "Up to 3 agents working together",
    featured: true,
    // TODO(arbaz): confirm the Agent Team and Custom inclusions
    includes: [
      "Everything in Single Agent",
      "Agents that share context and hand work to each other",
      "Priority support",
      "Quarterly roadmap review",
    ],
  },
  {
    id: "custom",
    name: "Custom",
    setup: 10000,
    monthly: null,
    forWho: "Complex, multi-system or enterprise agents",
    includes: [
      "Everything in Agent Team",
      "Custom architecture and integrations",
      "Private deployment options",
      "Agreed response times",
    ],
  },
];

export const pricingFootnote =
  "Model and phone usage is billed at cost, directly to your own accounts. Monthly, cancel anytime. Custom SaaS and MVP builds from $10,000.";

export const saasFrom = 10000;

export function usd(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

export function getPlan(id: Plan["id"]): Plan {
  const p = plans.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown plan ${id}`);
  return p;
}

export function agentPricePointer(kind: "single" | "custom"): string {
  if (kind === "custom") return `From ${usd(getPlan("custom").setup)}.`;
  const p = getPlan("single");
  return `Starts at ${usd(p.setup)} setup + ${usd(p.monthly ?? 0)}/month as a Single Agent.`;
}

export type CompareRow = { label: string; single: boolean | string; team: boolean | string; custom: boolean | string };

export const compareRows: CompareRow[] = [
  { label: "Agents included", single: "1", team: "Up to 3", custom: "Scoped" },
  { label: "Build and integration", single: true, team: true, custom: true },
  { label: "Hosting and monitoring", single: true, team: true, custom: true },
  { label: "Human handoff and approvals", single: true, team: true, custom: true },
  { label: "Monthly improvements and report", single: true, team: true, custom: true },
  { label: "You own the code, accounts and data", single: true, team: true, custom: true },
  { label: "Agents share context and hand off work", single: false, team: true, custom: true },
  { label: "Priority support", single: false, team: true, custom: true },
  { label: "Quarterly roadmap review", single: false, team: true, custom: true },
  { label: "Custom architecture and integrations", single: false, team: false, custom: true },
  { label: "Private deployment options", single: false, team: false, custom: true },
  { label: "Agreed response times", single: false, team: false, custom: true },
];

export const pricingFaq = [
  { q: "What is the setup fee for?", a: "The setup fee covers mapping the workflow, building the agent, connecting your tools and testing it on real cases before launch." },
  { q: "What does the monthly fee cover?", a: "Hosting, monitoring, maintenance, a monthly review of the logs, improvements and a short report." },
  { q: "Why is usage billed separately?", a: "Model and phone usage is billed at cost directly to your own accounts, so you see exactly what it costs and we never mark it up." },
  { q: "How long is the contract?", a: "Plans are monthly. You can cancel anytime." },
  { q: "Who owns what we build?", a: "You do: the code, the accounts, the prompts and the data." },
  { q: "What happens if we cancel?", a: "You keep everything we built, running in your own accounts. We hand over access and documentation." },
];
