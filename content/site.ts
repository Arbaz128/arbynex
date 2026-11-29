// Single source of truth for site-wide facts: name, URLs, contact, nav, CTAs.
// Pages, JSON-LD, llms.txt and the site agent all read from here.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://arbynex.com").replace(/\/$/, "");

export const site = {
  name: "ARBYNEX",
  url: SITE_URL,
  masterLine: "AI agents, built and run for you.",
  category: "AI Agents as a Service",
  description:
    "ARBYNEX builds, runs and improves AI agents for businesses: support, operations, sales and voice agents that work 24/7. AI Agents as a Service, plus custom SaaS.",
  // TODO(arbaz): confirm location line
  locationLine: "Lahore, Pakistan · Working with teams in the US, UK and UAE",
  areaServed: ["US", "GB", "AE"],
  founder: {
    name: "Muhammad Arbaz",
    schemaName: "Muhammad Arbaz Asif",
    role: "Founder",
    photo: "/arbaz-photo.jpeg",
    linkedin: "https://www.linkedin.com/in/muhammad-arbaz-asif",
  },
  contact: {
    email: "arbaz@arbynex.com",
    linkedinFounder: "https://www.linkedin.com/in/muhammad-arbaz-asif",
    linkedinCompany: "https://www.linkedin.com/company/arbynex",
  },
} as const;

/** Digits only, or null when not configured (the WhatsApp link is then hidden). */
export function whatsappNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return raw ? raw : null;
}

export function whatsappUrl(message = "Hi ARBYNEX, I'd like to talk about an AI agent."): string | null {
  const n = whatsappNumber();
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(message)}` : null;
}

/** Cal.com link like "arbynex/ai-audit", or null when not configured. */
export function calLink(): string | null {
  const raw = process.env.NEXT_PUBLIC_CAL_LINK?.trim();
  return raw ? raw.replace(/^https?:\/\/(app\.)?cal\.com\//, "") : null;
}

export function calUrl(): string {
  const link = calLink();
  return link
    ? `https://cal.com/${link}`
    : `mailto:${site.contact.email}?subject=${encodeURIComponent("Free AI audit")}`;
}

export const cta = {
  audit: "Book a free AI audit",
  auditShort: "Book free AI audit",
  auditMobile: "Audit",
  talk: "Talk to our agent",
  ask: "Ask our agent",
} as const;

export type NavLink = { label: string; href: string };

export const nav: NavLink[] = [
  { label: "Try it", href: "/try" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
];

export const footerCompany: NavLink[] = [
  { label: "Try it on your website", href: "/try" },
  { label: "Home services", href: "/home-services" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Pricing", href: "/pricing" },
  { label: "Work", href: "/work" },
  { label: "SaaS", href: "/saas" },
  { label: "About", href: "/about" },
  { label: "Free AI audit", href: "/audit" },
];

export const themeCopy = {
  toLight: "Switch to light theme",
  toDark: "Switch to dark theme",
  generic: "Change theme",
  group: "Theme",
  options: { light: "Light", dark: "Dark", system: "System" },
} as const;
