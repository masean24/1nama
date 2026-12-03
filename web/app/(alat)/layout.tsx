import { LangkahAlur } from "@/components/ui/LangkahAlur";
import { TabBar } from "@/components/ui/TabBar";
import { TopBar } from "@/components/ui/TopBar";

/**
 * Rute alat memakai header, penunjuk langkah, dan Tab Bar ponsel yang sama. Semuanya hidup di sini agar
 * penanda aktifnya beranimasi antarhalaman alih-alih dipasang ulang.
 */
export default function AlatLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopBar />
      <LangkahAlur />
      {children}
      <TabBar />
    </>
  );
}
