// Case studies. Real facts only (brief section 2). Anything missing is a
// TODO(arbaz) and must never be filled with invented numbers.

export type CaseNode = { label: string; sub?: string };

export type CaseStudy = {
  slug: string;
  name: string;
  summary: string;
  stack: string[];
  url?: string;
  context: string;
  built: string[];
  diagram: CaseNode[];
  outcome: string[];
  todo: string[];
};

export const cases: CaseStudy[] = [
  {
    slug: "zero-touch-hosting",
    name: "Zero-touch hosting platform",
    summary: "Payment to a live Windows server in 2–5 minutes, with no human involved.",
    stack: ["NestJS", "Stripe", "Proxmox"],
    context:
      "A hosting business needed customers to go from checkout to a working Windows server without anyone on the team touching the order.",
    built: [
      "A NestJS backend that listens for Stripe payment events and starts provisioning on its own.",
      "Automated server creation on Proxmox, from template to a running Windows machine.",
      "A VPS capacity-management engine that decides where each new server can run.",
      "Credentials and status delivered to the customer when the server is live.",
    ],
    diagram: [
      { label: "Stripe payment", sub: "webhook" },
      { label: "NestJS orchestrator", sub: "validate · queue" },
      { label: "Capacity engine", sub: "pick host" },
      { label: "Proxmox", sub: "provision Windows" },
      { label: "Customer", sub: "live server" },
    ],
    outcome: [
      "Payment to a live Windows server in 2–5 minutes.",
      "No human involved in the order-to-server path.",
    ],
    // TODO(arbaz): confirm client name/permission, volume handled, uptime or any other real numbers
    todo: ["Client name and permission to name them", "Order volume or other real numbers, if any can be shared"],
  },
  {
    slug: "floww",
    name: "Floww",
    summary: "Real-time Instagram and Facebook messaging automation on the Meta Graph API, with Stripe billing.",
    stack: ["Meta Graph API", "Stripe", "Webhooks"],
    // TODO(arbaz): confirm the public URL can be shown
    url: "https://floww.build",
    context:
      "Businesses running on Instagram and Facebook DMs needed replies and workflows that trigger the moment a message arrives.",
    built: [
      "Real-time message handling on the Meta Graph API for Instagram and Facebook.",
      "Omnichannel messaging automation with configurable workflows.",
      "Subscription billing with Stripe.",
    ],
    diagram: [
      { label: "Instagram / Facebook", sub: "new message" },
      { label: "Meta Graph API", sub: "webhook" },
      { label: "Floww workflows", sub: "rules · replies" },
      { label: "Customer", sub: "reply sent" },
    ],
    outcome: ["Live messaging automation on the Meta Graph API with Stripe billing."],
    todo: ["Usage numbers or customer count, if they can be shared", "Confirm floww.build link"],
  },
  {
    slug: "dokanos",
    name: "DokanOS",
    summary: "Retail POS and business management.",
    stack: ["Desktop app", "POS", "Inventory"],
    context: "Retailers needed one system for sales, stock, billing and daily reconciliation.",
    // TODO(arbaz): confirm this feature list (taken from the old site)
    built: [
      "Point of sale and billing.",
      "Inventory management and a credit book.",
      "Sales reporting and end-of-day reconciliation.",
      "Multi-user management, backup and restore, licensing and activation.",
    ],
    diagram: [
      { label: "Counter", sub: "sale" },
      { label: "DokanOS", sub: "POS · stock · billing" },
      { label: "Reports", sub: "end of day" },
    ],
    outcome: ["A complete retail POS and business management system."],
    todo: ["Confirm feature list", "Number of stores using it, if it can be shared"],
  },
  {
    slug: "toolrift",
    name: "Toolrift",
    summary: "A platform of 50+ AI tools, built solo.",
    stack: ["Next.js", "LLM APIs"],
    // TODO(arbaz): confirm the public URL and stack
    url: "https://toolrift.co",
    context: "A single platform for AI-powered tools for creators, marketers and developers.",
    built: ["50+ AI tools on one platform.", "Designed, built and shipped by one engineer."],
    diagram: [
      { label: "User", sub: "picks a tool" },
      { label: "Toolrift", sub: "50+ tools" },
      { label: "Model APIs", sub: "result" },
    ],
    outcome: ["50+ AI tools shipped, built solo."],
    todo: ["Confirm stack", "Confirm toolrift.co link", "Usage numbers, if they can be shared"],
  },
];

/** Meta description built only from the facts above. */
export function caseDescription(c: CaseStudy): string {
  return `${c.summary} A case study of what ARBYNEX built, how it works and the stack: ${c.stack.join(", ")}.`;
}

export function getCase(slug: string): CaseStudy | undefined {
  return cases.find((c) => c.slug === slug);
}
