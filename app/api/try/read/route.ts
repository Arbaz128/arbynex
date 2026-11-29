import { clientIp, demoFetchPerIp } from "@/lib/ratelimit";
import { ReadError, readSite, signContext } from "@/lib/site-reader";

export const maxDuration = 30;

/** Reads a public website for the /try demo and returns a signed context. */
export async function POST(req: Request) {
  let url = "";
  try {
    const body = (await req.json()) as { url?: unknown };
    url = typeof body.url === "string" ? body.url : "";
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const limit = await demoFetchPerIp.limit(clientIp(req));
  if (!limit.success) return Response.json({ error: "limited" }, { status: 429 });

  try {
    const ctx = await readSite(url);
    return Response.json({ ctx, sig: signContext(ctx) });
  } catch (err) {
    const code = err instanceof ReadError ? err.code : "unreachable";
    if (!(err instanceof ReadError)) console.error("[try/read] failed", err);
    return Response.json({ error: code }, { status: 422 });
  }
}
