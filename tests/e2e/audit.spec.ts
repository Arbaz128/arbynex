import { createServer, type Server } from "node:http";
import { expect, test } from "@playwright/test";

/**
 * The app server for e2e runs with N8N_CONTACT_WEBHOOK_URL=http://localhost:3199/contact
 * and N8N_WEBHOOK_TOKEN=e2e-token (see README in docs/rebuild/HANDOVER.md). This mock
 * stands in for n8n so no test lead ever reaches the real sheet.
 */
const received: Record<string, unknown>[] = [];
let server: Server;

test.beforeAll(async () => {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      if (req.url === "/contact" && req.headers["x-n8n-token"] === "e2e-token") {
        received.push(JSON.parse(body));
        res.writeHead(200).end("{}");
      } else res.writeHead(401).end();
    });
  });
  await new Promise<void>((r) => server.listen(3199, r));
});

test.afterAll(() => new Promise<void>((r) => server.close(() => r())));

test("audit form validates, delivers the lead to n8n and reveals step 2", async ({ page }) => {
  await page.goto("/audit");
  await page.getByRole("button", { name: "Send and pick a time" }).click();
  await expect(page.getByText("Please enter your name.")).toBeVisible();
  await expect(page.getByLabel("Name", { exact: true })).toBeFocused();

  await page.getByLabel("Name", { exact: true }).fill("Test Person");
  await page.getByLabel("Work email", { exact: true }).fill("test@example.com");
  await page.locator("#f-company").fill("Example Co");
  await page.getByRole("checkbox", { name: "Customer support" }).check();
  // Custom select: open with the keyboard, move, choose.
  const volume = page.getByRole("combobox", { name: /Monthly volume/ });
  await volume.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(volume).toContainText("100–500 a month");
  await expect(page.getByRole("listbox")).toBeHidden();
  await page.getByRole("button", { name: "Send and pick a time" }).click();

  await expect(page.getByText(/Step 2: pick a time/)).toBeVisible();
  const lead = received.find((l) => l.email === "test@example.com");
  expect(lead).toMatchObject({ name: "Test Person", source: "website-audit-form", company: "Example Co" });
  expect(String(lead?.message)).toContain("Customer support");
  expect(lead?.volume).toBe("100–500 a month");
  expect(lead?.submittedAt).toBeTruthy();
});
