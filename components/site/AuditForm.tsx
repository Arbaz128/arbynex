"use client";

import Script from "next/script";
import { useActionState, useEffect, useRef, useState } from "react";
import { TriangleExclamationPoint, CircleCheck } from "lucide-react";
import { submitAudit, type AuditState } from "@/app/(site)/audit/actions";
import { audit } from "@/content/audit";
import { readFirstTouch, track, type FirstTouch } from "@/lib/analytics";
import { CalEmbed } from "./CalEmbed";
import { buttonClass } from "./ui";

const initial: AuditState = { status: "idle" };
const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const field =
  "mt-2 block w-full rounded-[10px] border bg-ink px-3.5 text-[16px] text-white placeholder:text-slate focus:outline-none focus:border-signal";

function FieldError({ id, msg }: { id: string; msg?: string }) {
  if (!msg) return null;
  return (
    <p id={id} className="mt-2 flex items-center gap-2 text-[14px] text-amber">
      <TriangleExclamationPoint size={16} strokeWidth={1.75} aria-hidden />
      {msg}
    </p>
  );
}

export function AuditForm({ type = "agent" }: { type?: "agent" | "saas" }) {
  const [state, action, pending] = useActionState(submitAudit, initial);
  const [touch, setTouch] = useState<FirstTouch | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const v = state.values ?? {};
  const fe = state.fieldErrors ?? {};

  useEffect(() => {
    // sessionStorage is client-only; read once after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTouch(readFirstTouch());
  }, []);

  // Move focus to the first error, or to the success panel.
  useEffect(() => {
    if (state.status === "error") {
      track("audit_form_error", { field: Object.keys(fe)[0] ?? "unknown" });
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']") ?? formRef.current?.querySelector<HTMLElement>("[data-form-error]");
      first?.focus();
    }
    if (state.status === "success") {
      track("audit_form_submit", { type });
      successRef.current?.focus();
    }
    // fe is derived from state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, type]);

  if (state.status === "success") {
    const first = (state.name ?? "").split(" ")[0];
    return (
      <div>
        <div ref={successRef} tabIndex={-1} className="rounded-[16px] border border-agent-border bg-agent-fill p-6 outline-none md:p-8">
          <p className="flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.12em] text-signal">
            <CircleCheck size={16} strokeWidth={1.75} aria-hidden /> Step 1 done
          </p>
          <h2 className="text-h3 mt-3 text-white">Thanks{first ? `, ${first}` : ""}. Step 2: pick a time.</h2>
          <p className="mt-3 text-[16px] text-body">We&apos;ve sent a confirmation to {state.email}. Choose a 30-minute slot below, or reply to that email with anything you&apos;d like us to look at.</p>
        </div>
        <div className="mt-6">
          <CalEmbed location="audit_page" name={state.name} email={state.email} />
        </div>
      </div>
    );
  }

  const inv = (k: keyof typeof fe) => (fe[k] ? { "aria-invalid": true as const, "aria-describedby": `err-${k}` } : {});
  const sel = (k: string, val: string) => (Array.isArray(v[k]) ? (v[k] as string[]).includes(val) : false);
  const str = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : "");

  return (
    <form ref={formRef} action={action} noValidate className="grid gap-6">
      {TURNSTILE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="lazyOnload" />}
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="utm_source" value={touch?.utm_source ?? ""} />
      <input type="hidden" name="utm_medium" value={touch?.utm_medium ?? ""} />
      <input type="hidden" name="utm_campaign" value={touch?.utm_campaign ?? ""} />
      <input type="hidden" name="landing_page" value={touch?.landing_page ?? ""} />
      <input type="hidden" name="referrer" value={touch?.referrer ?? ""} />
      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company URL
          <input type="text" name="company_url" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "error" && state.message && (
        <p data-form-error tabIndex={-1} role="alert" className="flex items-start gap-2 rounded-[10px] border border-amber/50 p-3.5 text-[15px] text-amber outline-none">
          <TriangleExclamationPoint size={18} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" />
          {state.message}
        </p>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="f-name" className="text-[15px] text-white">Name</label>
          <input id="f-name" name="name" autoComplete="name" required defaultValue={str("name")} className={`${field} h-12 ${fe.name ? "border-amber" : "border-line"}`} {...inv("name")} />
          <FieldError id="err-name" msg={fe.name} />
        </div>
        <div>
          <label htmlFor="f-email" className="text-[15px] text-white">Work email</label>
          <input id="f-email" name="email" type="email" autoComplete="email" required defaultValue={str("email")} className={`${field} h-12 ${fe.email ? "border-amber" : "border-line"}`} {...inv("email")} />
          <FieldError id="err-email" msg={fe.email} />
        </div>
        <div>
          <label htmlFor="f-company" className="text-[15px] text-white">Company</label>
          <input id="f-company" name="company" autoComplete="organization" required defaultValue={str("company")} className={`${field} h-12 ${fe.company ? "border-amber" : "border-line"}`} {...inv("company")} />
          <FieldError id="err-company" msg={fe.company} />
        </div>
        <div>
          <label htmlFor="f-website" className="text-[15px] text-white">
            Website <span className="text-slate">(optional)</span>
          </label>
          <input id="f-website" name="website" type="url" inputMode="url" autoComplete="url" placeholder="https://" defaultValue={str("website")} className={`${field} h-12 border-line`} />
        </div>
      </div>

      <fieldset {...(fe.work ? { "aria-describedby": "err-work" } : {})}>
        <legend className="text-[15px] text-white">{type === "saas" ? "What do you want to build?" : "Which work do you want off your team's plate?"}</legend>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {audit.work.map((w, i) => (
            <label key={w.value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-[10px] border border-line bg-ink px-3.5 text-[15px] text-body has-[:checked]:border-signal has-[:checked]:text-white">
              <input
                type="checkbox"
                name="work"
                value={w.value}
                defaultChecked={sel("work", w.value) || (type === "saas" && w.value === "other" && !v.work)}
                className="size-4 accent-[#2CE5A7]"
                {...(i === 0 && fe.work ? { "aria-invalid": true as const } : {})}
              />
              {w.label}
            </label>
          ))}
        </div>
        <FieldError id="err-work" msg={fe.work} />
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="f-volume" className="text-[15px] text-white">Monthly volume</label>
          <select id="f-volume" name="volume" defaultValue={str("volume")} className={`${field} h-12 border-line`}>
            <option value="">Choose a range</option>
            {audit.volumes.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="f-tools" className="text-[15px] text-white">Tools you use</label>
          <input id="f-tools" name="tools" placeholder="e.g. Shopify, HubSpot, WhatsApp" defaultValue={str("tools")} className={`${field} h-12 border-line`} />
        </div>
      </div>

      <div>
        <label htmlFor="f-notes" className="text-[15px] text-white">
          Anything else <span className="text-slate">(optional)</span>
        </label>
        <textarea id="f-notes" name="notes" rows={4} defaultValue={str("notes")} className={`${field} border-line py-3`} />
      </div>

      {TURNSTILE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_KEY} data-theme="dark" data-appearance="interaction-only" />}

      <div>
        <button type="submit" disabled={pending} className={`${buttonClass("primary")} w-full sm:w-auto disabled:opacity-60`}>
          {pending ? "Sending…" : type === "saas" ? "Send and pick a time" : "Send and pick a time"}
        </button>
        <p className="mt-4 text-[14px] text-slate">{audit.privacy}</p>
      </div>
    </form>
  );
}
