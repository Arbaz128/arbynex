// Full-page screenshots of every route at 375/768/1280/1440 into docs/rebuild/screens/.
// Usage: node tests/e2e/screens.mjs [baseUrl] [routeFilter]
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3100";
const filter = process.argv[3];
const widths = (process.env.WIDTHS ?? "375,768,1280,1440").split(",").map(Number);
const routes = ["/", "/agents", "/agents/customer-support-agent", "/agents/data-reporting-agent", "/pricing", "/audit", "/work", "/work/zero-touch-hosting", "/saas", "/about", "/privacy", "/nope"].filter(
  (r) => !filter || r.includes(filter),
);

mkdirSync("docs/rebuild/screens", { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, reducedMotion: "reduce" });
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: "networkidle" });
    // Trigger lazy islands, then return to top.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 700) {
        window.scrollTo(0, y);
        await new Promise((res) => setTimeout(res, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(500);
    const name = (r === "/" ? "home" : r.slice(1).replace(/[/?=]/g, "_")) + `-${w}.png`;
    await page.screenshot({ path: `docs/rebuild/screens/${name}`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) console.log(`OVERFLOW ${overflow}px on ${r} @ ${w}`);
  }
  await page.close();
}
await browser.close();
console.log("screens done");
