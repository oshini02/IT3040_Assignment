/** @type {import('@playwright/test').PlaywrightTestConfig} */
module.exports = {
  testDir: './tests',
  timeout: 5 * 60 * 1000,
  retries: 0,
  workers: 1,
  use: {
    headless: true
  }
};
