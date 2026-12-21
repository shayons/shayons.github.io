import { defineConfig, devices } from "@playwright/test";

// Set E2E_PORT to test one checkout while another one is using the default port.
const PORT = process.env.E2E_PORT ?? "4321";
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: BASE_URL },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      // Safari has scroll timelines but not scroll triggers, so the site falls back to
      // scroll-linked reveals there. This project runs the motion tests down that path.
      name: "chromium-without-triggers",
      testMatch: /motion\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        launchOptions: { args: ["--disable-blink-features=TimelineTrigger"] },
      },
    },
  ],
  webServer: {
    // Astro 7 backgrounds `astro preview` when it detects an AI agent; --ignore-lock keeps a
    // one-off server in the foreground for Playwright (withastro/astro#17903).
    command: `npm run preview -- --port ${PORT} --ignore-lock`,
    url: `${BASE_URL}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
