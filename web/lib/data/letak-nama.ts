/*
 * Petunjuk "Di mana letak nama di dokumen ini?" (PRD F2.9 / F10).
 * Bagan disederhanakan: urutan baris mengikuti blanko yang umum dipakai, bukan salinan blanko resmi.
 * Tata letak bisa berbeda menurut tahun terbit; keterangan selalu menyebut patokan teks, bukan posisi piksel.
 */
import type { DocId } from "@/lib/rules";

export type BentukDokumen = "kartu" | "lembar" | "tabel";

export interface BarisBagan {
  /** Teks pendek di bagan; null berarti garis isian tanpa label. */
  label: string | null;
  nama?: true;
}

export interface LetakNama {
  bentuk: BentukDokumen;
  judul: string;
  baris: BarisBagan[];
  keterangan: string;
}

export const LETAK_NAMA: Record<DocId, LetakNama> = {
  akta: {
    bentuk: "lembar",
    judul: "KUTIPAN AKTA KELAHIRAN",
    baris: [{ label: "Nomor akta" }, { label: "…telah lahir:" }, { label: "Nama", nama: true }, { label: "anak ke-…, dari ayah … dan ibu …" }, { label: null }],
    keterangan: "Baris nama ada di tengah lembar, tepat setelah kalimat “telah lahir”. Biasanya ditulis huruf besar.",
  },
  kk: {
    bentuk: "tabel",
    judul: "KARTU KELUARGA",
    baris: [{ label: "No. KK" }, { label: "Kolom “Nama Lengkap”", nama: true }, { label: null }, { label: null }],
    keterangan: "Di tabel anggota keluarga, kolom “Nama Lengkap” pada baris dirimu. Kepala keluarga ada di baris pertama.",
  },
  ktp: {
    bentuk: "kartu",
    judul: "KTP-el",
    baris: [{ label: "NIK" }, { label: "Nama", nama: true }, { label: "Tempat/Tgl Lahir" }, { label: "Alamat" }],
    keterangan: "Baris “Nama”, tepat di bawah NIK.",
  },
  ijazah: {
    bentuk: "lembar",
    judul: "IJAZAH",
    baris: [{ label: "…menyatakan bahwa:" }, { label: "Nama", nama: true }, { label: "Tempat dan tanggal lahir" }, { label: "NISN" }, { label: null }],
    keterangan: "Baris “Nama” di bawah kalimat “menyatakan bahwa”, di atas tempat dan tanggal lahir.",
  },
  bpjs: {
    bentuk: "kartu",
    judul: "Kartu BPJS Kesehatan / KIS",
    baris: [{ label: "Nomor kartu" }, { label: "Nama", nama: true }, { label: "Tanggal lahir" }, { label: "Faskes tingkat 1" }],
    keterangan: "Nama tercetak tepat di bawah nomor kartu. Di aplikasi Mobile JKN, lihat menu kartu peserta.",
  },
};
