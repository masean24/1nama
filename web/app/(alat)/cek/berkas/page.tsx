import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { Berkas } from "@/features/cek/Berkas";

export const metadata: Metadata = { title: "Berkas & Surat", alternates: { canonical: "/cek/berkas" } };

export default function BerkasPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <Berkas />
        </Suspense>
      </main>
    </PageTransition>
  );
}
