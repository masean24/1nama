import { TopBar } from "@/components/ui/TopBar";

/** Rute alat memakai TopBar yang sama. TopBar hidup di sini agar penanda aktifnya beranimasi antarhalaman. */
export default function AlatLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopBar />
      {children}
    </>
  );
}
