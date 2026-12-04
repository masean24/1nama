"use client";

import { scrollToTarget } from "@/components/motion/scroll-target";

export function ToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        scrollToTarget(0);
        document.getElementById("isi")?.focus({ preventScroll: true });
      }}
      className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-panel px-4 text-[14px] font-medium text-text hover:border-steel"
    >
      Kembali ke atas <span aria-hidden="true">↑</span>
    </button>
  );
}
