const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.cjs",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: "http://127.0.0.1:4177",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || "/usr/bin/chromium",
      args: ["--no-sandbox", "--disable-dev-shm-usage"],
    },
  },
  webServer: {
    command: "node scripts/connect-test-server.cjs",
    url: "http://127.0.0.1:4177",
    reuseExistingServer: false,
  },
  reporter: "list",
});
