"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useCek } from "@/stores/cek";
import { SegLine } from "./SegLine";

/*
 * Ajakan akhir. Nama yang diketik disimpan di sessionStorage lewat store (tidak pernah ke URL),
 * lalu pembaca dibawa ke /cek. Kolom ini dan kolom Akta di /cek memakai nama view-transition
 * yang sama ("kolom-akta"), jadi kolom terlihat berpindah ke tempat barunya.
 */
export function CtaPeriksa() {
  const router = useRouter();
  const id = useId();
  const [nama, setNama] = useState("");
  const setName = useCek((s) => s.setName);

  return (
    <section aria-labelledby="h-cta" className="relative bg-panel py-24 md:py-32" data-seg>
      <SegLine />
      <div className="page-gutter page-max grid items-center gap-10 lg:grid-cols-[1fr_440px]">
        <h2 id="h-cta" className="text-section" data-reveal>
          Periksa namamu
          <br />
          sebelum terlambat.
        </h2>
        <form
          data-reveal
          onSubmit={(e) => {
            e.preventDefault();
            if (nama.trim()) setName("akta", nama);
            router.push("/cek", { transitionTypes: ["nav-forward"] });
          }}
        >
          <label htmlFor={id} className="text-[15px] text-muted">
            Nama sesuai Akta Kelahiran
          </label>
          <div
            className="mt-3 flex h-14 items-center rounded-full border border-line bg-bg pl-5 pr-1.5 focus-within:border-steel"
            style={{ viewTransitionName: "kolom-akta" }}
          >
            <input
              id={id}
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="contoh: Nur Hidayah"
              autoComplete="off"
              spellCheck={false}
              maxLength={60}
              className="min-w-0 flex-1 bg-transparent font-mono text-[16px] outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-accent px-5 text-[15px] font-medium text-on-accent transition-transform active:scale-[0.97]"
            >
              Periksa <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="mt-3 text-[13px] text-muted">Gratis, tanpa login. Nama diproses di perangkatmu.</p>
        </form>
      </div>
    </section>
  );
}
