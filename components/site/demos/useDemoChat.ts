"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useMemo, useState } from "react";

export type DemoBubble = { id: string; role: "user" | "agent"; text: string };
export type DemoTool = { id: string; name: string; done: boolean; input?: Record<string, unknown>; output?: Record<string, unknown> };

export function textOf(m: UIMessage): string {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join("").trim();
}

function toolsOf(m: UIMessage): DemoTool[] {
  const out: DemoTool[] = [];
  for (const p of m.parts) {
    if (!p.type.startsWith("tool-")) continue;
    const t = p as unknown as { type: string; toolCallId: string; state: string; input?: Record<string, unknown>; output?: Record<string, unknown> };
    out.push({ id: t.toolCallId, name: t.type.slice(5), done: t.state === "output-available", input: t.input, output: t.output });
  }
  return out;
}

/** Thin wrapper over useChat for the /try and /home-services demos. */
export function useDemoChat(demo: "missed-call" | "site", extra: () => object = () => ({})) {
  const [offline, setOffline] = useState(false);
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/try/chat", body: { demo } }), [demo]);
  const chat = useChat({ transport, onError: () => setOffline(true) });

  const bubbles: DemoBubble[] = chat.messages
    .map((m) => ({ id: m.id, role: m.role === "user" ? ("user" as const) : ("agent" as const), text: textOf(m) }))
    .filter((b) => b.text);
  const tools = chat.messages.flatMap(toolsOf);
  const busy = chat.status === "submitted" || chat.status === "streaming";
  const turns = chat.messages.filter((m) => m.role === "user").length;

  return {
    bubbles,
    tools,
    busy,
    turns,
    offline,
    send: (text: string) =>
      chat.sendMessage({ text }, { body: { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, ...extra() } }),
    reset: () => {
      chat.setMessages([]);
      setOffline(false);
    },
  };
}
