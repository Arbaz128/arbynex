import { expect, test } from "@playwright/test";

const theme = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.dataset.theme);
const stored = (page: import("@playwright/test").Page) => page.evaluate(() => localStorage.getItem("arbynex-theme"));

test("follows the device setting by default", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await theme(page)).toBe("dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(() => theme(page)).toBe("light");
});

test("header toggle switches theme, persists, and returns to system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect.poll(() => theme(page)).toBe("light");
  expect(await stored(page)).toBe("light");
  await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();

  // Applied before paint on reload: the attribute is set when the DOM is first available.
  await page.reload({ waitUntil: "domcontentloaded" });
  expect(await theme(page)).toBe("light");

  // Back to dark matches the device, so the choice returns to "system".
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect.poll(() => theme(page)).toBe("dark");
  expect(await stored(page)).toBeNull();
});

test("footer offers light, dark and system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const group = page.getByRole("group", { name: "Theme" });
  await expect(group.getByRole("radio", { name: "System" })).toBeChecked();
  await group.getByText("Dark").click();
  await expect.poll(() => theme(page)).toBe("dark");
  await expect(group.getByRole("radio", { name: "Dark" })).toBeChecked();
  await group.getByText("System").click();
  await expect.poll(() => theme(page)).toBe("light");
  expect(await stored(page)).toBeNull();
});

test("internal /admin stays dark", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/admin");
  expect(await theme(page)).toBe("dark");
});

test("old /demo redirects to /try", async ({ page }) => {
  await page.goto("/demo");
  await expect(page).toHaveURL(/\/try$/);
});
