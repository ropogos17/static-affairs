import { loadEnvConfig } from "@next/env";
import { defineConfig } from "@playwright/test";

// Match the Next.js production CLI before Playwright imports the specs.
Object.assign(process.env, { NODE_ENV: process.env.NODE_ENV || "production" });
loadEnvConfig(__dirname, false);

const port = 3100;
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests",
  forbidOnly: Boolean(process.env.CI),
  use: {
    baseURL,
    browserName: "chromium",
  },
  webServer: {
    command: `npm start -- --hostname 127.0.0.1 --port ${port}`,
    url: `${baseURL}/en`,
    reuseExistingServer: false,
  },
});
