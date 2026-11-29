import type { LogAgent, LogRow } from "./agent-log";

export type AgentIcon = "Headset" | "FileStack" | "Send" | "Phone" | "ChartLine" | "Boxes";

export type ExampleMessage = { from: "customer" | "agent" | "system"; text: string };

export type AgentExample =
  | { kind: "chat"; title: string; channel: string; messages: ExampleMessage[]; log: LogRow[] }
  | { kind: "run"; title: string; log: LogRow[] }
  | { kind: "report"; title: string; kpis: { label: string; value: string; change: string; flagged?: boolean }[]; log: LogRow[] };

export type Faq = { q: string; a: string; home?: boolean };

export type Agent = {
  slug: string;
  name: string;
  shortName: LogAgent;
  icon: AgentIcon;
  outcome: string;
  bullets: [string, string, string];
  sampleLog: string;
  h1: string;
  lead: string;
  handles: string[];
  steps: { title: string; text: string }[];
  example: AgentExample;
  tools: string[];
  guardrails: string[];
  goodFirstIf: string[];
  pricing: "single" | "custom";
  faq: Faq[];
  related: [string, string];
  /** Search title, without the brand suffix. */
  seoTitle: string;
  metaDescription: string;
};

export const agents: Agent[] = [
  {
    slug: "customer-support-agent",
    name: "Customer Support Agent",
    shortName: "Support",
    icon: "Headset",
    outcome: "Resolves customer questions on chat, WhatsApp, Instagram and email, any hour.",
    bullets: [
      "Answers from your approved information",
      "Handles order status, returns, bookings",
      "Hands off to your team with full context",
    ],
    sampleLog: "09:12 · 38 tickets resolved",
    h1: "A support agent that resolves, not just replies.",
    lead: "Answers customers on chat, WhatsApp, Instagram, Messenger and email in seconds, any hour. Resolves routine requests from your approved information and hands everything else to your team with full context.",
    handles: [
      "Order status and tracking",
      "Returns, refunds and exchanges within your rules",
      "Bookings, reschedules and cancellations",
      "Product, service and policy questions",
      "Account and billing questions",
      "Tagging, routing and summarising tickets for your team",
    ],
    steps: [
      { title: "Connect", text: "We connect your helpdesk, store and messaging channels with least-privilege access." },
      { title: "Teach", text: "It learns from your help articles, policies and past tickets. Nothing outside what you approve." },
      { title: "Set the rules", text: "Refund limits, handoff triggers, tone and languages. Sensitive steps need approval." },
      { title: "Go live and improve", text: "Launch on one channel first. Every month we review the logs and close the gaps." },
    ],
    example: {
      kind: "chat",
      title: "Example",
      channel: "WhatsApp · online store",
      messages: [
        { from: "customer", text: "Hi, where is order #4821? It was due Friday." },
        { from: "agent", text: "Sorry about the wait. It's with the courier and out for delivery tomorrow before 2 PM. Tracking link sent. Want an update when it's close?" },
        { from: "customer", text: "Yes please." },
        { from: "agent", text: "Done. You'll get a message 30 minutes before it arrives." },
        { from: "system", text: "Second conversation · customer upset about a late delivery" },
        { from: "agent", text: "I'm sorry this has been frustrating. I'm passing you to Sara on our team now, with everything you've told me, so you won't need to repeat it." },
      ],
      log: [
        { time: "08:41", state: "done", agent: "Support", action: "Order #4821 looked up · ETA sent" },
        { time: "08:42", state: "done", agent: "Support", action: "Delivery update scheduled" },
        { time: "09:05", state: "handoff", agent: "Support", action: "Upset customer → handed to Sara with 2-line summary" },
      ],
    },
    tools: ["Shopify", "WooCommerce", "Zendesk", "Gorgias", "Intercom", "Freshdesk", "HubSpot", "WhatsApp Business", "Instagram", "Messenger", "Gmail", "Outlook"],
    guardrails: [
      "Answers only from your approved knowledge",
      "Refund and credit limits you set; anything above needs approval",
      "Handoff triggers you choose: anger, legal, VIP, low confidence",
      "Never double-replies",
      "Follows your tone and language rules",
    ],
    goodFirstIf: [
      "Support volume is growing faster than your team",
      "Customers wait overnight or on weekends",
      "The same 20 questions take most of your team's day",
    ],
    pricing: "single",
    faq: [
      { q: "Can it reply in Arabic or other languages?", a: "Yes. It can reply in your customers' language, and we test each language before launch." },
      { q: "Will it replace my support team?", a: "No. It takes the routine volume so your team handles the cases that need a person." },
      { q: "What if it gets something wrong?", a: "Sensitive actions need approval, every reply is logged, and we review the logs every month." },
    ],
    related: ["sales-lead-agent", "voice-agent"],
    seoTitle: "AI customer support agent for chat, WhatsApp and email",
    metaDescription: "A customer support agent that resolves order, return and booking questions on chat, WhatsApp, Instagram and email, 24/7, and hands off with full context.",
  },
  {
    slug: "operations-agent",
    name: "Operations Agent",
    shortName: "Ops",
    icon: "FileStack",
    outcome: "Takes the copy-paste work off your team.",
    bullets: [
      "Reads invoices, forms and documents",
      "Enters data into your CRM, ERP or accounting",
      "Flags mismatches for approval",
    ],
    sampleLog: "11:40 · 42 invoices to CRM",
    h1: "Your back office, without the copy-paste.",
    lead: "Reads invoices, purchase orders, forms and emails, extracts the data, enters it where it belongs and flags anything that doesn't match, so your team reviews instead of retyping.",
    handles: [
      "Invoice and receipt processing into accounting",
      "Order, PO and form intake into your CRM or ERP",
      "Document checks: missing fields, totals that don't match",
      "Data entry and record updates across systems",
      "Daily and weekly ops reports",
      "Inbox triage and routing",
    ],
    steps: [
      { title: "Connect", text: "Inbox, drive and the systems the data must land in: accounting, CRM or ERP." },
      { title: "Teach", text: "We train it on your real documents and the fields each one must fill." },
      { title: "Set the rules", text: "Approval thresholds, confidence checks and what counts as a mismatch." },
      { title: "Go live and improve", text: "It starts with review on every record, then less as accuracy is proven." },
    ],
    example: {
      kind: "run",
      title: "Example run",
      log: [
        { time: "11:20", state: "done", agent: "Ops", action: "42 invoices received by email" },
        { time: "11:32", state: "done", agent: "Ops", action: "Fields extracted · matched to POs" },
        { time: "11:40", state: "done", agent: "Ops", action: "40 invoices entered in Xero", chip: "40" },
        { time: "11:41", state: "waiting", agent: "Ops", action: "2 totals don't match → waiting for approval" },
        { time: "11:58", state: "done", agent: "Ops", action: "Approved · 2 invoices posted" },
        { time: "11:58", state: "done", agent: "Ops", action: "Each record linked to its original PDF" },
      ],
    },
    tools: ["Gmail", "Outlook", "Google Drive", "SharePoint", "QuickBooks", "Xero", "Zoho", "HubSpot", "Salesforce", "Airtable", "Google Sheets", "Excel", "Custom ERPs via API"],
    guardrails: [
      "Approval required for financial actions above your threshold",
      "Confidence check on every extracted field",
      "The original document is linked to every record",
      "It never deletes data",
      "Full audit log",
    ],
    goodFirstIf: [
      "Someone on your team spends hours a day retyping documents",
      "Month-end close is slow",
      "Errors from manual entry cost you money",
    ],
    pricing: "single",
    faq: [
      { q: "What document formats can it read?", a: "PDFs, scans, photos, emails and spreadsheets. We test on your real samples first." },
      { q: "Does it work with our ERP?", a: "If it has an API or an import route, usually yes. We confirm in the audit." },
      { q: "How do we check its work?", a: "Every record links to its source, and anything uncertain waits for approval." },
    ],
    related: ["data-reporting-agent", "custom-agents"],
    seoTitle: "AI operations agent for invoices, POs and data entry",
    metaDescription: "An operations agent that reads invoices, POs and forms, enters the data into your accounting, CRM or ERP, and flags mismatches for approval.",
  },
  {
    slug: "sales-lead-agent",
    name: "Sales & Lead Agent",
    shortName: "Sales",
    icon: "Send",
    outcome: "Never let a lead go cold.",
    bullets: [
      "Replies to every inquiry in seconds",
      "Qualifies with your questions",
      "Books calls and follows up",
    ],
    sampleLog: "16:05 · qualified, call booked",
    h1: "Never let a lead go cold.",
    lead: "Replies to every inquiry in seconds on your site, WhatsApp, email and DMs, asks your qualifying questions, books calls on your calendar and follows up until there's an answer.",
    handles: [
      "Instant first reply on every channel",
      "Qualification with your questions: need, budget, timeline",
      "Booking into your calendar",
      "Follow-up sequences",
      "CRM updates with notes and source",
      "Re-engaging old leads",
    ],
    steps: [
      { title: "Connect", text: "Your lead sources, calendar and CRM: forms, WhatsApp, Instagram, email, portals." },
      { title: "Teach", text: "Your offer, your qualifying questions and what a good lead looks like." },
      { title: "Set the rules", text: "What it may say about price, quiet hours, opt-outs and when to hand off." },
      { title: "Go live and improve", text: "We watch reply times and booking rates and tune the questions monthly." },
    ],
    example: {
      kind: "chat",
      title: "Example",
      channel: "Instagram DM · 23:47",
      messages: [
        { from: "customer", text: "Hi, do you do kitchen remodels? How much roughly?" },
        { from: "agent", text: "Hi, yes we do. Pricing depends on size and finish. Three quick questions so we can give you a real range. Roughly how big is the kitchen?" },
        { from: "customer", text: "About 12 by 14 feet." },
        { from: "agent", text: "Thanks. When are you hoping to start, and is there a budget you have in mind?" },
        { from: "customer", text: "In the next 2 months, around $30k." },
        { from: "agent", text: "That fits well. Our designer can walk you through options on a 20-minute call. Thursday at 15:00 works?" },
        { from: "customer", text: "Thursday works." },
        { from: "agent", text: "Booked for Thursday 15:00. You'll get a reminder the day before." },
      ],
      log: [
        { time: "23:47", state: "done", agent: "Sales", action: "New lead (Instagram) → replied in 7s" },
        { time: "23:49", state: "done", agent: "Sales", action: "3 qualifying questions answered" },
        { time: "23:51", state: "done", agent: "Sales", action: "Call booked Thu 15:00", chip: "booked" },
        { time: "23:51", state: "done", agent: "Sales", action: "CRM updated with conversation" },
        { time: "23:52", state: "done", agent: "Sales", action: "Reminder scheduled" },
      ],
    },
    tools: ["HubSpot", "Salesforce", "Pipedrive", "GoHighLevel", "Cal.com", "Calendly", "Google Calendar", "WhatsApp Business", "Instagram", "Messenger", "Website forms", "Email"],
    guardrails: [
      "Never quotes prices or discounts you haven't approved",
      "Stops follow-ups the moment someone opts out",
      "Hands hot leads to a person immediately if you want",
      "Respects quiet hours per time zone",
    ],
    goodFirstIf: [
      "Leads arrive after hours or on weekends",
      "Your team replies hours later",
      "Old leads sit in the CRM untouched",
    ],
    pricing: "single",
    faq: [
      { q: "Will it sound pushy?", a: "No. It follows your tone and stops when asked." },
      { q: "Can it book into multiple calendars?", a: "Yes, with round-robin or rules you set." },
      { q: "Where do the leads go?", a: "Into your CRM, with the full conversation attached." },
    ],
    related: ["voice-agent", "customer-support-agent"],
    seoTitle: "AI sales and lead agent that replies in seconds",
    metaDescription: "A sales and lead agent that replies to every inquiry in seconds, qualifies with your questions, books calls and follows up. Never let a lead go cold.",
  },
  {
    slug: "voice-agent",
    name: "Voice Agent",
    shortName: "Voice",
    icon: "Phone",
    outcome: "An AI receptionist that answers every call.",
    bullets: [
      "Picks up in seconds, day or night",
      "Books and reschedules appointments",
      "Takes messages, transfers urgent calls",
    ],
    sampleLog: "21:30 · call answered in 2s",
    h1: "Every call answered. Day, night and weekends.",
    lead: "An AI receptionist that picks up in seconds, answers questions, books and reschedules appointments, takes messages and transfers urgent calls to the right person.",
    handles: [
      "Inbound calls 24/7",
      "FAQs: hours, prices, location, services",
      "Booking and rescheduling into your calendar",
      "Messages with a summary to email, WhatsApp or CRM",
      "Call transfer and routing rules",
      "Reminder and confirmation calls where allowed",
    ],
    steps: [
      { title: "Connect", text: "Your number via forwarding or porting, your calendar and where summaries go." },
      { title: "Teach", text: "Your services, prices, hours and the script you want it to follow." },
      { title: "Set the rules", text: "What counts as urgent, who gets transfers, disclosure and recording consent." },
      { title: "Go live and improve", text: "Start after hours only if you prefer. We review call summaries every month." },
    ],
    example: {
      kind: "chat",
      title: "Example",
      channel: "Phone call · 21:30",
      messages: [
        { from: "agent", text: "Thanks for calling Brightside Dental, this is the clinic's assistant. How can I help?" },
        { from: "customer", text: "I'd like to book a cleaning, sometime Friday morning." },
        { from: "agent", text: "Friday at 10:00 is open. Can I take your name and number?" },
        { from: "customer", text: "Alex Morgan, and this number is fine." },
        { from: "agent", text: "Booked for Friday at 10:00, Alex. You'll get a text confirmation now." },
      ],
      log: [
        { time: "21:30", state: "done", agent: "Voice", action: "Call answered in 2s", chip: "2s" },
        { time: "21:33", state: "done", agent: "Voice", action: "Appointment booked Fri 10:00" },
        { time: "21:33", state: "done", agent: "Voice", action: "Summary sent to owner on WhatsApp" },
        { time: "22:15", state: "handoff", agent: "Voice", action: "Urgent call → transferred to on-call number" },
      ],
    },
    tools: ["Your existing number", "Twilio", "Google Calendar", "Cal.com", "Practice and booking systems", "HubSpot", "WhatsApp"],
    guardrails: [
      "Transfers to a person on request",
      "AI disclosure and call-recording consent set to your region's rules",
      "Never gives medical, legal or financial advice",
      "Every call logged with a summary",
    ],
    goodFirstIf: [
      "You miss calls after hours or at busy times",
      "Your front desk spends the day on the phone",
      "Missed calls are lost bookings",
    ],
    pricing: "single",
    faq: [
      { q: "Does it sound robotic?", a: "Modern voice models sound natural. You'll hear it on your own scripts in the demo." },
      { q: "Can it use our current number?", a: "Yes, through call forwarding or porting." },
      { q: "What languages can it speak?", a: "Several. We test each language before launch." },
    ],
    related: ["sales-lead-agent", "customer-support-agent"],
    seoTitle: "AI voice agent and phone receptionist, 24/7",
    metaDescription: "A voice agent that answers every call in seconds, books and reschedules appointments, takes messages and transfers urgent calls. Day, night and weekends.",
  },
  {
    slug: "data-reporting-agent",
    name: "Data & Reporting Agent",
    shortName: "Data",
    icon: "ChartLine",
    outcome: "Your numbers, reported before you ask.",
    bullets: [
      "Pulls from your store, CRM, ads and sheets",
      "Sends daily and weekly reports",
      "Answers data questions in plain English",
    ],
    sampleLog: "07:00 · weekly report sent",
    h1: "Your numbers, reported before you ask.",
    lead: "Connects to your store, CRM, ads, sheets and databases, sends the daily and weekly reports your team actually reads, and answers questions about your data in plain English.",
    handles: [
      "Scheduled reports to email, Slack or WhatsApp",
      "Plain-English questions over your data",
      "Alerts when a metric moves",
      "Pipeline and KPI summaries",
      "Data clean-up and consistency checks",
    ],
    steps: [
      { title: "Connect", text: "Read-only access to your store, CRM, ads, sheets or database." },
      { title: "Teach", text: "Your KPIs, how you define them, and who needs which numbers." },
      { title: "Set the rules", text: "Schedules, alert thresholds and what stays out of reports." },
      { title: "Go live and improve", text: "We check every query during setup and refine reports as you use them." },
    ],
    example: {
      kind: "report",
      title: "Example",
      kpis: [
        { label: "Revenue", value: "$48,210", change: "+6% vs last week" },
        { label: "Orders", value: "1,284", change: "+4% vs last week" },
        { label: "Refunds", value: "$2,930", change: "Up 18% vs last week", flagged: true },
      ],
      log: [
        { time: "07:00", state: "done", agent: "Data", action: "Weekly report built from 3 sources" },
        { time: "07:00", state: "waiting", agent: "Data", action: "Refunds up 18% → flagged for review" },
        { time: "07:01", state: "done", agent: "Data", action: "Report sent to 4 people" },
      ],
    },
    tools: ["Shopify", "Stripe", "Google Analytics", "Meta Ads", "Google Ads", "HubSpot", "Salesforce", "Google Sheets", "Excel", "Postgres", "BigQuery"],
    guardrails: [
      "Read-only access by default",
      "Every number traces back to its source query",
      "Says \"I don't have that data\" instead of guessing",
      "Sensitive data stays out of reports unless you allow it",
    ],
    goodFirstIf: [
      "Someone builds the same report by hand every week",
      "Decisions wait on numbers",
      "Your data lives in five different tools",
    ],
    pricing: "single",
    faq: [
      { q: "Do we need a data warehouse?", a: "No. It can work straight from your tools and sheets." },
      { q: "Can it make charts?", a: "Yes, in the report and on request." },
      { q: "How accurate is it?", a: "It only reports numbers it can trace to a source, and we check its queries during setup." },
    ],
    related: ["operations-agent", "custom-agents"],
    seoTitle: "AI reporting agent for daily reports and data questions",
    metaDescription: "A data and reporting agent that sends the daily and weekly reports your team reads and answers questions about your data in plain English.",
  },
  {
    slug: "custom-agents",
    name: "Custom Agents & AI Integration",
    shortName: "Custom",
    icon: "Boxes",
    outcome: "For the workflow nobody sells off the shelf.",
    bullets: [
      "Multi-step agents across your systems",
      "AI built into your existing software",
      "Engineered and monitored like production code",
    ],
    sampleLog: "13:20 · 120 records synced",
    h1: "Agents for the workflow nobody sells off the shelf.",
    lead: "Multi-step agents across your internal tools and APIs, and AI built into the software you already run. Engineered and monitored like production software.",
    handles: [
      "Multi-agent workflows across departments",
      "AI features inside your product: assistants, search, document understanding",
      "MCP servers and tool integrations for your systems",
      "Internal knowledge assistants",
      "Evaluation and monitoring for agents you already have",
    ],
    steps: [
      { title: "Connect", text: "We map the systems, APIs and data the workflow touches." },
      { title: "Teach", text: "Tools, context and evaluation sets built from your real cases." },
      { title: "Set the rules", text: "Least-privilege access per tool and approvals on irreversible actions." },
      { title: "Go live and improve", text: "Evaluation tests before every release, logging and alerting after." },
    ],
    example: {
      kind: "run",
      title: "Example run",
      log: [
        { time: "10:40", state: "done", agent: "Custom", action: "WhatsApp order received · items parsed" },
        { time: "10:41", state: "done", agent: "Custom", action: "ERP record created" },
        { time: "10:41", state: "waiting", agent: "Custom", action: "Credit limit exceeded → waiting for approval" },
        { time: "10:52", state: "done", agent: "Custom", action: "Approved · invoice issued" },
        { time: "10:53", state: "done", agent: "Custom", action: "Delivery booked · customer updated" },
      ],
    },
    tools: ["Your internal APIs", "Postgres", "MCP", "Slack", "Microsoft Teams", "Salesforce", "SAP", "Odoo", "Custom ERPs"],
    guardrails: [
      "Least-privilege access per tool",
      "Approvals on irreversible actions",
      "Evaluation tests before every release",
      "Full logging and alerting",
    ],
    goodFirstIf: [
      "The workflow spans three or more systems",
      "Off-the-shelf tools don't fit how you work",
      "You want AI inside your own product",
    ],
    pricing: "custom",
    faq: [
      { q: "Can you work with our developers?", a: "Yes, in your repo and your process." },
      { q: "Can you host it on our infrastructure?", a: "Yes." },
      { q: "Do you build on a specific model?", a: "We pick the model per task and can switch providers." },
    ],
    related: ["operations-agent", "data-reporting-agent"],
    seoTitle: "Custom AI agents and AI integration",
    metaDescription: "Custom multi-step AI agents across your internal tools and APIs, and AI built into the software you already run. Engineered like production software.",
  },
];

/** Agents index page: the market context shown under the grid. */
export const agentsIndex = {
  whyNow: {
    eyebrow: "Why now",
    h2: "AI agents went from pilot to standard in a year.",
    lead: "The question is no longer whether to use them. It's who builds them properly, and who keeps them running.",
  },
};

export function getAgent(slug: string): Agent | undefined {
  return agents.find((a) => a.slug === slug);
}
