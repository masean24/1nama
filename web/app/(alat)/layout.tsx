import { TabBar } from "@/components/ui/TabBar";
import { TopBar } from "@/components/ui/TopBar";

/**
 * Rute alat memakai TopBar dan Tab Bar ponsel yang sama. Keduanya hidup di sini agar penanda aktifnya
 * beranimasi antarhalaman alih-alih dipasang ulang.
 */
export default function AlatLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopBar />
      {children}
      <TabBar />
    </>
  );
}
