// Page titles and meta descriptions. Titles get " · ARBYNEX" added by the root layout
// unless `absolute` is set. Keep titles under ~60 characters and descriptions 120-160.

export type PageSeo = { title: string; absolute?: boolean; description: string; path: string };

export const seo = {
  home: {
    title: "ARBYNEX: AI agents, built and run for you",
    absolute: true,
    description:
      "AI Agents as a Service: support, operations, sales and voice agents built, run and improved for you every month. Free demo on your data in 72 hours.",
    path: "/",
  },
  agents: {
    title: "AI agents for support, operations, sales and voice",
    description:
      "Six AI agents, built and run for you: Customer Support, Operations, Sales & Lead, Voice, Data & Reporting and Custom Agents. AI Agents as a Service.",
    path: "/agents",
  },
  audit: {
    title: "Free AI audit for your business",
    description:
      "Book a free 30-minute AI audit. We find the workflows where an agent pays for itself fastest, then build a working demo on your data within 72 hours.",
    path: "/audit",
  },
  homeServices: {
    title: "Missed-call text-back for plumbers and HVAC",
    description:
      "For plumbers, HVAC and home services: every missed call gets a text back in seconds, the job is qualified and booked into your calendar. Try the live demo.",
    path: "/home-services",
  },
  try: {
    title: "Try an AI agent trained on your website",
    description:
      "Enter your website and chat with a demo AI agent that answers from your own pages, in about 20 seconds. Then get the real one built on your data in 72 hours.",
    path: "/try",
  },
  pricing: {
    title: "AI agent pricing: setup and monthly plans",
    description:
      "Clear pricing for AI agents: Single Agent from $2,500 setup + $990/month, Agent Team from $5,000 + $2,490/month, Custom from $10,000. Monthly, cancel anytime.",
    path: "/pricing",
  },
  work: {
    title: "Work and case studies",
    description:
      "Production software ARBYNEX has shipped: a zero-touch hosting platform, Floww messaging automation on the Meta Graph API, DokanOS retail POS and Toolrift.",
    path: "/work",
  },
  saas: {
    title: "Custom SaaS and MVP builds",
    description:
      "SaaS platforms and MVPs built end to end: billing, multi-tenant apps, automation backends and integrations. Fixed quote, weekly demos. From $10,000.",
    path: "/saas",
  },
  about: {
    title: "About us and our founder, Muhammad Arbaz",
    description:
      "ARBYNEX is founded by Muhammad Arbaz, who has spent three years shipping production software for US clients. AI Agents as a Service, built properly.",
    path: "/about",
  },
  privacy: {
    title: "Privacy",
    description: "How ARBYNEX handles information from the audit form, the site agent, analytics, email and booking.",
    path: "/privacy",
  },
  terms: {
    title: "Terms",
    description: "Terms for using arbynex.com, the site agent and the savings calculator.",
    path: "/terms",
  },
} satisfies Record<string, PageSeo>;
