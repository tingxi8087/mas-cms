import { defineConfig } from "@playwright/test";
process.env.NO_PROXY = [process.env.NO_PROXY, "127.0.0.1", "localhost"].filter(Boolean).join(",");
const port = Number(process.env.MAS_CMS_TEST_PORT || 8781);
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: { baseURL, viewport: { width: 1440, height: 900 }, screenshot: "only-on-failure", trace: "retain-on-failure" },
  webServer: { command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`, url: baseURL, env: { MAS_CMS_TEST_PORT: String(port) }, reuseExistingServer: false },
});
