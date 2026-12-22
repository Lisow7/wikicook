import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
// En local sans accès au téléchargement de Playwright : CHROME_PATH=/chemin/vers/chrome.
const executablePath = process.env.CHROME_PATH || undefined;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    launchOptions: { executablePath },
  },
  // Mobile d'abord : un téléphone, puis un ordinateur.
  projects: [
    { name: "telephone", use: { ...devices["Pixel 7"], launchOptions: { executablePath } } },
    {
      name: "ordinateur",
      use: { ...devices["Desktop Chrome"], launchOptions: { executablePath } },
    },
  ],
  webServer: [
    {
      command: `npm run start -- -p ${PORT}`,
      url: `http://localhost:${PORT}/fr`,
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
    // Faux Discord : reçoit les fils des signalements (DISCORD_WEBHOOK_SIGNALEMENTS en CI).
    {
      command: "node e2e/faux-discord.mjs",
      url: "http://127.0.0.1:3199/",
      reuseExistingServer: !process.env.CI,
      timeout: 10_000,
    },
  ],
});
