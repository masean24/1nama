"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { SmoothScroll } from "./SmoothScroll";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", visualDuration: 0.45, bounce: 0.15 }}>
      <SmoothScroll />
      {children}
    </MotionConfig>
  );
}
