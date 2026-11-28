"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { audit } from "@/content/audit";
import { site } from "@/content/site";
import { forwardToN8n, sendLeadEmails } from "@/lib/email";
import { formPerIp } from "@/lib/ratelimit";

const workValues = audit.work.map((w) => w.value) as [string, ...string[]];

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  email: z.email("Please enter a valid work email.").max(200),
  company: z.string().trim().min(1, "Please enter your company.").max(160),
  website: z.string().trim().max(300).optional().default(""),
  work: z.array(z.enum(workValues)).min(1, "Pick at least one kind of work."),
  volume: z.string().max(60).optional().default(""),
  tools: z.string().trim().max(600).optional().default(""),
  notes: z.string().trim().max(3000).optional().default(""),
  type: z.enum(["agent", "saas"]).default("agent"),
  utm_source: z.string().max(200).optional().default(""),
  utm_medium: z.string().max(200).optional().default(""),
  utm_campaign: z.string().max(200).optional().default(""),
  landing_page: z.string().max(300).optional().default(""),
  referrer: z.string().max(500).optional().default(""),
});

export type AuditState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Partial<Record<"name" | "email" | "company" | "work" | "form", string>>;
  values?: Record<string, string | string[]>;
  name?: string;
  email?: string;
};

async function verifyTurnstile(token: string | null, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return process.env.NODE_ENV !== "production" || !process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

export async function submitAudit(_prev: AuditState, formData: FormData): Promise<AuditState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    company: String(formData.get("company") ?? ""),
    website: String(formData.get("website") ?? ""),
    work: formData.getAll("work").map(String),
    volume: String(formData.get("volume") ?? ""),
    tools: String(formData.get("tools") ?? ""),
    notes: String(formData.get("notes") ?? ""),
    type: String(formData.get("type") ?? "agent"),
    utm_source: String(formData.get("utm_source") ?? ""),
    utm_medium: String(formData.get("utm_medium") ?? ""),
    utm_campaign: String(formData.get("utm_campaign") ?? ""),
    landing_page: String(formData.get("landing_page") ?? ""),
    referrer: String(formData.get("referrer") ?? ""),
  };
  const values = { ...raw };

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (String(formData.get("company_url") ?? "")) return { status: "success", name: raw.name, email: raw.email };

  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "unknown").trim();

  const limited = await formPerIp.limit(ip);
  if (!limited.success) {
    return { status: "error", message: "Too many submissions from this network. Please email arbaz@arbynex.com.", fieldErrors: { form: "rate" }, values };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fe: AuditState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const k = issue.path[0] as keyof NonNullable<AuditState["fieldErrors"]>;
      if (k && !fe[k]) fe[k] = issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: fe, values };
  }

  if (!(await verifyTurnstile(formData.get("cf-turnstile-response") as string | null, ip))) {
    return { status: "error", message: "We couldn't verify you're human. Please try again.", fieldErrors: { form: "turnstile" }, values };
  }

  const d = parsed.data;
  const workLabels = d.work.map((w) => audit.work.find((x) => x.value === w)?.label ?? w);
  const lead = {
    type: d.type === "saas" ? "SaaS scoping call" : "AI audit",
    name: d.name,
    email: d.email,
    company: d.company,
    website: d.website,
    work: workLabels,
    volume: d.volume,
    tools: d.tools,
    notes: d.notes,
    utm_source: d.utm_source,
    utm_medium: d.utm_medium,
    utm_campaign: d.utm_campaign,
    landing_page: d.landing_page,
    referrer: d.referrer,
  };

  const message = [
    `${lead.type} request`,
    `Company: ${d.company}${d.website ? ` (${d.website})` : ""}`,
    `Work: ${workLabels.join(", ")}`,
    d.volume && `Volume: ${d.volume}`,
    d.tools && `Tools: ${d.tools}`,
    d.notes && `Notes: ${d.notes}`,
  ]
    .filter(Boolean)
    .join("\n");

  const [emailed, forwarded] = await Promise.all([
    sendLeadEmails({
      subject: `New ${lead.type} request: ${d.name} (${d.company})`,
      replyTo: d.email,
      lead,
      autoReply: { to: d.email, name: d.name },
    }),
    forwardToN8n({
      name: d.name,
      email: d.email,
      message,
      source: d.type === "saas" ? "website-saas-form" : "website-audit-form",
      extra: lead,
    }),
  ]);

  if (!emailed && !forwarded) {
    // Never lose a lead silently: it is in the server logs, and the visitor gets a direct contact.
    console.error("[audit] lead not delivered (email and n8n both unavailable)", JSON.stringify(lead));
    if (process.env.NODE_ENV === "production") {
      return {
        status: "error",
        message: `We couldn't send your request just now. Please email ${site.contact.email} and we'll reply the same day.`,
        fieldErrors: { form: "delivery" },
        values,
      };
    }
  }

  return { status: "success", name: d.name, email: d.email };
}
