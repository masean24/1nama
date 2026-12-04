import { BerandaScroll } from "@/components/beranda/BerandaScroll";
import { CtaPeriksa } from "@/components/beranda/CtaPeriksa";
import { FeeBand } from "@/components/beranda/FeeBand";
import { Hero } from "@/components/beranda/Hero";
import { LimaDokumen } from "@/components/beranda/LimaDokumen";
import { Marquee } from "@/components/beranda/Marquee";
import { SiteHeader } from "@/components/beranda/SiteHeader";
import { TigaJalan } from "@/components/beranda/TigaJalan";
import { PageTransition } from "@/components/motion/PageTransition";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Footer } from "@/components/ui/Footer";
import { TabBar } from "@/components/ui/TabBar";

export default function Beranda() {
  return (
    <>
      <SmoothScroll />
      <SiteHeader />
      <PageTransition>
        <BerandaScroll>
          <main id="isi" tabIndex={-1} className="outline-none">
            <Hero />
            <Marquee />
            <LimaDokumen />
            <FeeBand />
            <TigaJalan />
            <CtaPeriksa />
          </main>
          <Footer />
        </BerandaScroll>
      </PageTransition>
      <TabBar />
    </>
  );
}
