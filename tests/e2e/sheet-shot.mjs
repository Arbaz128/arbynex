// Screenshots of the "Ask our agent" sheet (empty and after a demo reply) at desktop and mobile widths.
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "docs/rebuild/screens";
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
for (const [w, h] of [[1440, 900], [375, 812]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(base + "/agents/voice-agent", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Ask our agent" }).click();
  await page.getByText("Try asking").waitFor();
  await page.screenshot({ path: `${out}/sheet-empty-${w}.png` });
  await page.getByRole("button", { name: "What would a support agent cost us?" }).click();
  await page.getByText(/Single Agent plan/).first().waitFor();
  await page.screenshot({ path: `${out}/sheet-reply-${w}.png` });
  await page.getByRole("button", { name: "Show agent log" }).click();
  await page.screenshot({ path: `${out}/sheet-log-${w}.png` });
  const cursor = await page.evaluate(() => getComputedStyle(document.querySelector("button[aria-label='Close agent']")).cursor);
  console.log(`cursor on close button @${w}: ${cursor}`);
  await page.close();
}
await browser.close();
