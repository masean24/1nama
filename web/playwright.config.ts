import { defineConfig, devices } from "@playwright/test";

/*
 * E2E Satu Nama (plan/07-roadmap-dan-dod.md §4).
 * Menguji build produksi (CSP aktif) di port 3100 supaya tidak bentrok dengan `npm run dev`.
 * Memakai Microsoft Edge bawaan Windows (channel msedge); di CI ganti ke chromium lewat PW_CHANNEL=chromium.
 * API tidak diisi (NEXT_PUBLIC_API_BASE_URL kosong) sehingga klien memakai mock lokal.
 */
const PORT = 3100;
const channel = process.env.PW_CHANNEL ?? "msedge";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never", outputFolder: "playwright-report" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "id-ID",
    timezoneId: "Asia/Jakarta",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: channel === "chromium" ? undefined : channel } },
    {
      name: "ponsel",
      use: { ...devices["Pixel 7"], channel: channel === "chromium" ? undefined : channel },
      grep: /@ponsel/,
    },
  ],
  webServer: {
    command: `npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: { NEXT_PUBLIC_API_BASE_URL: "" },
  },
});
