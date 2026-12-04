/*
 * Isi draf surat permohonan dan SPTJM (PRD F5.3, F5.4). Murni: tanpa React dan tanpa API browser.
 * Nama hanya dipakai untuk merender draf di halaman, menyalin ke papan klip, atau mencetak. Tidak dikirim ke mana pun.
 * NIK, tempat/tanggal lahir, dan alamat sengaja dibiarkan titik-titik: Satu Nama tidak pernah memintanya.
 */
import { DOCS, sesuaiAcuan, type DiagnoseOptions, type Diagnosis, type DocId, type OfficeKind, type Step } from "../rules";

export const TITIK = "................................";

export interface BarisIdentitas {
  label: string;
  nilai: string;
}

export interface DrafSurat {
  hal: string;
  kepada: string;
  identitas: BarisIdentitas[];
  isi: string;
  lampiran: string[];
  penanda: string;
}

export interface DrafSptjm {
  judul: string;
  identitas: BarisIdentitas[];
  pernyataan: string[];
  penanda: string;
}

function labelDok(id: DocId): string {
  return DOCS.find((d) => d.id === id)?.label ?? id;
}

function gabung(daftar: string[]): string {
  if (daftar.length <= 1) return daftar.join("");
  return `${daftar.slice(0, -1).join(", ")} dan ${daftar.at(-1)}`;
}

/** Jalur perubahan: warga memilih nama dari dokumen yang beda kata sebagai nama baru. */
export function jalurPerubahan(d: Diagnosis, pilihan: DiagnoseOptions): boolean {
  return d.path === "perubahan" && pilihan.choice === "ubah-acuan";
}

/**
 * Nama yang dituju surat. Pembetulan: nama acuan. Perubahan: nama dari dokumen beda kata yang dipilih warga
 * (sama dengan pilihan "Pakai …" di layar Diagnosis).
 */
export function namaTujuan(d: Diagnosis, pilihan: DiagnoseOptions): string {
  const acuan = d.referenceName ?? "";
  if (!jalurPerubahan(d, pilihan)) return acuan;
  return d.rows.find((r) => r.name && r.kind === "kata")?.name ?? acuan;
}

/** Dokumen di langkah ini yang namanya berbeda dari nama tujuan, beserta tulisan di dokumen itu. */
function tertulisBeda(d: Diagnosis, step: Step, tujuan: string) {
  return d.rows.filter((r) => step.docs.includes(r.doc.id) && r.name && r.name !== tujuan && !sesuaiAcuan(r.kind));
}

function lampiranUntuk(office: OfficeKind, perubahan: boolean): string[] {
  const penetapan = "Salinan penetapan Pengadilan Negeri tentang perubahan nama";
  switch (office) {
    case "pn":
      return ["Fotokopi KTP-el, Kartu Keluarga, dan Akta Kelahiran", "Uraian alasan perubahan nama", "Bukti pendukung pemakaian nama baru"];
    case "sekolah":
      return ["Fotokopi Ijazah yang namanya berbeda", "Fotokopi KTP-el dan Kartu Keluarga", "Fotokopi Akta Kelahiran", ...(perubahan ? [penetapan] : [])];
    case "bpjs":
      return ["Fotokopi KTP-el", "Fotokopi Kartu Keluarga", "Kartu peserta BPJS Kesehatan atau nomor peserta", ...(perubahan ? [penetapan] : [])];
    default:
      return [
        "Fotokopi KTP-el",
        "Fotokopi Kartu Keluarga",
        "Fotokopi Akta Kelahiran",
        perubahan ? penetapan : "Fotokopi dokumen pendukung yang memuat nama benar",
      ];
  }
}

function halUntuk(office: OfficeKind, perubahan: boolean): string {
  if (office === "pn") return "Permohonan penetapan perubahan nama";
  if (office === "sekolah") return perubahan ? "Permohonan surat keterangan perubahan nama pada ijazah" : "Permohonan surat keterangan kesalahan penulisan ijazah";
  if (office === "bpjs") return perubahan ? "Permohonan perubahan nama peserta" : "Permohonan pembetulan nama peserta";
  return perubahan ? "Permohonan pencatatan perubahan nama" : "Permohonan pembetulan nama";
}

