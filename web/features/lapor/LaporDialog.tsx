"use client";

import { Lembar } from "@/components/ui/Lembar";
import { LaporWizard } from "./LaporWizard";

/*
 * Lapor sebagai lapisan di atas Rute, Peta, dan Progres (Figma 07 · Lapor): bottom sheet di ponsel, modal di desktop.
 * URL tidak berubah (plan/02 §2 mengizinkan).
 */
export function LaporDialog({ kantorId, onTutup }: { kantorId: string | null; onTutup: () => void }) {
  return (
    <Lembar buka={kantorId !== null} onTutup={onTutup}>
      {(judulId) => <LaporWizard kantorAwal={kantorId!} onTutup={onTutup} judulId={judulId} />}
    </Lembar>
  );
}
