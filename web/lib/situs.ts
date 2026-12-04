/*
 * Alamat publik situs untuk metadataBase, canonical, robots, dan sitemap.
 * Domain final belum diputuskan (plan/08-keputusan.md K-16); ubah lewat NEXT_PUBLIC_SITE_URL tanpa menyentuh kode.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://1nama.xevora.me").replace(/\/+$/, "");
export const SITE_NAME = "Satu Nama";
