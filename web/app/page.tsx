import { BerandaScroll } from "@/components/beranda/BerandaScroll";
import { CobaSendiri } from "@/components/beranda/CobaSendiri";
import { CtaPeriksa } from "@/components/beranda/CtaPeriksa";
import { EmpatLangkah } from "@/components/beranda/EmpatLangkah";
import { Cerita } from "@/components/beranda/Cerita";
import { IndeksBagian } from "@/components/beranda/IndeksBagian";
import { IstilahTanya } from "@/components/beranda/IstilahTanya";
import { KartuDemoAlur } from "@/components/beranda/KartuDemoAlur";
import { SiteHeader } from "@/components/beranda/SiteHeader";
import { SkalaMasalah } from "@/components/beranda/SkalaMasalah";
import { PageTransition } from "@/components/motion/PageTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Footer } from "@/components/ui/Footer";
import { TabBar } from "@/components/ui/TabBar";

/*
 * Susunan Beranda:
 * cerita menempel (hero → peta → dokumen → rute → biaya) → demo interaktif → coba sendiri → empat langkah → tanya jawab terpadu → ajakan.
 */
export default function Beranda() {
  return (
    <>
      <SmoothScroll />
      <SiteHeader />
      <PageTransition>
        <BerandaScroll>
          <main id="isi" tabIndex={-1} className="outline-none">
            <Cerita />
            <SkalaMasalah />
            <KartuDemoAlur />
            <CobaSendiri />
            <EmpatLangkah />
            <IstilahTanya />
            <CtaPeriksa />
          </main>
          <Footer />
        </BerandaScroll>
      </PageTransition>
      <IndeksBagian />
      <TabBar />
    </>
  );
}