/** Draf surat permohonan untuk satu langkah rute. */
export function susunSurat(d: Diagnosis, pilihan: DiagnoseOptions, step: Step, namaKantor: string, kota = "Jakarta", tanggal = ""): DrafSurat {
  const perubahan = jalurPerubahan(d, pilihan);
  const acuan = d.referenceName ?? "";
  const tujuan = namaTujuan(d, pilihan);
  const labelAcuan = d.reference ? labelDok(d.reference) : "dokumen acuan";
  const dokumen = gabung(step.docs.map(labelDok));
  const beda = tertulisBeda(d, step, tujuan);
  const tertulis = beda.length ? ` yang tertulis ${gabung([...new Set(beda.map((r) => r.name))])}` : "";

  let isi: string;
  if (step.office === "pn") {
    isi = `mengajukan permohonan penetapan perubahan nama dari ${acuan} menjadi ${tujuan}, dengan alasan dan bukti sebagaimana terlampir.`;
  } else if (perubahan) {
    isi =
      step.office === "sekolah"
        ? `mengajukan surat keterangan perubahan nama pada ${dokumen}${tertulis} menjadi ${tujuan}, sesuai penetapan Pengadilan Negeri dan dokumen kependudukan yang telah diperbarui.`
        : step.office === "bpjs"
          ? `mengajukan perubahan nama peserta${tertulis} menjadi ${tujuan}, sesuai KTP-el dan Kartu Keluarga yang telah diperbarui.`
          : `mengajukan pencatatan perubahan nama pada ${dokumen} dari ${acuan} menjadi ${tujuan}, berdasarkan penetapan Pengadilan Negeri (salinan terlampir).`;
  } else {
    const hal = halUntuk(step.office, false).replace(/^Permohonan /, "");
    isi = `mengajukan ${hal} pada ${dokumen}${tertulis}, seharusnya ${tujuan} sesuai ${labelAcuan}.`;
  }

  return {
    hal: halUntuk(step.office, perubahan),
    kepada: namaKantor,
    // Pemohon menandatangani dengan nama yang sah saat ini (nama acuan); nama baru baru berlaku setelah penetapan.
    identitas: [
      { label: "Nama", nilai: acuan },
      { label: "NIK", nilai: TITIK },
      { label: "Alamat", nilai: TITIK },
    ],
    isi,
    lampiran: lampiranUntuk(step.office, perubahan),
    penanda: `${kota}, ${tanggal}`,
  };
}

/** Langkah yang butuh SPTJM: pembetulan di Dukcapil (atau MPP yang memuat loket Dukcapil). */
export function perluSptjm(step: Step, d: Diagnosis, pilihan: DiagnoseOptions): boolean {
  return (step.office === "dukcapil" || step.office === "mpp") && !jalurPerubahan(d, pilihan);
}

/**
 * Draf SPTJM kebenaran data (Surat Pernyataan Tanggung Jawab Mutlak), dipakai bila dokumen pendukung kurang.
 * Bentuk akhirnya mengikuti formulir loket Dukcapil; draf ini membantu warga menyiapkan isinya.
 */
export function susunSptjm(d: Diagnosis, step: Step, kota = "Jakarta", tanggal = ""): DrafSptjm {
  const acuan = d.referenceName ?? "";
  const labelAcuan = d.reference ? labelDok(d.reference) : "dokumen acuan";
  const beda = tertulisBeda(d, step, acuan);
  const rincian = beda.length
    ? `Penulisan nama ${gabung(beda.map((r) => `${r.name} pada ${labelDok(r.doc.id)}`))} merupakan kesalahan penulisan.`
    : "Perbedaan penulisan nama pada dokumen saya merupakan kesalahan penulisan.";
  return {
    judul: "Surat Pernyataan Tanggung Jawab Mutlak Kebenaran Data",
    identitas: [
      { label: "Nama", nilai: acuan },
      { label: "NIK", nilai: TITIK },
      { label: "Tempat/tgl lahir", nilai: TITIK },
      { label: "Alamat", nilai: TITIK },
    ],
    pernyataan: [
      `Nama saya yang benar adalah ${acuan}, sesuai ${labelAcuan}.`,
      rincian,
      "Apabila di kemudian hari pernyataan ini tidak benar, saya bersedia diproses sesuai ketentuan peraturan perundang-undangan, dan dokumen yang diterbitkan berdasarkan pernyataan ini dinyatakan tidak berlaku.",
    ],
    penanda: `${kota}, ${tanggal}`,
  };
}

/** Teks polos untuk tombol Salin. */
export function teksSurat(s: DrafSurat): string {
  return [
    `Hal: ${s.hal}`,
    "",
    "Kepada Yth.",
    `Kepala ${s.kepada}`,
    "di tempat",
    "",
    "Dengan hormat, saya yang bertanda tangan di bawah ini:",
    ...s.identitas.map((b) => `${b.label}: ${b.nilai}`),
    "",
    s.isi,
    "",
    "Lampiran:",
    ...s.lampiran.map((l, i) => `${i + 1}. ${l}`),
    "",
    "Demikian permohonan ini saya sampaikan. Atas perhatiannya saya ucapkan terima kasih.",
    "",
    s.penanda,
    "Hormat saya,",
    "",
    "",
    `( ${s.identitas[0]?.nilai ?? ""} )`,
  ].join("\n");
}

export function teksSptjm(s: DrafSptjm): string {
  return [
    s.judul.toUpperCase(),
    "",
    "Yang bertanda tangan di bawah ini:",
    ...s.identitas.map((b) => `${b.label}: ${b.nilai}`),
    "",
    "Dengan ini menyatakan dengan sebenarnya bahwa:",
    ...s.pernyataan.map((p, i) => `${i + 1}. ${p}`),
    "",
    "Demikian pernyataan ini saya buat dengan sadar dan tanpa paksaan dari pihak mana pun.",
    "",
    s.penanda,
    "Yang membuat pernyataan,",
    "(meterai Rp10.000)",
    "",
    `( ${s.identitas[0]?.nilai ?? ""} )`,
    "",
    `Saksi 1: ${TITIK}    Saksi 2: ${TITIK}`,
  ].join("\n");
}
