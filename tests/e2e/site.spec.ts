import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { routes } from "./routes";

for (const path of routes) {
  test(`${path} loads with one H1 and no axe violations`, async ({ page }) => {
    // Reduced motion: scroll reveals start at opacity 0, which axe reads as low contrast.
    await page.emulateMedia({ reducedMotion: "reduce" });
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

test("unknown URL shows the branded 404", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page isn't here.");
});

test("llms.txt, sitemap and robots are generated", async ({ request }) => {
  const llms = await request.get("/llms.txt");
  expect(await llms.text()).toContain("Customer Support Agent");
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/agents/voice-agent");
  expect(await (await request.get("/robots.txt")).text()).toContain("ClaudeBot");
});

test("agents dropdown opens and closes with Escape", async ({ page }) => {
  await page.goto("/");
  const btn = page.getByRole("button", { name: "Agents" });
  await btn.click();
  await expect(page.locator("#nav-agents")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#nav-agents")).toBeHidden();
});

test("mobile menu opens as a dialog", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
});

test("industry tabs switch with arrow keys", async ({ page }) => {
  await page.goto("/");
  const first = page.getByRole("tab", { name: "E-commerce" });
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Real estate" })).toHaveAttribute("aria-selected", "true");
});

test("FAQ accordion expands", async ({ page }) => {
  await page.goto("/");
  const q = page.locator("#faq summary").first();
  await q.click();
  await expect(page.locator("#faq details").first()).toHaveAttribute("open", "");
});

test("calculator updates the result", async ({ page }) => {
  await page.goto("/pricing#calculator");
  const input = page.getByLabel("Conversations per month", { exact: true });
  await input.fill("3000");
  await expect(page.getByText("Hours saved per month", { exact: true })).toBeVisible();
  await expect(page.locator("dd").filter({ hasText: /^125/ }).first()).toBeVisible();
});

test("site agent falls back to labelled demo mode without an API key", async ({ page }) => {
  await page.goto("/");
  await page.locator("#live-agent").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "What would a support agent cost us?" }).click();
  await expect(page.getByText("Demo mode: scripted example").first()).toBeVisible();
  await expect(page.getByText(/Single Agent plan/).first()).toBeVisible();
});

test("audit form validates, then succeeds and reveals step 2", async ({ page }) => {
  await page.goto("/audit");
  await page.getByRole("button", { name: "Send and pick a time" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await page.locator("#f-company").fill("Example Co");
  await page.getByRole("checkbox", { name: "Customer support" }).check();
  await page.getByRole("button", { name: "Send and pick a time" }).click();
  await expect(page.getByText(/Step 2: pick a time/)).toBeVisible();
});
