# 06 · Agen dan skill

Cara tim bekerja dengan agen AI di proyek ini. Tujuannya agar agen mempercepat kerja tanpa melanggar privasi, kontrak, atau kepemilikan.

## 1. Lapisan aturan

| Lapisan | File | Isi |
| --- | --- | --- |
| Aturan proyek | [`AGENTS.md`](../AGENTS.md) | Status, kepemilikan, aturan yang tidak boleh dilanggar, konvensi, perintah. Dibaca oleh alat yang mendukung `AGENTS.md` |
| Jembatan Claude Code | [`CLAUDE.md`](../CLAUDE.md) | Satu baris `@AGENTS.md` agar Claude Code memuat aturan yang sama tanpa salinan ganda |
| Subagen | [`.claude/agents/*.md`](../.claude/agents/) | Peran khusus dengan instruksi dan batas alat sendiri |
| Perencanaan | `plan/` | Sumber kebenaran untuk apa yang dibangun |

Bila `AGENTS.md` dan dokumen `plan/` berbeda, `plan/` yang berlaku dan `AGENTS.md` diperbaiki.

## 2. Subagen proyek

| Subagen | Peran | Menulis kode? | Kapan dipakai |
| --- | --- | --- | --- |
| [`figma-to-component`](../.claude/agents/figma-to-component.md) | Membangun komponen atau bagian layar dari Figma teman | Ya, di `web/` | Setiap tiket UI |
| [`rules-engine`](../.claude/agents/rules-engine.md) | Port dan perawatan mesin aturan, uji lebih dulu | Ya, di `web/lib/rules/` | Port awal, R1–R5, bug klasifikasi |
| [`api-contract`](../.claude/agents/api-contract.md) | Zod, klien API, mock MSW, audit pemakaian kontrak, usulan perubahan kontrak | Ya, di `web/lib/api/` dan `web/mocks/` | Saat kontrak berubah atau sebelum integrasi |
| [`privacy-guard`](../.claude/agents/privacy-guard.md) | Audit kebocoran data pribadi | Tidak | Sebelum menggabungkan perubahan yang menyentuh form, API, penyimpanan, OCR, geolokasi |
| [`a11y-qa`](../.claude/agents/a11y-qa.md) | Uji WCAG, tema, responsif, gerak | Tidak | Sebelum layar diklaim selesai |
| [`copy-id`](../.claude/agents/copy-id.md) | Penyuntingan teks UI Indonesia dan klaim regulasi | Tidak | Saat teks UI, galat, atau draf surat berubah |

Alur satu tiket layar:

```
figma-to-component  →  rules-engine (bila logika berubah)  →  api-contract (bila data API dipakai)
        ↓
privacy-guard  +  a11y-qa  +  copy-id   (bisa paralel, semuanya hanya membaca)
        ↓
perbaiki temuan  →  bukti DoD (07 §3)  →  tinjauan manusia
```

Tidak ada subagen untuk backend. Backend milik teman backend; agen hanya boleh mengusulkan perubahan kontrak.

## 3. Skill yang dipakai per fase

Skill di bawah sudah terpasang di lingkungan Claude Code pemilik proyek. Anggota tim lain yang memakai agen berbeda cukup mengikuti isinya sebagai daftar periksa.

| Fase | Skill | Untuk apa |
| --- | --- | --- |
| Perencanaan | `mattpocock-skills:domain-modeling` | Merawat glosarium istilah ([03 §10](03-arsitektur-frontend.md#10-glosarium)) bila istilah baru muncul |
| Perencanaan | `mattpocock-skills:grilling` | Menguji rencana dengan pertanyaan sulit sebelum keputusan K-xx ditutup |
| Scaffold | `frontend-design:frontend-design`, `ui-ux-pro-max:ui-ux-pro-max` | Pedoman stack Next.js + Tailwind dan aksesibilitas saat menyiapkan token dan komponen dasar |
| Membangun UI | `design-taste-frontend` | Beranda dan halaman publik: periksa hasil dengan inspektur browser dan screenshot di tiga lebar. Untuk layar alat, pakai mode app-screen skill ini |
| Membangun UI | `emil-design-eng` | Kehalusan detail komponen (fokus, hover, keadaan tekan) |
| Membangun UI | `mobile-native` | Bottom sheet kartu kantor, 100vh, zoom input, tap highlight di ponsel |
| Gerak | `animate`, `motion` | Timeline hero, odometer, struk, reveal; API `motion/react` |
| Gerak | `animation-performance`, `improve-animations` | Menjaga 60 fps dan mengaudit seluruh gerak sebelum selesai |
| Logika | `test-driven-development` atau `mattpocock-skills:tdd` | Wajib untuk `web/lib/rules/` dan util tanggal/hari kerja |
| Debug | `systematic-debugging` | Setiap bug atau uji gagal, sebelum mengusulkan perbaikan |
| Uji ketahanan | `break-ui` | Nama sangat panjang, satu huruf, karakter non-Latin, 0 laporan, kantor tanpa SLA |
| Selesai | `verification-before-completion` | Sebelum menyatakan selesai: jalankan uji dan tunjukkan keluarannya |
| Tinjauan | `code-review`, `security-review`, `simplify` | Tinjauan diff sebelum digabung |
| Teks | `humanizer:humanizer` | Merapikan dokumen `plan/` dan `docs/` agar tidak terbaca seperti tulisan mesin |
| Figma | Alat Figma MCP `get_metadata`, `get_design_context`, `get_screenshot`, `get_variable_defs`, `get_motion_context` | **Baca saja** dari file teman |

Skill yang sengaja tidak dipakai: skill gaya ilustrasi/3D (Blender, pixel art, dan sejenisnya), karena desain sudah final di Figma teman.

## 4. Aturan bekerja dengan agen

1. **Lakukan persis yang diminta.** "Pelajari" atau "rencanakan" berarti dokumen, bukan kode. "Setuju dengan desain" berarti desain dipakai, bukan dibangun ulang saat itu juga. Bila ragu, tanya satu kalimat.
2. **Satu tiket, satu subagen penulis.** Dua agen tidak menulis berkas yang sama bersamaan.
3. **Bukti sebelum klaim.** Setiap "sudah selesai" disertai keluaran uji, hasil axe, atau tangkapan layar.
4. **Figma teman hanya dibaca.** Tidak ada `use_figma` yang mengubah node di file `5kuTiCuo1HG480PyeLBsvw`.
5. **Tidak ada data pribadi nyata di prompt, uji, atau fixture.** Pakai nama contoh dari skenario demo (Nur Hidayah, Dewi Lestari, Muhammad Hidayat, Muhammad Rizki).
6. **Rahasia tidak masuk repositori.** Kunci Turnstile rahasia dan kredensial backend hanya di env server backend.
