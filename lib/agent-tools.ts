import "server-only";
import { tool } from "ai";
import { z } from "zod";
import { agents, getAgent } from "@/content/agents";
import { plans, pricingFootnote } from "@/content/pricing";
import { calLink, calUrl } from "@/content/site";
import { defaults, opsSavings, salesSavings, supportSavings } from "@/lib/savings";
import { forwardToN8n, sendLeadEmails } from "@/lib/email";

const pct = z.number().min(0).max(1);

/** Tools for the site agent. Everything reads from the same content files as the site. */
export function siteAgentTools(conversationSummary: string) {
  return {
    get_pricing: tool({
      description: "Get ARBYNEX plans and prices. The only source of prices.",
      inputSchema: z.object({}),
      execute: async () => ({
        plans: plans.map((p) => ({ name: p.name, setupFromUSD: p.setup, monthlyUSD: p.monthly, for: p.forWho, includes: p.includes })),
        note: pricingFootnote,
      }),
    }),
    get_agent_info: tool({
      description: "Get details about one ARBYNEX agent: what it handles, tools, guardrails.",
      inputSchema: z.object({ slug: z.enum(agents.map((a) => a.slug) as [string, ...string[]]) }),
      execute: async ({ slug }) => {
        const a = getAgent(slug);
        if (!a) return { error: "Unknown agent" };
        return { name: a.name, outcome: a.outcome, handles: a.handles, worksWith: a.tools, guardrails: a.guardrails, goodFirstIf: a.goodFirstIf };
      },
    }),
    estimate_savings: tool({
      description:
        "Estimate monthly savings with the same formulas as the site calculator. Missing inputs use conservative defaults. Always say it is an estimate.",
      inputSchema: z.object({
        type: z.enum(["support", "ops", "sales"]),
        inputs: z
          .object({
            conversations: z.number().min(0).optional(),
            routineShare: pct.optional(),
            minutes: z.number().min(0).optional(),
            hourlyCost: z.number().min(0).optional(),
            documents: z.number().min(0).optional(),
            agentShare: pct.optional(),
            leads: z.number().min(0).optional(),
            slowShare: pct.optional(),
            closeRate: pct.optional(),
            dealValue: z.number().min(0).optional(),
            winBackShare: pct.optional(),
          })
          .default({}),
      }),
      execute: async ({ type, inputs }) => {
        const clean = Object.fromEntries(Object.entries(inputs).filter(([, v]) => v !== undefined));
        if (type === "support") {
          const used = { ...defaults.support, ...clean };
          return { type, inputsUsed: used, result: supportSavings(used), caveat: "Estimate based on inputs. Not a guarantee." };
        }
        if (type === "ops") {
          const used = { ...defaults.ops, ...clean };
          return { type, inputsUsed: used, result: opsSavings(used), caveat: "Estimate based on inputs. Not a guarantee." };
        }
        const used = { ...defaults.sales, ...clean };
        return { type, inputsUsed: used, result: salesSavings(used), caveat: "Estimate based on inputs. Not a guarantee." };
      },
    }),
    book_audit: tool({
      description: "Get the link to book the free 30-minute AI audit. Use when the visitor shows interest.",
      inputSchema: z.object({}),
      execute: async () => ({ url: calLink() ? calUrl() : "/audit", auditPage: "/audit" }),
    }),
    create_lead: tool({
      description:
        "Send the visitor's details to the ARBYNEX team. Only call after the visitor gave name and email AND explicitly agreed to be contacted.",
      inputSchema: z.object({
        name: z.string().min(1).max(120),
        email: z.email().max(200),
        company: z.string().max(160).optional(),
        need: z.string().max(600).optional(),
        consent: z.boolean(),
      }),
      execute: async ({ name, email, company, need, consent }) => {
        if (consent !== true) return { ok: false, reason: "The visitor has not agreed to be contacted." };
        const [emailed, forwarded] = await Promise.all([
          sendLeadEmails({
            subject: `Site agent lead: ${name}${company ? ` (${company})` : ""}`,
            replyTo: email,
            lead: { name, email, company, need, source: "site agent", summary: conversationSummary },
          }),
          forwardToN8n({
            name,
            email,
            source: "website-site-agent",
            message: [company && `Company: ${company}`, need && `Need: ${need}`, `Conversation:\n${conversationSummary}`].filter(Boolean).join("\n"),
            extra: { company: company ?? "" },
          }),
        ]);
        return emailed || forwarded
          ? { ok: true }
          : { ok: false, reason: "Sending failed. Ask the visitor to use the audit form at /audit or email the team." };
      },
    }),
  };
}
