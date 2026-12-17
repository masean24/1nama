import { describe, expect, it } from "vitest";
import { kotakKartu, regangKontras } from "./potong";

/** Gambar luminans sintetis: latar gelap dengan persegi terang. */
function gambar(w: number, h: number, latar: number, persegi?: { x: number; y: number; w: number; h: number; nilai: number }) {
  const lum = new Uint8ClampedArray(w * h).fill(latar);
  if (persegi) {
    for (let y = persegi.y; y < persegi.y + persegi.h; y++) for (let x = persegi.x; x < persegi.x + persegi.w; x++) lum[y * w + x] = persegi.nilai;
  }
  return lum;
}

describe("kotak kartu di foto", () => {
  it("menemukan kartu terang berbentuk KTP di atas latar gelap", () => {
    // Seperti foto KTP di tangan: kartu ±20% gambar, rasio ±1,55.
    const lum = gambar(100, 200, 20, { x: 10, y: 80, w: 80, h: 52, nilai: 200 });
    expect(kotakKartu(lum, 100, 200)).toEqual({ left: 10, top: 80, width: 80, height: 52 });
  });

  it("kartu tegak (diputar 90°) juga diterima", () => {
    const lum = gambar(200, 100, 20, { x: 80, y: 10, w: 52, h: 80, nilai: 200 });
    expect(kotakKartu(lum, 200, 100)).toEqual({ left: 80, top: 10, width: 52, height: 80 });
  });

  it("tidak memotong bila seluruh gambar terang (pindaian atau tangkapan layar dokumen)", () => {
    expect(kotakKartu(gambar(100, 60, 220), 100, 60)).toBeNull();
  });

  it("tidak memotong pita terang yang bukan bentuk kartu (kop KK)", () => {
    // Kop KK terang selebar gambar dan pendek: rasio jauh di atas kartu, jadi tabel di bawahnya tidak boleh terpotong.
    expect(kotakKartu(gambar(100, 60, 60, { x: 0, y: 0, w: 100, h: 20, nilai: 220 }), 100, 60)).toBeNull();
  });

  it("tidak memotong bila tidak ada area terang", () => {
    expect(kotakKartu(gambar(100, 200, 30), 100, 200)).toBeNull();
  });

  it("tidak memotong bintik terang yang terlalu kecil", () => {
    expect(kotakKartu(gambar(100, 200, 20, { x: 40, y: 90, w: 12, h: 8, nilai: 230 }), 100, 200)).toBeNull();
  });
});

describe("regang kontras", () => {
  it("merentangkan rentang luminans ke 0–255", () => {
    const lum = new Uint8ClampedArray([50, 60, 70, 80, 90, 100]);
    const hasil = regangKontras(lum);
    expect(hasil[0]).toBe(0);
    expect(hasil[5]).toBe(255);
    expect(hasil[2]).toBeGreaterThan(70);
  });

  it("gambar rata tidak berubah", () => {
    expect([...regangKontras(new Uint8ClampedArray([120, 120, 120]))]).toEqual([120, 120, 120]);
  });
});
