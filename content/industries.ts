import type { LogRow } from "./agent-log";

export type Industry = {
  id: string;
  label: string;
  firstAgent: string;
  handles: [string, string, string];
  note?: string;
  link?: { href: string; label: string };
  log: LogRow[];
};

export const industries: Industry[] = [
  {
    id: "home-services",
    label: "Home services",
    firstAgent: "Sales & Lead Agent with missed-call text-back",
    handles: [
      "Missed calls answered by text within seconds",
      "Quote requests qualified and jobs booked",
      "Follow-ups until there's an answer",
    ],
    link: { href: "/home-services", label: "See the missed-call demo" },
    log: [
      { time: "07:55", state: "done", agent: "Sales", action: "Missed call → text sent in 5s" },
      { time: "07:58", state: "done", agent: "Sales", action: "Leaking water heater · ZIP confirmed" },
      { time: "08:02", state: "done", agent: "Sales", action: "Visit booked Tue 09:00", chip: "booked" },
      { time: "20:40", state: "done", agent: "Sales", action: "Website form → reply in 8s" },
    ],
  },
  {
    id: "ecommerce",
    label: "E-commerce",
    firstAgent: "Customer Support Agent",
    handles: ["Order status and tracking", "Returns and exchanges within your policy", "Abandoned-cart and post-purchase follow-up"],
    log: [
      { time: "08:41", state: "done", agent: "Support", action: "Order #4821 status sent on WhatsApp" },
      { time: "12:50", state: "done", agent: "Support", action: "Return within policy · label sent" },
      { time: "14:02", state: "waiting", agent: "Support", action: "Refund $240 · waiting for approval" },
      { time: "19:30", state: "done", agent: "Sales", action: "Cart follow-up sent · 6 shoppers" },
    ],
  },
  {
    id: "real-estate",
    label: "Real estate",
    firstAgent: "Sales & Lead Agent + Voice Agent",
    handles: ["Instant replies to portal and ad leads", "Viewing bookings", "After-hours calls answered"],
    log: [
      { time: "09:30", state: "done", agent: "Sales", action: "Portal lead → replied in 6s" },
      { time: "09:34", state: "done", agent: "Sales", action: "Budget and area confirmed" },
      { time: "09:35", state: "done", agent: "Sales", action: "Viewing booked Sat 11:00", chip: "booked" },
      { time: "21:12", state: "done", agent: "Voice", action: "After-hours call → callback booked" },
    ],
  },
  {
    id: "clinics",
    label: "Clinics",
    firstAgent: "Voice Agent",
    handles: ["Appointment booking and rescheduling", "Reminders", "FAQs on hours, prices and location"],
    note: "We set it up around your privacy and data requirements, and your data stays in your accounts.",
    log: [
      { time: "08:02", state: "done", agent: "Voice", action: "Call answered in 2s · hours given" },
      { time: "10:15", state: "done", agent: "Voice", action: "Appointment moved to Wed 11:30" },
      { time: "13:00", state: "done", agent: "Voice", action: "Tomorrow's reminders sent · 24" },
      { time: "17:48", state: "handoff", agent: "Voice", action: "Clinical question → message to front desk" },
    ],
  },
  {
    id: "b2b",
    label: "B2B teams",
    firstAgent: "Operations Agent + Data & Reporting Agent",
    handles: ["Document and invoice processing", "CRM updates", "Weekly pipeline and KPI reports"],
    log: [
      { time: "07:00", state: "done", agent: "Data", action: "Weekly pipeline report sent" },
      { time: "11:40", state: "done", agent: "Ops", action: "42 invoices entered in Xero" },
      { time: "11:41", state: "waiting", agent: "Ops", action: "2 totals don't match → waiting for approval" },
      { time: "16:10", state: "done", agent: "Ops", action: "18 CRM records updated" },
    ],
  },
];
