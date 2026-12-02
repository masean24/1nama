import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/PageTransition";
import { Segera } from "@/components/ui/Segera";

export const metadata: Metadata = { title: "Progres Saya" };

export default function ProgresPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <Segera
          judul="Pantau progres"
          sub="Tandai langkah yang sudah selesai. Data hanya tersimpan di perangkat ini dan bisa dihapus kapan saja."
          menyusul={["Daftar langkah dari rute dengan status", "Tandai selesai dan tanggalnya", "Hapus semua data perangkat"]}
        />
      </main>
    </PageTransition>
  );
}
