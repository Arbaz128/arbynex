import { ogImage, ogSize } from "@/lib/og";

export const alt = "ARBYNEX: AI agents, built and run for you.";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({ eyebrow: "AI Agents as a Service", title: "AI agents, built and run for you.", logRow: "Support · 38 tickets resolved" });
}
