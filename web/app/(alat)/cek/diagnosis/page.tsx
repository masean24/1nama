import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { ContohLoader } from "@/features/cek/ContohLoader";
import { Diagnosis } from "@/features/cek/Diagnosis";

export const metadata: Metadata = { title: "Diagnosis", alternates: { canonical: "/cek/diagnosis" } };

export default function DiagnosisPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <Suspense>
          <ContohLoader />
        </Suspense>
        <Diagnosis />
      </main>
    </PageTransition>
  );
}
