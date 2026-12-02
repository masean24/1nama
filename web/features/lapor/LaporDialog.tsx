"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";
import { LaporWizard } from "./LaporWizard";

/*
 * Lapor sebagai lapisan di atas Rute (Figma 07 · Lapor): bottom sheet di ponsel, modal di desktop.
 * Memakai <dialog> bawaan untuk jebakan fokus dan tombol Esc. URL tidak berubah (plan/02 §2 mengizinkan).
 */

const MQ = "(min-width: 768px)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(MQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export function LaporDialog({ kantorId, onTutup }: { kantorId: string | null; onTutup: () => void }) {
  return <AnimatePresence>{kantorId !== null && <Lapisan key="lapor" kantorId={kantorId} onTutup={onTutup} />}</AnimatePresence>;
}

function Lapisan({ kantorId, onTutup }: { kantorId: string; onTutup: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const judulId = useId();
  const lebar = useSyncExternalStore(subscribe, () => window.matchMedia(MQ).matches, () => true);

  useEffect(() => {
    const d = ref.current;
    const asal = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    d?.showModal();
    return () => {
      html.style.overflow = overflow;
      asal?.focus?.();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={judulId}
      onCancel={(e) => {
        // Esc: tahan penutupan bawaan agar lapisan sempat beranimasi keluar.
        e.preventDefault();
        onTutup();
      }}
      // Browser bisa menutup <dialog> tanpa cancel yang bisa dicegah (close watcher); state tetap ikut.
      onClose={onTutup}
      data-lenis-prevent
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent p-0 text-text backdrop:bg-transparent"
    >
      <motion.div
        className="absolute inset-0 bg-brand-strong/45 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onTutup}
        aria-hidden="true"
      />
      <div className={`pointer-events-none absolute inset-0 flex ${lebar ? "items-center justify-center p-6" : "items-end"}`}>
        <motion.div
          className={
            lebar
              ? "pointer-events-auto max-h-[88dvh] w-[520px] max-w-full overflow-y-auto rounded-[20px] bg-panel p-6 shadow-card"
              : "pointer-events-auto max-h-[92dvh] w-full overflow-y-auto rounded-t-[24px] bg-panel px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3 shadow-card"
          }
          initial={lebar ? { opacity: 0, scale: 0.96, y: 12 } : { y: "100%" }}
          animate={lebar ? { opacity: 1, scale: 1, y: 0 } : { y: 0 }}
          exit={lebar ? { opacity: 0, scale: 0.97, y: 8 } : { y: "100%" }}
          transition={{ type: "spring", visualDuration: 0.38, bounce: 0.12 }}
        >
          {!lebar && <span className="mx-auto mb-4 block h-1 w-10 rounded-full bg-line" aria-hidden="true" />}
          <LaporWizard kantorAwal={kantorId} onTutup={onTutup} judulId={judulId} />
        </motion.div>
      </div>
    </dialog>
  );
}
