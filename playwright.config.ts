import { defineConfig } from '@playwright/test';

export default defineConfig({
  timeout: 60_000,
  retries: 0,
  use: {
    headless: true,
    viewport: { width: 1280, height: 720 }
  },
  testDir: './tests'
});
