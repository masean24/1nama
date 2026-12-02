import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/PageTransition";
import { PageHeading } from "@/components/ui/PageHeading";

export const metadata: Metadata = { title: "Tentang & Sumber" };

const BAGIAN = [
  {
    id: "dukcapil",
    judul: "Jalur Dukcapil",
    isi: "Kesalahan tulis seperti beda spasi, ejaan lama, singkatan, atau salah huruf cukup dibetulkan di Sudin Dukcapil tanpa sidang. Urutannya Akta, lalu KK, lalu KTP-el, karena KTP-el dicetak dari data KK. Layanan dokumen kependudukan tidak dipungut biaya (UU 24/2013 Pasal 79A).",
  },
  {
    id: "sekolah",
    judul: "Jalur sekolah",
    isi: "Ijazah yang sudah terbit tidak dicoret atau diganti. Sekolah asal atau Sudin Pendidikan menerbitkan surat keterangan kesalahan penulisan.",
  },
  {
    id: "pengadilan",
    judul: "Jalur Pengadilan Negeri",
    isi: "Menambah atau mengganti kata pada nama adalah perubahan nama dan perlu penetapan Pengadilan Negeri. Setelah penetapan, perubahan dilaporkan ke Dukcapil paling lambat 30 hari (UU 23/2006 Pasal 52).",
  },
  {
    id: "aturan",
    judul: "Aturan penulisan nama",
    isi: "Permendagri 73/2022: paling sedikit dua kata, paling banyak 60 huruf termasuk spasi, tidak disingkat, tanpa angka dan tanda baca. Berlaku untuk pencatatan baru; dokumen lama tetap sah.",
  },
  {
    id: "metodologi",
    judul: "Metodologi",
    isi: "Diagnosis berbasis aturan yang bisa diaudit baris per baris, berjalan di browser. Ini panduan persiapan, bukan nasihat hukum; keputusan akhir ada pada petugas instansi.",
  },
  {
    id: "privasi",
    judul: "Privasi",
    isi: "Nama yang kamu ketik tidak pernah meninggalkan perangkat: tidak dikirim ke server, tidak masuk URL, dan hilang saat tab ditutup. Laporan pungli dikirim tanpa nama.",
  },
];

export default function TentangPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <PageHeading sub="Satu Nama adalah prototipe Techcomfest 2027 untuk SDG 16. Bukan situs resmi pemerintah.">Tentang &amp; sumber</PageHeading>
        <div className="mt-10 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {BAGIAN.map((b) => (
            <section key={b.id} id={b.id} aria-labelledby={`h-${b.id}`} className="scroll-mt-28 border-t border-line pt-6">
              <h2 id={`h-${b.id}`} className="text-[22px] tracking-[-0.01em]">
                {b.judul}
              </h2>
              <p className="mt-3 text-[16px] leading-[1.65] text-muted">{b.isi}</p>
            </section>
          ))}
        </div>
      </main>
    </PageTransition>
  );
}
