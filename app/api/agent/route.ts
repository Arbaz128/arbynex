import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import { siteAgentPrompt } from "@/content/site-agent-prompt";
import { siteAgentTools } from "@/lib/agent-tools";
import { agentGlobalDaily, agentPerIp, clientIp } from "@/lib/ratelimit";

export const maxDuration = 30;

const MAX_USER_TURNS = 12;
const MAX_MESSAGE_CHARS = 1200;

/** Tells the client to switch to the labelled scripted demo mode. */
function demo(reason: "no_key" | "rate_limited" | "turn_limit" | "bad_request") {
  return Response.json({ mode: "demo", reason }, { status: reason === "bad_request" ? 400 : 503 });
}

function textOf(m: UIMessage): string {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ").trim();
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return demo("no_key");

  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    if (!Array.isArray(body.messages) || body.messages.length === 0) return demo("bad_request");
    messages = body.messages.slice(-30);
  } catch {
    return demo("bad_request");
  }

  const userMessages = messages.filter((m) => m.role === "user");
  if (userMessages.length > MAX_USER_TURNS) return demo("turn_limit");
  if (userMessages.some((m) => textOf(m).length > MAX_MESSAGE_CHARS)) return demo("bad_request");

  const ip = clientIp(req);
  const [perIp, global] = await Promise.all([agentPerIp.limit(ip), agentGlobalDaily.limit("all")]);
  if (!perIp.success || !global.success) return demo("rate_limited");

  // Short summary for a lead email the visitor agrees to. Nothing else is stored.
  const summary = userMessages.map((m) => `- ${textOf(m).slice(0, 200)}`).join("\n");

  try {
    const result = streamText({
      model: anthropic(process.env.SITE_AGENT_MODEL || "claude-haiku-5-5"),
      system: siteAgentPrompt,
      messages: await convertToModelMessages(messages),
      tools: siteAgentTools(summary),
      stopWhen: isStepCount(4),
      maxOutputTokens: 400,
    });
    return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
  } catch (err) {
    console.error("[agent] failed to start stream", err);
    return demo("no_key");
  }
}
