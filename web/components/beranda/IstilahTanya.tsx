"use client";

import Link from "next/link";
import { useState } from "react";
import { SegLine } from "./SegLine";

type KategoriFaq = "kantor" | "situs";

interface ButirTanya {
  tanya: string;
  jawab: string;
  tautan?: { href: string; label: string };
}

const TAB_FAQ: { id: KategoriFaq; label: string }[] = [
  { id: "kantor", label: "Sebelum ke kantor" },
  { id: "situs", label: "Tentang Satu Nama" },
];

const DAFTAR_TANYA: Record<KategoriFaq, ButirTanya[]> = {
  kantor: [
    {
      tanya: "Beda satu huruf, harus sidang?",
      jawab:
        "Tidak. Salah tulis seperti beda spasi, satu huruf, atau ejaan lama cukup dibetulkan di kantor penerbit tanpa sidang. Sidang Pengadilan Negeri hanya diperlukan bila menambah atau mengganti kata pada nama resmi.",
      tautan: { href: "/tentang#dukcapil", label: "Jalur Dukcapil" },
    },
    {
      tanya: "Ke kantor mana dulu?",
      jawab:
        "Selesaikan dokumen acuan lebih dulu (urutan: Akta Kelahiran, lalu Kartu Keluarga, lalu KTP-el di Dukcapil), baru urus dokumen lain seperti Ijazah dan BPJS Kesehatan agar tidak bolak-balik.",
      tautan: { href: "/peta", label: "Peta Transparansi" },
    },
    {
      tanya: "Bayar berapa?",
      jawab: "Gratis (Rp 0) untuk pengurusan dokumen kependudukan di Dukcapil berdasarkan UU 24/2013 Pasal 79A.",
      tautan: { href: "/tentang#dukcapil", label: "Dasar hukumnya" },
    },
    {
      tanya: "Berkas apa saja yang dibawa?",
      jawab:
        "Umumnya KTP-el asli, Kartu Keluarga asli, Akta Kelahiran asli, dokumen yang berbeda, serta surat permohonan atau SPTJM. Checklist per kantor dan draf surat yang sudah terisi otomatis tersedia di tahap Berkas.",
      tautan: { href: "/cek", label: "Mulai periksa" },
    },
    {
      tanya: "Keburu sebelum tenggat?",
      jawab:
        "Masukkan tanggal tenggat saat memeriksa nama; Satu Nama menghitung perkiraan selesai dalam hari kerja tiap kantor, termasuk libur nasional dan cuti bersama.",
      tautan: { href: "/cek/rute?contoh=a", label: "Lihat contoh tenggat" },
    },
    {
      tanya: "Kalau dimintai uang di loket?",
      jawab:
        "Tolak dengan sopan dan laporkan pengalamanmu secara anonim tanpa nama atau NIK agar indeks transparansi kantor terbarui untuk warga lain.",
      tautan: { href: "/lapor", label: "Lapor tanpa nama" },
    },
  ],
  situs: [
    {
      tanya: "Nama saya dikirim ke mana?",
      jawab: "Tidak ke mana pun. Nama diproses di perangkatmu dan hilang saat tab ditutup. NIK dan nomor KK tidak pernah diminta.",
    },
    {
      tanya: "Ini situs resmi pemerintah?",
      jawab:
        "Bukan. Satu Nama adalah prototipe untuk Techcomfest 2027. Persyaratan bisa berbeda per kantor, jadi selalu konfirmasi ke kantor tujuan.",
    },
    {
      tanya: "Wilayahnya mana saja?",
      jawab: "Lima kota administrasi DKI Jakarta: Pusat, Utara, Barat, Selatan, dan Timur. Kepulauan Seribu belum termasuk.",
    },
    {
      tanya: "Seberapa akurat hasilnya?",
      jawab:
        "Jenis selisih dihitung dengan aturan yang sama untuk semua nama. Untuk beda kata atau nama yang jauh berbeda, kamu diminta memilih atau memastikan dulu. Ini panduan informasi, bukan nasihat hukum.",
    },
    {
      tanya: "Data kantor dari mana?",
      jawab:
        "Alamat dan jam dari situs resmi instansi dan OpenStreetMap, dengan tanggal cek di setiap kartu kantor. Indeks warga berasal dari laporan anonim.",
    },
    {
      tanya: "Perlu daftar atau login?",
      jawab: "Tidak. Semua fitur bisa dipakai tanpa akun.",
    },
  ],
};

