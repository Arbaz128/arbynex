import "server-only";
import { Resend } from "resend";
import { site } from "@/content/site";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export type LeadPayload = Record<string, string | string[] | undefined>;

function table(rows: LeadPayload): string {
  return Object.entries(rows)
    .filter(([, v]) => v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0))
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#4A5365;font:13px ui-monospace,monospace;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;color:#0B0F19;font:15px system-ui,sans-serif">${esc(
          Array.isArray(v) ? v.join(", ") : String(v),
        ).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("");
}

function shell(body: string): string {
  return `<div style="background:#F4F6F8;padding:32px 16px"><div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E3E7EC;border-radius:16px;padding:28px">${body}<p style="margin:28px 0 0;color:#4A5365;font:12px ui-monospace,monospace;letter-spacing:.1em">ARBYNEX · AI AGENTS AS A SERVICE</p></div></div>`;
}

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

/**
 * Sends the lead notification to CONTACT_TO_EMAIL and an optional auto-reply.
 * Returns false (never throws) when email isn't configured or sending fails.
 */
export async function sendLeadEmails(opts: {
  subject: string;
  lead: LeadPayload;
  replyTo: string;
  autoReply?: { to: string; name: string };
}): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[email] RESEND_API_KEY not set; lead not emailed", { subject: opts.subject });
    return false;
  }
  const resend = new Resend(key);
  const from = process.env.RESEND_FROM || `ARBYNEX <${site.contact.email}>`;
  const to = process.env.CONTACT_TO_EMAIL || site.contact.email;
  try {
    const notify = await resend.emails.send({
      from,
      to,
      replyTo: opts.replyTo,
      subject: opts.subject,
      html: shell(`<h1 style="margin:0 0 16px;color:#0B0F19;font:600 20px system-ui,sans-serif">${esc(opts.subject)}</h1><table style="border-collapse:collapse">${table(opts.lead)}</table>`),
    });
    if (notify.error) throw new Error(notify.error.message);
    if (opts.autoReply) {
      const first = opts.autoReply.name.split(" ")[0] || "there";
      await resend.emails.send({
        from,
        to: opts.autoReply.to,
        replyTo: to,
        subject: "Your free AI audit with ARBYNEX",
        html: shell(
          `<p style="margin:0;color:#0B0F19;font:16px/1.6 system-ui,sans-serif">Thanks, ${esc(first)}. Book a time on the page you just used, or reply to this email with anything you'd like us to look at.</p><p style="margin:16px 0 0;color:#0B0F19;font:16px/1.6 system-ui,sans-serif">Muhammad Arbaz<br><span style="color:#4A5365">Founder, ARBYNEX</span></p>`,
        ),
      });
    }
    return true;
  } catch (err) {
    console.error("[email] send failed", err);
    return false;
  }
}

/** n8n "contact" webhook: N8N_CONTACT_WEBHOOK_URL, or N8N_BASE_URL + /webhook/contact (docs/n8n-setup.md §4). */
function n8nContactUrl(): string | null {
  if (process.env.N8N_CONTACT_WEBHOOK_URL) return process.env.N8N_CONTACT_WEBHOOK_URL;
  const base = process.env.N8N_BASE_URL?.replace(/\/$/, "");
  return base ? `${base}/webhook/contact` : null;
}

/**
 * Forwards the lead to the existing n8n pipeline (Google Sheet "Inbound").
 * Sends the documented fields (name, email, phone, message, source, submittedAt)
 * plus the structured extras. Returns true when n8n accepted it. Never throws.
 */
export async function forwardToN8n(lead: {
  name: string;
  email: string;
  message: string;
  source: string;
  extra?: Record<string, unknown>;
}): Promise<boolean> {
  const url = n8nContactUrl();
  const token = process.env.N8N_WEBHOOK_TOKEN;
  if (!url || !token) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-n8n-token": token },
      body: JSON.stringify({
        name: lead.name,
        email: lead.email,
        phone: "",
        message: lead.message,
        source: lead.source,
        submittedAt: new Date().toISOString(),
        ...lead.extra,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`[n8n] contact webhook returned ${res.status}`);
    return res.ok;
  } catch (err) {
    console.error("[n8n] forward failed", err);
    return false;
  }
}
