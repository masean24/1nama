# Satu Nama · web

Frontend Satu Nama (Next.js 16, Tailwind 4). Warga mengetik nama dari Akta, KK, KTP-el, Ijazah, dan BPJS; aplikasi menunjukkan huruf yang berbeda, jalur pengurusan, rute kantor, berkas, dan laporan pungli anonim. Nama warga tidak pernah meninggalkan browser.

Aturan proyek ada di [../AGENTS.md](../AGENTS.md). Keadaan terakhir, sisa pekerjaan, dan jebakan yang sudah ditemukan ada di [../plan/HANDOFF-frontend.md](../plan/HANDOFF-frontend.md).

## Menjalankan

```powershell
npm install
npm run dev          # http://localhost:3000
npm run test         # Vitest: mesin aturan dan util
npm run lint
npm run typecheck    # next typegen lalu tsc; aman di klon bersih
npm run build        # build produksi (output standalone untuk Docker)
```

Variabel lingkungan: `NEXT_PUBLIC_API_BASE_URL` di `.env.local` (tidak di-commit). Bila kosong, frontend memakai mock di `lib/api/`. Nilainya ditanam saat build.

## Skrip data

```powershell
npm run rute         # hitung ulang garis jalan antarkantor setelah koordinat berubah
npm run seed         # tulis plan/api/seed-kantor-dki.json untuk backend
npm run peeps        # susun ulang sprite ilustrasi kerumunan
```

## Deploy

`Dockerfile` membangun image standalone (Node 24, port 3000) untuk Coolify. Detailnya di HANDOFF §7.