const RUJUKAN = [
  "UU 24/2013 Pasal 79A · biaya Rp 0",
  "UU 23/2006 Pasal 52 · perubahan nama",
  "Permendagri 73/2022 · penulisan nama",
];

/* Tanya jawab terpadu: menggabungkan pertanyaan praktis sebelum ke kantor dan tanya jawab seputar Satu Nama dalam dua tab. */
export function IstilahTanya() {
  const [tab, setTab] = useState<KategoriFaq>("kantor");
  const daftar = DAFTAR_TANYA[tab];

  return (
    <section id="tanya-jawab" aria-labelledby="h-faq" className="relative scroll-mt-16 py-16 md:scroll-mt-[72px] md:py-24" data-seg>
      <SegLine />
      <div className="page-gutter page-max grid gap-y-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:gap-y-8">
        <div className="lg:col-start-1 lg:row-start-1">
          <h2 id="h-faq" className="text-section" data-reveal>
            Tanya jawab.
          </h2>
          <p className="mt-3 max-w-[420px] text-[15.5px] leading-[1.6] text-muted md:mt-4 md:text-[17px]" data-reveal>
            Yang sering ditanyakan sebelum ke kantor hingga cara kerja Satu Nama. Dasar hukum setiap jawaban ada di halaman Tentang &amp; Sumber.
          </p>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div
            role="tablist"
            aria-label="Kategori pertanyaan"
            className="mb-4 grid w-full grid-cols-2 gap-1 rounded-full border border-line bg-panel-2 p-1 sm:mb-5 sm:inline-flex sm:w-auto"
          >
            {TAB_FAQ.map((t) => {
              const aktif = tab === t.id;
              return (
                <button
                  key={t.id}
                  id={`tab-faq-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={aktif}
                  aria-controls="panel-faq"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex min-h-11 items-center justify-center rounded-full px-3 text-center text-[13.5px] font-medium transition-colors duration-150 sm:px-4 sm:text-[14px] ${
                    aktif ? "bg-brand-strong text-bg" : "text-muted hover:text-text"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div
            id="panel-faq"
            role="tabpanel"
            aria-labelledby={`tab-faq-${tab}`}
            className="divide-y divide-line border-y border-line"
          >
            {daftar.map((t) => (
              <details key={`${tab}-${t.tanya}`} className="tanya group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 py-3.5 text-[16px] leading-[1.4] font-medium md:min-h-16 md:gap-4 md:py-4 md:text-[18px] [&::-webkit-details-marker]:hidden">
                  {t.tanya}
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-[18px] leading-none text-muted transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="pb-5 pr-2 text-[15px] leading-[1.65] text-muted md:pb-6 md:pr-12 md:text-[16px]">
                  <p>{t.jawab}</p>
                  {t.tautan && (
                    <Link
                      href={t.tautan.href}
                      className="mt-2 inline-flex min-h-11 items-center text-[14.5px] font-medium text-accent-text underline-offset-4 hover:underline md:text-[15px]"
                    >
                      {t.tautan.label} <span aria-hidden="true">&nbsp;→</span>
                    </Link>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>

        <div className="mt-2 max-w-[420px] rounded-card border border-line bg-panel p-5 lg:col-start-1 lg:row-start-2 lg:mt-0 lg:self-start" data-reveal>
          <p className="text-[13px] font-medium text-muted">Dasar hukum yang dipakai</p>
          <ul className="mt-3 space-y-2 text-[15px]">
            {RUJUKAN.map((r) => (
              <li key={r} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                {r}
              </li>
            ))}
          </ul>
          <Link href="/tentang" className="mt-4 inline-flex min-h-11 items-center font-medium text-accent-text underline-offset-4 hover:underline">
            Tentang &amp; Sumber <span aria-hidden="true">&nbsp;→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
