// Manual check against a server with real keys: one live question in the sheet, plus home hero.
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const out = "docs/rebuild/screens";
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.screenshot({ path: `${out}/live-home-top.png` });
await page.getByRole("button", { name: "Ask our agent" }).click();
const input = page.locator("#agent-input-sheet");
await input.click();
await input.fill("We are a dental clinic missing calls after 6pm. What would you build?");
await page.screenshot({ path: `${out}/live-focus.png` });
await page.getByRole("button", { name: "Send" }).click();
await page.getByText(/^Agent · \d/).first().waitFor({ timeout: 60000 });
await page.waitForTimeout(6000);
await page.getByRole("button", { name: "Show agent log" }).click();
await page.screenshot({ path: `${out}/live-reply.png` });
console.log("demo label visible:", await page.getByText("Demo mode: scripted example").count());
await browser.close();
