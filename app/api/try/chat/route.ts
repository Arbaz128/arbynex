import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { missedCallPrompt, sitePrompt } from "@/content/demos";
import { modelOptions, pickModel } from "@/lib/model";
import { agentGlobalDaily, clientIp, demoPerIp } from "@/lib/ratelimit";
import { verifyContext, type SiteContext } from "@/lib/site-reader";

export const maxDuration = 30;

const MAX_USER_TURNS = 10;
const MAX_MESSAGE_CHARS = 500;

type Body = {
  demo?: unknown;
  messages?: UIMessage[];
  ctx?: SiteContext;
  sig?: string;
  tz?: string;
};

const offline = (reason: string, status = 503) => Response.json({ mode: "offline", reason }, { status });

function textOf(m: UIMessage): string {
  return m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ").trim();
}

/** Three open slots over the next two weekdays, in the visitor's time zone. */
function openSlots(tz: string | undefined): string[] {
  let zone = "UTC";
  try {
    if (tz) {
      new Intl.DateTimeFormat("en-US", { timeZone: tz });
      zone = tz;
    }
  } catch {
    /* keep UTC */
  }
  const days: Date[] = [];
  const d = new Date();
  while (days.length < 2) {
    d.setUTCDate(d.getUTCDate() + 1);
    const wd = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: zone }).format(d);
    if (wd !== "Sat" && wd !== "Sun") days.push(new Date(d));
  }
  const day = (x: Date) => new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: zone }).format(x);
  return [`${day(days[0])}, 9:00 AM`, `${day(days[0])}, 2:00 PM`, `${day(days[1])}, 10:00 AM`];
}

export async function POST(req: Request) {
  const model = pickModel();
  if (!model) return offline("no_key");

  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return offline("bad_request", 400);
  }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-24) : [];
  if (messages.length === 0) return offline("bad_request", 400);

  const userMessages = messages.filter((m) => m.role === "user");
  if (userMessages.length > MAX_USER_TURNS) return offline("turn_limit", 429);
  if (userMessages.some((m) => textOf(m).length > MAX_MESSAGE_CHARS)) return offline("bad_request", 400);

  const ip = clientIp(req);
  const [perIp, global] = await Promise.all([demoPerIp.limit(ip), agentGlobalDaily.limit("all")]);
  if (!perIp.success || !global.success) return offline("rate_limited", 429);

  let system: string;
  let tools = {};
  if (body.demo === "missed-call") {
    const slots = openSlots(body.tz);
    system = missedCallPrompt(slots);
    tools = {
      book_visit: tool({
        description: "Book the plumbing visit once you know the problem, urgency and ZIP code and the customer picked a slot.",
        inputSchema: z.object({
          slot: z.enum(slots as [string, ...string[]]),
          problem: z.string().max(120),
          zip: z.string().max(12),
        }),
        execute: async ({ slot, problem }) => ({ booked: true, slot, problem }),
      }),
    };
  } else if (body.demo === "site") {
    const ctx = body.ctx;
    if (!ctx || typeof ctx.content !== "string" || !verifyContext(ctx, body.sig ?? "")) return offline("bad_request", 400);
    system = sitePrompt(ctx.name, ctx.content);
  } else {
    return offline("bad_request", 400);
  }

  try {
    const result = streamText({
      model,
      system,
      messages: await convertToModelMessages(messages),
      tools,
      stopWhen: isStepCount(3),
      ...modelOptions(300),
    });
    return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
  } catch (err) {
    console.error("[try/chat] failed to start stream", err);
    return offline("no_key");
  }
}
