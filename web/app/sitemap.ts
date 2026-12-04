import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/situs";

// Hanya halaman yang bermakna tanpa data di perangkat. Diagnosis, rute, berkas, dan progres bergantung pada isian warga.
const RUTE_PUBLIK = ["", "/cek", "/peta", "/lapor", "/tentang"];

export default function sitemap(): MetadataRoute.Sitemap {
  return RUTE_PUBLIK.map((r) => ({ url: `${SITE_URL}${r}`, changeFrequency: "monthly", priority: r === "" ? 1 : 0.6 }));
}
