"use client";

import { usePathname } from "next/navigation";
import { notFoundRows } from "@/content/agent-log";
import { AgentLog } from "./AgentLog";

export function NotFoundLog() {
  const path = usePathname() || "/";
  return (
    <AgentLog
      rows={notFoundRows(path.length > 40 ? `${path.slice(0, 40)}…` : path)}
      mode="static"
      title="Agent log · site"
      caption="Example run"
      summary={`The page ${path} was not found.`}
      maxRows={3}
    />
  );
}
