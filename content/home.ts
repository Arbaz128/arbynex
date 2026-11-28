// All home page copy. Components render this; no copy inline in JSX.

export const home = {
  hero: {
    eyebrow: "AI Agents as a Service",
    h1: "AI agents, built and run for you.",
    lead: "Support, operations, sales and voice agents that work 24/7 inside the tools you already use. We build them, run them and improve them every month. You own everything.",
    trust: ["Free demo on your data in 72 hours", "You own the code and data", "Monthly, cancel anytime"],
    logSummary:
      "Example of an agent activity log: support, operations, sales and voice agents completing tasks.",
  },
  proof: [
    "3 years shipping production software for US clients",
    "Payment → live server in 2–5 min, no human",
    "Meta Graph API messaging automation",
    "Stripe billing",
    "50+ AI tools shipped",
  ],
  whyNow: {
    eyebrow: "Why now",
    h2: "AI agents went from pilot to standard in a year.",
    lead: "The question is no longer whether to use them. It's who builds them properly, and who keeps them running.",
  },
  agents: {
    eyebrow: "The agents",
    h2: "Six agents. One team running them.",
    lead: "Start with the one that saves your team the most hours. Add more when it's paying for itself.",
    saasLine: "Need a product, not an agent? We also build custom SaaS and MVPs",
    cardLink: "See how it works",
  },
  service: {
    eyebrow: "As a Service",
    h2: "You don't get a tool to manage. You get agents that work.",
    columns: [
      {
        n: "01",
        title: "Build",
        text: "We map the workflow, connect your tools and set the rules: what the agent may do, what needs approval, when to hand off. You see a working demo on your own data within 72 hours.",
        detail: ["Rule", "Refunds over $200 → approval"],
      },
      {
        n: "02",
        title: "Run",
        text: "We host, monitor and maintain it. Every action is logged where you can read it. Monitoring alerts us the moment something looks off.",
        detail: ["Monitor", "Uptime check · every 60s"],
      },
      {
        n: "03",
        title: "Improve",
        text: "Every month we review the logs, fix what was missed and add what's next. You get a short report: what the agent did, what changed, what's planned.",
        detail: ["Report", "Monthly · 3 fixes · 1 new skill"],
      },
    ],
    ownership:
      "You own everything: the code, the accounts, the prompts and the data. If you ever leave, it all stays with you.",
  },
  how: {
    eyebrow: "How it works",
    h2: "From first call to a working agent.",
    steps: [
      { n: "01", title: "Free AI audit", text: "A 30-minute call. We find the two or three workflows where an agent pays for itself fastest." },
      { n: "02", title: "Free demo on your data", text: "Within 72 hours you see a working agent handling your real examples. No cost, no commitment." },
      { n: "03", title: "Build and connect", text: "We connect your tools, set the rules and approval steps, and test against real cases before anything goes live." },
      { n: "04", title: "Launch with guardrails", text: "It starts with human approval on the sensitive steps. We widen its freedom only as it proves accurate." },
      { n: "05", title: "Run and improve, monthly", text: "Monitoring, logs, a monthly report and new skills as your business changes." },
    ],
    cta: "Start with step 01: book your free AI audit",
  },
  reliability: {
    eyebrow: "Reliability",
    h2: "Built to run at 2 AM.",
    lead: "A bad agent is worse than no agent. Ours are engineered like production software, because that's what we've built for years.",
    items: [
      { strong: "Acts only on information you approved.", rest: "No guessing, no making things up about your business." },
      { strong: "Hands off to a person when unsure,", rest: "with the full conversation and a summary." },
      { strong: "Never double-replies,", rest: "never spams, never talks over your team." },
      { strong: "Logs every action,", rest: "in a log you can read any time." },
      { strong: "Monitored around the clock,", rest: "with alerts when something looks off." },
      { strong: "Your data stays in your accounts.", rest: "Least-privilege access, nothing kept that the job doesn't need." },
    ],
  },
  live: {
    eyebrow: "Don't take our word for it",
    h2: "Talk to one of our agents.",
    lead: "This is a real ARBYNEX agent. Ask about pricing, what an agent could do for your business, or book your audit. Watch its log: every step it takes is recorded.",
  },
  pricing: {
    eyebrow: "Pricing",
    h2: "Clear pricing. No surprises.",
    lead: "A one-time setup fee to build it, then one monthly fee to run and improve it.",
    secondary: "Estimate your savings",
  },
  proofWork: {
    eyebrow: "Proof",
    h2: "Built by people who ship production software.",
    lead: "Three years building software for US clients: messaging automation, billing, and infrastructure that runs without a human in the loop.",
  },
  industries: {
    eyebrow: "Who it's for",
    h2: "Built for teams that are busy, not for AI hobbyists.",
  },
  calculator: {
    eyebrow: "The cost of waiting",
    h2: "What busywork and slow replies cost you.",
    link: "Open the full calculator",
  },
  founder: {
    eyebrow: "Who you'll work with",
    h2: "Muhammad Arbaz, Founder",
    copy: "I've spent three years shipping production software for US clients: messaging automation on the Meta Graph API, Stripe billing, and a hosting platform that takes a customer from payment to a live server in minutes with no human involved. ARBYNEX applies the same discipline to AI agents. We build them properly, run them, and keep improving them. You'll work with me directly.",
    // TODO(arbaz): approve quote
    quote: "An agent that works in a demo is easy. An agent that still works at 2 AM on a Sunday is the job.",
  },
  faq: {
    eyebrow: "FAQ",
    h2: "Questions buyers ask first.",
  },
  final: {
    h2: "See an agent working on your data, in 72 hours.",
    lead: "Book a free 30-minute AI audit. We'll show you which work an agent can take off your team and what it would save.",
  },
} as const;
