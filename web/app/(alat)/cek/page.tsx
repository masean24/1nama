import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { CekForm } from "@/features/cek/CekForm";
import { ContohLoader } from "@/features/cek/ContohLoader";

export const metadata: Metadata = { title: "Nama di dokumenmu", alternates: { canonical: "/cek" } };

export default function CekPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        {/* ?contoh=a|b|c mengisi skenario demo; hanya ID, tidak pernah nama */}
        <Suspense>
          <ContohLoader />
        </Suspense>
        <CekForm />
      </main>
    </PageTransition>
  );
}
