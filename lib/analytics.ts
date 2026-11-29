// One small helper for custom conversion events. Uses Vercel Web Analytics
// (cookieless) when present; a no-op otherwise.

export type EventName =
  | "cta_audit_click"
  | "live_agent_open"
  | "live_agent_message"
  | "live_agent_tool"
  | "live_agent_lead_created"
  | "calculator_used"
  | "audit_form_submit"
  | "audit_form_error"
  | "cal_booking_completed"
  | "whatsapp_click"
  | "email_click"
  | "agent_page_view"
  | "pricing_view"
  | "demo_start"
  | "demo_booked"
  | "demo_site_built";

type Props = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    va?: (event: "event", payload: { name: string; data?: Props }) => void;
  }
}

export function track(name: EventName, props?: Props): void {
  if (typeof window === "undefined") return;
  try {
    window.va?.("event", { name, data: props });
    if (process.env.NODE_ENV === "development") console.debug("[track]", name, props ?? {});
  } catch {
    // Analytics must never break the page.
  }
}

const UTM_KEY = "arbynex_first_touch";

export type FirstTouch = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  landing_page: string;
  referrer: string;
};

/** Store first-touch UTM + referrer once per session. */
export function captureFirstTouch(): void {
  try {
    if (sessionStorage.getItem(UTM_KEY)) return;
    const p = new URLSearchParams(window.location.search);
    const data: FirstTouch = {
      utm_source: p.get("utm_source") ?? "",
      utm_medium: p.get("utm_medium") ?? "",
      utm_campaign: p.get("utm_campaign") ?? "",
      landing_page: window.location.pathname,
      referrer: document.referrer ?? "",
    };
    sessionStorage.setItem(UTM_KEY, JSON.stringify(data));
  } catch {
    // Storage can be blocked; the form still works without it.
  }
}

export function readFirstTouch(): FirstTouch | null {
  try {
    const raw = sessionStorage.getItem(UTM_KEY);
    return raw ? (JSON.parse(raw) as FirstTouch) : null;
  } catch {
    return null;
  }
}
