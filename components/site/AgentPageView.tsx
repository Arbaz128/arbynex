"use client";

import { useEffect } from "react";
import { track, type EventName } from "@/lib/analytics";

/** Fires a page-view style event once on mount. */
export function PageEvent({ name, props }: { name: EventName; props?: Record<string, string> }) {
  const key = JSON.stringify(props ?? {});
  useEffect(() => {
    track(name, JSON.parse(key) as Record<string, string>);
  }, [name, key]);
  return null;
}

export function AgentPageView({ slug }: { slug: string }) {
  return <PageEvent name="agent_page_view" props={{ slug }} />;
}
