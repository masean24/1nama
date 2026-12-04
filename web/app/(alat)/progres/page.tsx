import type { Metadata } from "next";
import { PageTransition } from "@/components/motion/PageTransition";
import { ProgresView } from "@/features/progres/ProgresView";

export const metadata: Metadata = { title: "Progres Saya", alternates: { canonical: "/progres" } };

export default function ProgresPage() {
  return (
    <PageTransition>
      <main id="isi" tabIndex={-1} className="page-gutter page-max py-10 outline-none md:py-14">
        <ProgresView />
      </main>
    </PageTransition>
  );
}
