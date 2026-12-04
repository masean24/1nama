# Rangkuman audit frontend · 4 Desember 2026

Audit read-only terhadap `web/` di commit `161ff7b` (kode `web/` identik dengan `168ad93`), dibandingkan dengan [HANDOFF-frontend.md](HANDOFF-frontend.md) §5. Tidak ada kode yang diubah selama audit. Trace mesin aturan dijalankan langsung terhadap `web/lib/rules/index.ts`.

Hal yang butuh build produksi, jaringan, atau perangkat fisik ditandai `[tidak dapat diverifikasi lokal]`.

## 1. Kesehatan baseline

| Cek | Hasil |
| --- | --- |
| Posisi commit | `161ff7b`, satu commit di atas `168ad93`. Selisihnya hanya `AGENTS.md`, `plan/HANDOFF-frontend.md`, `plan/README.md`. |
| Working tree | `web/package-lock.json` berubah (kolom `libc` hilang, `peer` bertambah). Efek `npm install` dengan versi npm berbeda. |
| `npm run test` | Lulus, 56/56 uji di 4 file. |
| `npm run lint` | Lulus, 0 error. |
| `npm run typecheck` | **Gagal** di klon bersih: `Cannot find name 'LayoutProps'` di `app/layout.tsx:23` dan `app/(alat)/layout.tsx:9`. Tipe ini dibuat Next di `.next/types`; perlu `next typegen` atau build lebih dulu. |

## 2. Status sisa pekerjaan (§5)

| No | Item | Status | Bukti singkat | Siap sekarang? |
| --- | --- | --- | --- | --- |
| 1 | Draf SPTJM (F5, P0) | Belum | Hanya satu baris di `lib/data/kantor.ts:359`. Aksi "salin" (F5.5) dan lampiran (F5.3) juga belum ada. | Ya |
| 2 | Playwright E2E | Belum | Tidak ada dependency, config, skrip, atau folder e2e. | Ya, butuh `npm install` |
| 3 | Audit axe dan Lighthouse | Belum | Tidak ada skrip atau laporan. | Ya, setelah Playwright |
| 4 | Endpoint kontrak tersisa | Belum | Hanya `GET /v1/kantor` dan `POST /v1/laporan` yang dipakai. Ambang 5 masih tetap di `lib/lapor/model.ts:121`. `zod` terpasang tetapi tidak dipakai. | Parsial |
| 5 | Letak nama (F10, P1) | Belum | Tidak ada komponen atau rute. | Ya |
| 6 | Turnstile asli | Terblokir (K-05) | `LaporWizard.tsx:31` memakai `XXXX.DUMMY.TOKEN.XXXX`, tanpa widget. | Tidak |
| 7 | Data kantor | Parsial | 21 kantor, 0 terverifikasi, 9 simulasi. | Tidak (butuh cek lapangan) |
| 8 | Pindai OCR (F11, P2) | Belum | Tidak ada kode. | Ya, prioritas terendah |
| 9 | Uji ponsel asli | `[tidak dapat diverifikasi lokal]` | Perlu perangkat fisik. | Tidak |

## 3. Selisih dengan handoff

1. Typecheck gagal di klon bersih; belum tercatat.
2. Handoff §3 menulis semua state di `localStorage`. Isian Cek Nama sebenarnya di `sessionStorage` (`stores/cek.ts:65`); progres di `localStorage` dan ikut menyimpan nama.
3. F5 kurang lebih banyak dari SPTJM: aksi salin, lampiran, dan bug isi surat jalur perubahan.
4. `zod` terpasang tetapi tidak dipakai.
5. `web/README.md` masih boilerplate create-next-app.
6. Kolom Ijazah berlabel "Ijazah SMA" saja, padahal sasaran mencakup SD sampai perguruan tinggi.

## 4. Skor kualitas

| Dimensi | Bobot | Skor (1–5) | Catatan |
| --- | --- | --- | --- |
| Functional suitability dan logika nama | 20% | 3 | Engine murni dan teruji, tetapi gelar, "Moh.", dan apostrof salah klasifikasi; surat jalur perubahan terbalik. |
| UI mobile dan diff UI | 20% | 3 | Input 16 px dan 48 px tinggi, diff tidak hanya mengandalkan warna. Tap target 33–40 px, batas input nyaris tak terlihat. |
| Security dan privasi | 15% | 3 | Tidak ada kebocoran nama, analitik, atau sink HTML dari input. Tidak ada security headers, Turnstile masih dummy. |
| Aksesibilitas | 15% | 3 | Skip link, label, `aria-live` ada. Fokus input hilang karena `outline-none`, `aria-label` di `<li>`. |
| Maintainability dan kontrak | 15% | 3 | Struktur rapi. Typecheck rapuh, 4 endpoint belum dipakai, README boilerplate. |
| Performa | 10% | 3 | motion, gsap, dan lenis dimuat global; `peeps.svg` 358 KB di hero. LCP/INP `[tidak dapat diverifikasi lokal]`. |
| SEO teknis | 5% | 2 | Title dan description ada. Tidak ada Open Graph, canonical, robots, sitemap. |

**Total tertimbang: 2,95 / 5 ≈ 59 / 100.**

## 5. Trace skenario nama

