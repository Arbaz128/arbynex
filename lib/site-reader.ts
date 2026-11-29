import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * Reads a visitor's public website for the /try demo.
 * Guards: http(s) on default ports only, every hop's DNS answers must be public
 * addresses, manual redirects (max 3), 6s timeout and 1.5 MB cap per page,
 * HTML only, at most 3 pages from the same host.
 */

const MAX_BYTES = 1_500_000;
const MAX_CONTENT_CHARS = 9000;
const UA = "ARBYNEX-demo-reader/1.0 (+https://arbynex.com/try)";

export class ReadError extends Error {
  constructor(public code: "invalid" | "unreachable" | "empty") {
    super(code);
  }
}

export function normaliseUrl(raw: string): URL {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) throw new ReadError("invalid");
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    throw new ReadError("invalid");
  }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw new ReadError("invalid");
  if (url.port && url.port !== "80" && url.port !== "443") throw new ReadError("invalid");
  if (!url.hostname.includes(".") || isIP(url.hostname)) throw new ReadError("invalid");
  return url;
}

function isPrivate(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19))
    );
  }
  const v6 = ip.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivate(v6.slice(7));
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

async function assertPublicHost(host: string) {
  let addrs: { address: string }[];
  try {
    addrs = await lookup(host, { all: true });
  } catch {
    throw new ReadError("unreachable");
  }
  if (addrs.length === 0 || addrs.some((a) => isPrivate(a.address))) throw new ReadError("unreachable");
}

async function fetchHtml(start: URL): Promise<{ url: URL; html: string }> {
  let url = start;
  for (let hop = 0; hop < 4; hop++) {
    await assertPublicHost(url.hostname);
    let res: Response;
    try {
      res = await fetch(url, {
        redirect: "manual",
        headers: { "user-agent": UA, accept: "text/html" },
        signal: AbortSignal.timeout(6000),
      });
    } catch {
      throw new ReadError("unreachable");
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new ReadError("unreachable");
      url = normaliseUrl(new URL(loc, url).toString());
      continue;
    }
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("text/html") || !res.body) throw new ReadError("unreachable");
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
    return { url, html: Buffer.concat(chunks).toString("utf8") };
  }
  throw new ReadError("unreachable");
}

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));

function meta(html: string, name: string): string {
  const m =
    html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${name}["'][^>]*content=["']([^"']*)["']`, "i")) ??
    html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${name}["']`, "i"));
  return m ? decode(m[1]).trim() : "";
}

function textOf(html: string): string {
  return decode(
    html
      .replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/section)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

/** Same-host links that usually hold what customers ask about. */
function usefulLinks(html: string, base: URL): URL[] {
  const want = /(contact|about|service|pricing|price|hours|faq|book|menu|treatment|location)/i;
  const out = new Map<string, URL>();
  for (const m of html.matchAll(/<a[^>]+href=["']([^"'#]+)["']/gi)) {
    try {
      const u = new URL(m[1], base);
      if (u.hostname !== base.hostname || !want.test(u.pathname) || u.pathname === base.pathname) continue;
      u.search = "";
      out.set(u.pathname, u);
    } catch {
      /* ignore bad hrefs */
    }
    if (out.size >= 2) break;
  }
  return [...out.values()];
}

export type SiteContext = { name: string; host: string; content: string };

export async function readSite(raw: string): Promise<SiteContext> {
  const first = await fetchHtml(normaliseUrl(raw));
  const host = first.url.hostname.replace(/^www\./, "");
  const name =
    meta(first.html, "og:site_name") ||
    decode(first.html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "").split(/\s[|\-–·:]\s/)[0].trim() ||
    host;

  const parts = [`Page: ${first.url.pathname || "/"}`, meta(first.html, "description"), textOf(first.html)];
  const extra = await Promise.allSettled(usefulLinks(first.html, first.url).map((u) => fetchHtml(u)));
  for (const r of extra) if (r.status === "fulfilled") parts.push(`\nPage: ${r.value.url.pathname}`, textOf(r.value.html));

  let content = parts.filter(Boolean).join("\n").slice(0, MAX_CONTENT_CHARS);
  // Sites built as JavaScript apps (React/Vite, Lovable, Bolt) send an empty shell.
  // Fall back to a reader that renders the page. The URL was already checked above.
  if (content.replace(/\s/g, "").length < 200) {
    const rendered = await renderedText(first.url);
    if (rendered) content = `Page: ${first.url.pathname || "/"}\n${rendered}`.slice(0, MAX_CONTENT_CHARS);
  }
  if (content.replace(/\s/g, "").length < 200) throw new ReadError("empty");
  return { name: name.slice(0, 80), host, content };
}

/** Text of a JavaScript-rendered page via Jina Reader (free, no key). Null on any failure. */
async function renderedText(url: URL): Promise<string | null> {
  try {
    const res = await fetch(`https://r.jina.ai/${url.href}`, {
      headers: { Accept: "text/plain", "X-Return-Format": "text", "X-No-Cache": "true" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    const text = (await res.text()).slice(0, MAX_CONTENT_CHARS * 2);
    return text.replace(/[ \t\f\v]+/g, " ").replace(/\s*\n\s*/g, "\n").replace(/\n{2,}/g, "\n").trim();
  } catch {
    return null;
  }
}

/* Signing: the context travels with the chat, and the server only trusts it if the signature matches. */

function secret(): string {
  const s = process.env.DEMO_SIGNING_SECRET || process.env.GROQ_API_KEY || process.env.ANTHROPIC_API_KEY || "dev-only";
  return createHash("sha256").update(`arbynex-demo:${s}`).digest("hex");
}

export function signContext(ctx: SiteContext): string {
  return createHmac("sha256", secret()).update(JSON.stringify([ctx.name, ctx.host, ctx.content])).digest("hex");
}

export function verifyContext(ctx: SiteContext, sig: string): boolean {
  const expected = Buffer.from(signContext(ctx), "hex");
  const given = Buffer.from(typeof sig === "string" ? sig : "", "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
