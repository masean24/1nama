import { expect, test } from "@playwright/test";

const KUNCI = "satunama:v1:tema";

test("tema gelap tersimpan dipasang sebelum isi halaman (tanpa kedip)", async ({ page }) => {
  await page.addInitScript(([k]) => localStorage.setItem(k, "gelap"), [KUNCI]);
  // Catat data-tema saat <body> pertama kali ada, sebelum React berjalan.
  await page.addInitScript(() => {
    new MutationObserver((_, obs) => {
      if (document.body) {
        (window as unknown as { temaAwal: string | null }).temaAwal = document.documentElement.getAttribute("data-tema");
        obs.disconnect();
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/cek");
  expect(await page.evaluate(() => (window as unknown as { temaAwal: string | null }).temaAwal)).toBe("gelap");
});

test("tanpa pilihan tersimpan, situs terbuka terang walau sistem memakai mode gelap", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-tema", "terang");
  expect(await page.locator('meta[name="theme-color"][data-tema-aktif]').getAttribute("content")).toBe("#f7fbfd");
});

test("pilihan tema bertahan antarhalaman dan setelah muat ulang", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-tema", "terang");

  const tombol = page.getByRole("button", { name: "Ganti ke mode gelap" }).first();
  await tombol.click();
  await expect(html).toHaveAttribute("data-tema", "gelap");

  await page.getByRole("link", { name: "Peta" }).first().click();
  await expect(page).toHaveURL(/\/peta$/);
  await expect(html).toHaveAttribute("data-tema", "gelap");

  await page.goto("/tentang");
  await expect(html).toHaveAttribute("data-tema", "gelap");
  expect(await page.evaluate((k) => localStorage.getItem(k), KUNCI)).toBe("gelap");
});