| Skenario | Hasil di engine | Status |
| --- | --- | --- |
| `M. Rizky Pratama` vs `Muhammad Rizky Pratama` | `singkatan` | Partial: `Moh. Rizky Pratama` jadi `beda-jauh` dan memicu "pastikan dokumen milikmu". |
| `Dr. Budi Santoso, S.Kom.` vs `Budi Santoso` | `beda-jauh` (`H. Budi Santoso` jadi `huruf`) | Fail: tidak ada penghapusan gelar. |
| `Ma'ruf` vs `Maruf` vs `Ma’ruf` | Semua `huruf` | Partial: apostrof tidak dinormalkan, penjelasan "huruf ke-3 tertulis '" menyesatkan. |
| `"  SITI   AMINAH "` vs `"Siti Aminah"` | `cocok` | Pass |
| `Rachmat` vs `Rahmat` | `huruf`, jalur pembetulan | Pass |
| Nama 60 karakter bergelar di 5 dokumen | Keempat dokumen lain `beda-jauh`, guardrail dan saran LBH menyala | Fail (logika). Tata letak 360 px kemungkinan aman `[tidak dapat diverifikasi lokal]`. |
| `<img src=x onerror=alert(1)>`, kosong, 250 karakter | Di-escape React; kosong ditahan dengan pesan inline; input dipotong ke 60 karakter | Pass |

## 6. Temuan utama

| ID | Kategori | Severity | Lokasi | Ringkasan dan perbaikan |
| --- | --- | --- | --- | --- |
| AUD-01 | Logic | High | `lib/rules/index.ts:91-216` | Gelar dan varian Muhammad jadi `beda-jauh`. Tambah `stripGelar`, kamus varian Muhammad, jenis "gelar" redaksional, dan uji. |
| AUD-02 | Logic | High | `features/cek/Berkas.tsx:155-186` | Surat jalur perubahan meminta nama kembali ke acuan lama; "sesuai Akta Kelahiran" tetap muncul meski acuannya KK/KTP. |
| AUD-03 | Security | High | `features/lapor/LaporWizard.tsx:31, 92` | Token Turnstile dummy juga dikirim ke API sungguhan. Pakai env site key, token uji hanya untuk mock. |
| AUD-04 | A11y | High | `features/cek/CekForm.tsx:59, 113, 162, 168` | `outline-none` menghapus ring fokus; border fokus 2,61:1 dan border diam 1,28:1. |
| AUD-05 | Logic | Medium | `lib/rules/index.ts:91-96`, `features/cek/Diagnosis.tsx:52-55` | Apostrof dianggap salah huruf; nomor posisi ikut menghitung sel gap. |
| AUD-06 | Security | Medium | `next.config.ts` | Tidak ada CSP, Referrer-Policy, Permissions-Policy, frame-ancestors. |
| AUD-07 | UI | Medium | `CekForm.tsx:137, 215`, `Berkas.tsx:86`, `ThemeToggle.tsx:37`, `LaporWizard.tsx:115` | Tap target 33–40 px; teks TabBar 11 px. Naikkan ke minimal 44 px. |
| AUD-08 | A11y | Medium | `features/cek/Diagnosis.tsx:145-171` | Makna baris komparator hanya di `aria-label` pada `<li>`. Ganti dengan teks `sr-only`. |
| AUD-09 | Contract | Medium | `lib/api/kantor.ts`, `lib/lapor/model.ts:121` | `/v1/meta`, `/v1/berkas` belum dipakai; respons tanpa validasi Zod. |
| AUD-10 | Clone residue | Medium | `web/package.json`, `web/README.md` | Ubah skrip menjadi `next typegen && tsc --noEmit`; ganti README boilerplate. |
| AUD-11 | Perf | Low–Medium | `components/motion/Providers.tsx` | gsap dan lenis dimuat di semua rute. Batasi ke Beranda. |
| AUD-12 | SEO | Low | `app/layout.tsx:10-14` | Tambah `metadataBase`, canonical, Open Graph, `robots.ts`, `sitemap.ts` (bergantung K-16). |
| AUD-13 | UI | Low | `CekForm.tsx:38`, `Diagnosis.tsx:162, 288` | Ganti "Ijazah SMA" menjadi "Ijazah terakhir" atau pilihan jenjang. |
| AUD-14 | A11y | Low | `features/cek/Berkas.tsx:79-99` | Tablist tanpa `aria-controls` dan navigasi panah. |

## 7. Urutan kerja yang disarankan

**Fase 1: quick wins dan kebersihan**

1. AUD-10: baseline hijau di klon bersih dulu.
2. Bereskan `package-lock.json` agar working tree bersih.
3. AUD-04 dan AUD-07: perubahan kelas dan token, dampak langsung ke pengguna ponsel.
4. AUD-08 dan AUD-14: perbaikan a11y lokal sebelum audit axe.
5. AUD-06: satu file config yang memperkuat jaminan privasi.

**Fase 2: backlog P0–P1 dan akurasi**

6. AUD-01 dan AUD-05 beserta uji: engine harus stabil sebelum surat bergantung padanya.
7. AUD-02, lalu draf SPTJM (§5-1) dan aksi salin.
8. §5-4 dan AUD-09: `/v1/meta` dan `/v1/berkas` dengan Zod dan fallback mock.
9. §5-5: panel "Letak nama".
10. AUD-13, AUD-12, AUD-11: perapian setelah fitur inti stabil.

**Fase 3: pengujian, optimasi, P2**

11. §5-2: Playwright untuk skenario A/B/C dan uji privasi jaringan.
12. §5-3: axe dan Lighthouse di semua rute, terang dan gelap.
13. §5-6 dan §5-7: Turnstile asli dan verifikasi data kantor, begitu K-05 dan cek lapangan siap.
14. §5-9 lalu §5-8: uji ponsel asli, kemudian OCR.
