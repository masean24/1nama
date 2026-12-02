import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/PageTransition";
import { Chip } from "@/components/ui/Chip";
import { Segera } from "@/components/ui/Segera";
import { SourceNote } from "@/components/ui/SourceNote";
import { INDEKS_SIMULASI, KOTA, kantorDi } from "@/lib/data/kantor";

export const metadata: Metadata = { title: "Peta Transparansi" };

export default function PetaPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <Segera
          judul="Peta Transparansi"
          sub="Indeks layanan per kantor dari laporan warga: rata-rata lama proses dan persentase warga yang tidak diminta bayar."
          menyusul={["Peta Leaflet dengan pin per kantor di lima kota DKI", "Filter kota dan tampilan daftar", "Indeks dari API setelah kontrak backend siap"]}
        >
          <ul className="mt-8 divide-y divide-line rounded-card border border-line bg-panel">
            {KOTA.flatMap((kota) =>
              (kantorDi(kota.id) ?? [])
                .filter((k) => k.jenis !== "mpp" || kota.id === "jakarta-timur")
                .map((k) => {
                  const ix = INDEKS_SIMULASI[k.id];
                  return (
                    <li key={k.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <span>
                        <span className="block font-medium">{k.nama}</span>
                        <SourceNote sumber={k.sumber} dicekPada={k.dicekPada} className="mt-1" />
                      </span>
                      {ix && ix.laporan >= 5 ? (
                        <span className="flex items-center gap-2 text-[14px]">
                          <Chip tone="ok">{ix.tanpaBayarPersen}% tidak diminta bayar</Chip>
                          <Chip tone="neutral">{ix.rataHari.toLocaleString("id-ID")} hari</Chip>
                          <Chip tone="simulasi">Data simulasi</Chip>
                        </span>
                      ) : (
                        <Chip tone="neutral">Kurang data (&lt; 5 laporan)</Chip>
                      )}
                    </li>
                  );
                }),
            )}
          </ul>
          <p className="mt-3 text-[13px] text-muted">Jakarta Pusat, Utara, dan Barat belum punya data kantor terverifikasi.</p>
        </Segera>
      </main>
    </PageTransition>
  );
}
