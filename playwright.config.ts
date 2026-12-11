import { defineConfig } from "@playwright/test";
import deployment from "./data/deployment.json";

const port = 4174;
const baseURL = `http://127.0.0.1:${port}${deployment.basePath}/`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  use: { baseURL, browserName: "chromium" },
  webServer: {
    command: "node scripts/serve.mjs",
    url: baseURL,
    env: { PREVIEW_PORT: String(port) },
  },
  reporter: "list",
});
