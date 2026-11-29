import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], ...(process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : {}) } }],
  webServer: process.env.PW_NO_SERVER
    ? undefined
    : {
        command: `npm run start -- -p ${PORT}`,
        port: PORT,
        reuseExistingServer: true,
        timeout: 120_000,
        // Isolate tests from real services: no AI keys (chat uses demo mode),
        // no email, and n8n pointed at the mock webhook in tests/e2e/audit.spec.ts.
        env: {
          ANTHROPIC_API_KEY: "",
          GROQ_API_KEY: "",
          RESEND_API_KEY: "",
          N8N_BASE_URL: "",
          N8N_CONTACT_WEBHOOK_URL: "http://localhost:3199/contact",
          N8N_WEBHOOK_TOKEN: "e2e-token",
        },
      },
});
