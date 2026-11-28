import { Boxes, ChartLine, FileStack, Headset, Phone, Send, type LucideProps } from "lucide-react";
import type { AgentIcon as AgentIconName } from "@/content/agents";

const ICONS = { Headset, FileStack, Send, Phone, ChartLine, Boxes } as const;

export function AgentIcon({ name, ...props }: { name: AgentIconName } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon size={20} strokeWidth={1.5} aria-hidden {...props} />;
}
