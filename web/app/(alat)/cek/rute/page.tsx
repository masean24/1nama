import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { ContohLoader } from "@/features/cek/ContohLoader";
import { Rute } from "@/features/cek/Rute";

export const metadata: Metadata = { title: "Rute & Peta" };

export default function RutePage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <Suspense>
          <ContohLoader />
        </Suspense>
        <Rute />
      </main>
    </PageTransition>
  );
}
