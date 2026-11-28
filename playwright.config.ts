import { resolve } from "node:path";
import { defineConfig, devices } from "@playwright/test";

// Kept under node_modules, which Git, lint and the Docker image all ignore.
const cache = resolve(process.cwd(), "node_modules/.cache/shop-e2e");
// The test servers and the tests share this folder.
process.env.E2E_DIR = cache;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 2,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  outputDir: `${cache}/results`,
  reporter: [["list"], ["html", { outputFolder: `${cache}/report`, open: "never" }]],
  use: {
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chrome", use: { ...devices["Desktop Chrome"] } },
    { name: "safari", use: { ...devices["Desktop Safari"] } },
    // Safari's engine with an iPhone's screen and touch. Not a real phone.
    { name: "iphone", use: { ...devices["iPhone 13"] } },
  ],
  // Started in this order: the shop needs the key the backend's setup creates.
  // Never reused, so the tests can't run against your own shop by accident.
  webServer: [
    {
      command: "node tests/e2e/stack/start.mjs backend",
      url: "http://localhost:9123/health",
      reuseExistingServer: false,
      timeout: 240_000,
    },
    {
      command: "node tests/e2e/stack/start.mjs shop",
      url: "http://localhost:3100/api/health",
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
