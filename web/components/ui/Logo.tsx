import Link from "next/link";

/** "SN" di ubin kuning. Logo di header bernama view-transition (anchor) agar tetap diam saat halaman berganti; nama itu hanya boleh ada sekali per halaman. */
export function Logo({ tone = "accent", anchor = true }: { tone?: "accent" | "brand"; anchor?: boolean }) {
  return (
    <Link
      href="/"
      transitionTypes={["nav-back"]}
      className="group inline-flex items-center gap-2.5 rounded-lg font-medium text-text"
      aria-label="Satu Nama, ke beranda"
    >
      <span
        style={anchor ? { viewTransitionName: "logo" } : undefined}
        className={`grid size-8 place-items-center rounded-lg text-[13px] font-semibold transition-transform duration-300 ease-out-soft group-hover:-rotate-6 ${
          tone === "accent" ? "bg-accent text-on-accent" : "bg-brand-strong text-bg"
        }`}
        aria-hidden="true"
      >
        SN
      </span>
      <span className="text-[17px] tracking-[-0.01em] md:text-[20px]">Satu Nama</span>
    </Link>
  );
}
