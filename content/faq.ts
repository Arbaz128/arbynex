import type { Faq } from "./agents";

export const faq: Faq[] = [
  { home: true, q: "What does \"AI Agents as a Service\" mean?", a: "We build AI agents around your workflows, then host, monitor and improve them every month. You get the work done, not another tool to manage." },
  { home: true, q: "How fast can we see it working?", a: "After the free audit, we build a working demo on your own data within 72 hours." },
  { home: true, q: "What happens when the agent doesn't know the answer?", a: "It hands the conversation to a person on your team, with the full history and a short summary. It never guesses." },
  { home: true, q: "Who owns the agent?", a: "You do: the code, the accounts, the prompts and the data. If you leave, everything stays with you." },
  { q: "What does it cost to run?", a: "A one-time setup fee, then a monthly fee for hosting, monitoring and improvements. Model and phone usage is billed at cost to your own accounts." },
  { q: "Which tools can it work with?", a: "Most tools with an API or a standard integration: helpdesks, CRMs, accounting, calendars, WhatsApp, Instagram, email and more. We confirm your stack in the audit." },
  { home: true, q: "Is our data safe?", a: "The agent uses least-privilege access, every action is logged, and your data stays in your own accounts." },
  { q: "Will customers know they're talking to AI?", a: "That's your choice. We recommend being upfront, and the agent can introduce itself as your assistant." },
  { home: true, q: "Can we cancel?", a: "Yes. Plans are monthly, and you keep everything we built." },
  { q: "Do you only build agents?", a: "No. We also build custom SaaS products and MVPs end to end." },
];

/** The short list shown (and marked up) on the home page. */
export const homeFaq: Faq[] = faq.filter((f) => f.home);
