"use client";

import { SiteAgentChat } from "./SiteAgentChat";

export function LiveAgentPanel() {
  return (
    <div>
      <SiteAgentChat layout="panel" source="home_section" />
      <p className="mt-4 max-w-[760px] text-[13px] leading-relaxed text-slate">
        This is a live AI agent. It can answer questions, estimate savings and book your audit. It only knows what&apos;s on this site. Don&apos;t share sensitive information.
      </p>
    </div>
  );
}
