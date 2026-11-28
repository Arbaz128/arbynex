// Illustrative Agent Log rows. Never real client data: every log that renders
// these rows carries an "Illustrative activity" / "Example run" caption.

export type LogState = "done" | "waiting" | "handoff";
export type LogAgent = "Support" | "Ops" | "Sales" | "Voice" | "Data" | "Custom" | "Site agent";

export type LogRow = {
  time: string;
  state: LogState;
  agent: LogAgent;
  action: string;
  chip?: string;
};

/** A full illustrative day across all six agents, in time order. */
export const dayLog: LogRow[] = [
  { time: "07:00", state: "done", agent: "Data", action: "Weekly sales report sent to 4 people" },
  { time: "07:14", state: "done", agent: "Support", action: "11 overnight emails answered" },
  { time: "07:32", state: "done", agent: "Voice", action: "Voicemail transcribed · callback booked" },
  { time: "08:05", state: "done", agent: "Ops", action: "17 purchase orders read from inbox" },
  { time: "08:41", state: "done", agent: "Support", action: "Order #4821 status sent on WhatsApp" },
  { time: "09:12", state: "done", agent: "Support", action: "38 tickets resolved", chip: "38" },
  { time: "09:30", state: "done", agent: "Sales", action: "Portal lead → replied in 6s" },
  { time: "09:47", state: "done", agent: "Data", action: "Stock alert · 3 items below threshold" },
  { time: "10:05", state: "handoff", agent: "Support", action: "Upset customer → handed to Sara with summary" },
  { time: "10:22", state: "done", agent: "Voice", action: "Call answered in 2s · hours and location" },
  { time: "10:40", state: "done", agent: "Custom", action: "Order from WhatsApp → ERP record created" },
  { time: "11:40", state: "done", agent: "Ops", action: "42 invoices entered in Xero", chip: "42" },
  { time: "11:41", state: "waiting", agent: "Ops", action: "2 totals don't match → waiting for approval" },
  { time: "11:58", state: "done", agent: "Ops", action: "Approved · invoices posted" },
  { time: "12:15", state: "done", agent: "Sales", action: "Follow-up #1 sent · 5 leads" },
  { time: "12:50", state: "done", agent: "Support", action: "Return within policy · label sent" },
  { time: "13:20", state: "done", agent: "Custom", action: "120 records synced to ERP", chip: "120" },
  { time: "13:44", state: "done", agent: "Voice", action: "Appointment moved to Wed 11:30" },
  { time: "14:02", state: "waiting", agent: "Support", action: "Refund $240 · waiting for approval" },
  { time: "14:03", state: "done", agent: "Support", action: "Approved by Sara · refund sent" },
  { time: "14:30", state: "done", agent: "Data", action: "\"Top products this month?\" answered" },
  { time: "15:10", state: "done", agent: "Ops", action: "Missing VAT number flagged on 1 form" },
  { time: "15:36", state: "done", agent: "Support", action: "Booking confirmed on Instagram" },
  { time: "16:05", state: "done", agent: "Sales", action: "New lead (Instagram) → replied in 8s" },
  { time: "16:07", state: "done", agent: "Sales", action: "Qualified · call booked Thu 15:00", chip: "booked" },
  { time: "16:40", state: "handoff", agent: "Sales", action: "Hot lead → sent to Omar now" },
  { time: "17:20", state: "done", agent: "Data", action: "Pipeline summary posted to Slack" },
  { time: "18:02", state: "waiting", agent: "Custom", action: "Delivery change → waiting for approval" },
  { time: "18:09", state: "done", agent: "Custom", action: "Approved · courier updated" },
  { time: "18:30", state: "done", agent: "Sales", action: "Follow-up #2 sent · 3 leads re-engaged" },
  { time: "19:15", state: "done", agent: "Support", action: "Size exchange arranged on chat" },
  { time: "20:48", state: "done", agent: "Sales", action: "Website form → reply in 9s" },
  { time: "21:30", state: "done", agent: "Voice", action: "Call answered in 2s", chip: "2s" },
  { time: "21:33", state: "done", agent: "Voice", action: "Appointment booked Fri 10:00" },
  { time: "22:10", state: "done", agent: "Support", action: "Delivery ETA sent on WhatsApp" },
  { time: "23:47", state: "done", agent: "Support", action: "Refund request · within policy · processed" },
  { time: "02:14", state: "done", agent: "Voice", action: "After-hours call → message sent to owner" },
  { time: "03:05", state: "done", agent: "Ops", action: "Nightly data check · 0 issues" },
];

/** First 6 rows shown before hydration and in static/reduced-motion mode. */
export const heroInitialRows: LogRow[] = [
  { time: "09:12", state: "done", agent: "Support", action: "38 tickets resolved", chip: "38" },
  { time: "11:40", state: "done", agent: "Ops", action: "42 invoices entered in Xero" },
  { time: "14:02", state: "waiting", agent: "Support", action: "Refund $240 · waiting for approval" },
  { time: "14:03", state: "done", agent: "Support", action: "Approved by Sara · refund sent" },
  { time: "16:07", state: "done", agent: "Sales", action: "Qualified · call booked Thu 15:00", chip: "booked" },
  { time: "21:30", state: "done", agent: "Voice", action: "Call answered in 2s", chip: "2s" },
];

/** Reliability section: a handoff and an approval flow. */
export const reliabilityRows: LogRow[] = [
  { time: "02:11", state: "done", agent: "Support", action: "Order question answered from approved info" },
  { time: "02:14", state: "handoff", agent: "Support", action: "Legal question → handed to owner with summary" },
  { time: "02:20", state: "waiting", agent: "Ops", action: "Refund $380 is above limit → waiting for approval" },
  { time: "08:02", state: "done", agent: "Ops", action: "Approved by Sara · refund sent" },
  { time: "08:03", state: "done", agent: "Ops", action: "Logged · customer notified" },
];

export function notFoundRows(path: string): LogRow[] {
  return [
    { time: "now", state: "waiting", agent: "Site agent", action: `GET ${path} · 404 · page not found` },
    { time: "now", state: "done", agent: "Site agent", action: "Searching the site…" },
    { time: "now", state: "done", agent: "Site agent", action: "Handing you back to a human-friendly page" },
  ];
}

export function rowsForAgent(agent: LogAgent): LogRow[] {
  return dayLog.filter((r) => r.agent === agent);
}
