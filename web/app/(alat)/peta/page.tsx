import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTransition } from "@/components/motion/PageTransition";
import { PetaTransparansi } from "@/features/peta/PetaTransparansi";

export const metadata: Metadata = { title: "Peta Transparansi" };

export default function PetaPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="outline-none">
        <Suspense fallback={<div className="h-[calc(100dvh-65px-64px-env(safe-area-inset-bottom))] md:h-[calc(100dvh-73px)]" aria-busy="true" />}>
          <PetaTransparansi />
        </Suspense>
      </main>
    </PageTransition>
  );
}
