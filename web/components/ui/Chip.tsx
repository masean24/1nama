import type { ReactNode } from "react";

export type ChipTone = "ok" | "warn" | "bad" | "court" | "brand" | "neutral" | "simulasi";

const tones: Record<ChipTone, string> = {
  ok: "bg-ok-soft text-ok",
  warn: "bg-warn-soft text-warn",
  bad: "bg-warn-soft text-bad",
  court: "bg-court-soft text-court-text",
  brand: "bg-brand-soft text-text",
  neutral: "bg-panel-2 text-muted",
  simulasi: "border border-dashed border-steel text-muted",
};

/** Warna chip selalu disertai teks; makna tidak pernah hanya lewat warna. */
export function Chip({ tone = "neutral", children, className = "" }: { tone?: ChipTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-medium leading-none whitespace-nowrap ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}
