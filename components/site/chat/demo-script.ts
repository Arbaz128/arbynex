// Scripted conversations for demo mode (no API key, rate limit, provider error).
// Always shown under a "Demo mode: scripted example" label.
import type { LogRow } from "@/content/agent-log";
import { getPlan, usd } from "@/content/pricing";
import { supportSavings, salesSavings, defaults } from "@/lib/savings";

export type ScriptedReply = { match: RegExp; reply: string; log: Omit<LogRow, "time">[] };

const single = getPlan("single");
const team = getPlan("team");
const support = supportSavings({ ...defaults.support, conversations: 1200 });
const sales = salesSavings({ ...defaults.sales, leads: 300 });

export const suggestedPrompts = [
  "What would a support agent cost us?",
  "Can it work with WhatsApp?",
  "We get 300 leads a month. What would you build?",
  "Book my free audit",
];

export const script: ScriptedReply[] = [
  {
    match: /cost|price|pricing|how much|support agent/i,
    reply: `A Customer Support Agent runs on the Single Agent plan: from ${usd(single.setup)} setup, then ${usd(single.monthly ?? 0)} a month for hosting, monitoring and monthly improvements. Model usage is billed at cost to your own accounts. As a rough example, 1,200 conversations a month with half of them routine saves about ${Math.round(support.hoursSaved)} hours. How many conversations do you handle a month?`,
    log: [
      { state: "done", agent: "Site agent", action: "Reading pricing", chip: "get_pricing" },
      { state: "done", agent: "Site agent", action: "Estimate: support, 1,200 conversations", chip: "estimate" },
    ],
  },
  {
    match: /whatsapp|instagram|channel|messenger/i,
    reply:
      "Yes. Support and Sales agents work on WhatsApp Business, Instagram, Messenger, website chat and email. Every conversation is logged, and the agent hands off to your team with a summary when it's unsure. Which tools do you use today for support or sales?",
    log: [{ state: "done", agent: "Site agent", action: "Reading Customer Support Agent", chip: "agent_info" }],
  },
  {
    match: /lead|300|sales|inquir/i,
    reply: `I'd start with a Sales & Lead Agent: it replies to every inquiry in seconds, asks your qualifying questions and books calls on your calendar. With 300 leads a month, 40% answered slowly and a 10% close rate, winning back a fifth of those slow leads is about ${sales.extraDeals.toFixed(1)} extra deals a month. That's an estimate. What's your average deal worth?`,
    log: [
      { state: "done", agent: "Site agent", action: "Reading Sales & Lead Agent", chip: "agent_info" },
      { state: "done", agent: "Site agent", action: "Estimate: sales, 300 leads", chip: "estimate" },
      { state: "handoff", agent: "Site agent", action: "Lead qualified → offered audit" },
    ],
  },
  {
    match: /book|audit|call|demo|meet/i,
    reply: "Happy to. The free AI audit is a 30-minute call. We find the two or three workflows where an agent pays for itself fastest, then build a working demo on your data within 72 hours. Use the button below to pick a time.",
    log: [{ state: "done", agent: "Site agent", action: "Booking link sent", chip: "book_audit" }],
  },
  {
    match: /team|multiple|several agents|3 agents/i,
    reply: `The Agent Team plan covers up to 3 agents that share context and hand work to each other: from ${usd(team.setup)} setup + ${usd(team.monthly ?? 0)} a month. Which work would you want handled first?`,
    log: [{ state: "done", agent: "Site agent", action: "Reading pricing", chip: "get_pricing" }],
  },
];

export const fallbackReply: ScriptedReply = {
  match: /.*/,
  reply:
    "In demo mode I can only answer a few scripted questions. Try one of the suggestions, or book a free AI audit and we'll answer anything specific to your business.",
  log: [{ state: "waiting", agent: "Site agent", action: "Outside the demo script → offered audit" }],
};

export function scriptedReply(text: string): ScriptedReply {
  return script.find((s) => s.match.test(text)) ?? fallbackReply;
}
