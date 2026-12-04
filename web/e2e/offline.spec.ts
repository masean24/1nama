import { expect, test } from "@playwright/test";
import { periksaSkenario } from "./bantu";

test("ubin peta gagal: daftar langkah tetap tampil dan ada pesan pengganti", async ({ page }) => {
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort("internetdisconnected"));
  await periksaSkenario(page, "a");
  await page.goto("/cek/rute");
  await expect(page.getByText("Langkah 1 · Dukcapil")).toBeVisible();
  await expect(page.getByText("Langkah 2 · Sekolah / Sudin Pendidikan")).toBeVisible();
  await expect(page.getByText(/Peta tidak bisa dimuat/)).toBeVisible();
});

test("ubin peta gagal di Peta Transparansi: daftar kantor tetap bisa dipilih", async ({ page }) => {
  await page.route("https://tile.openstreetmap.org/**", (r) => r.abort("internetdisconnected"));
  await page.goto("/peta");
  await expect(page.getByText(/Peta tidak bisa dimuat/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Sudin Dukcapil Jakarta Timur/ }).first()).toBeAttached();
});
