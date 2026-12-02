import type { ReactNode } from "react";
import { ButtonLink } from "./Button";
import { Chip } from "./Chip";
import { PageHeading } from "./PageHeading";

/** Kerangka layar yang belum dibangun penuh. Menyebut terus terang apa yang menyusul. */
export function Segera({ judul, sub, menyusul, children }: { judul: string; sub: string; menyusul: string[]; children?: ReactNode }) {
  return (
    <div className="max-w-[720px]">
      <Chip tone="simulasi">Sedang dibangun</Chip>
      <PageHeading sub={sub} className="mt-4">
        {judul}
      </PageHeading>
      {children}
      <div className="mt-8 rounded-card border border-dashed border-line p-5">
        <p className="font-medium">Menyusul di layar ini</p>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-muted">
          {menyusul.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
      <ButtonLink href="/cek" variant="primary" className="mt-8">
        Periksa nama
      </ButtonLink>
    </div>
  );
}
