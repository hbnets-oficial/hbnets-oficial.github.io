const { defineConfig } = require("@playwright/test");

// HB_TEST_PORT lets several copies of the site be tested at once without one reusing another's server.
const port = Number(process.env.HB_TEST_PORT || 4173);
const origin = `http://127.0.0.1:${port}`;

module.exports = defineConfig({
  testDir: "./tests",
  outputDir: "artifacts/design-system-v2/test-results",
  snapshotPathTemplate: "{testDir}/__snapshots__/{testFilePath}/{arg}{ext}",
  fullyParallel: false,
  workers: 1,
  forbidOnly: true,
  reporter: [
    ["list"],
    ["html", { outputFolder: "artifacts/design-system-v2/playwright-report", open: "never" }]
  ],
  use: {
    baseURL: origin,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "retain-on-failure"
  },
  webServer: {
    command: "node tests/support/static-server.mjs",
    url: origin,
    reuseExistingServer: true,
    timeout: 30000
  }
});
