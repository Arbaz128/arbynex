// Every stat must link to its original source. Only verified: true renders.
// Verified 2026-11-28 against the source pages below.

export type Stat = {
  value: number;
  suffix: string;
  label: string;
  sourceName: string;
  sourceUrl: string;
  year: number;
  verified: boolean;
};

export const stats: Stat[] = [
  {
    value: 66,
    suffix: "%",
    label: "of service organizations now use agentic AI, up from 39% a year earlier.",
    sourceName: "Salesforce, State of Service: AI Agents Edition",
    sourceUrl: "https://www.salesforce.com/service/resources/state-of-service-ai-agents-edition/",
    year: 2026,
    verified: true,
  },
  {
    value: 80,
    suffix: "%",
    label: "of common customer service issues will be resolved by agentic AI without human help by 2029.",
    sourceName: "Gartner (prediction)",
    sourceUrl:
      "https://www.gartner.com/en/newsroom/press-releases/2025-03-05-gartner-predicts-agentic-ai-will-autonomously-resolve-80-percent-of-common-customer-service-issues-without-human-intervention-by-20290",
    year: 2025,
    verified: true,
  },
  {
    value: 88,
    suffix: "%",
    label: "of enterprise leaders say their organizations already use or are testing AI agents.",
    sourceName: "Zapier, AI Agents survey",
    sourceUrl: "https://zapier.com/blog/ai-agents-survey/",
    year: 2026,
    verified: true,
  },
];

export function verifiedStats(): Stat[] {
  return stats.filter((s) => s.verified);
}
