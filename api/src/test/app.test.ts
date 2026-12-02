import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../app.js";
import type { AppConfig } from "../config.js";
import { createDbConnection, type DbConnection } from "../db/client.js";
import { ensureSchema } from "../db/migrate.js";
import { kantor, laporan, rateLimit } from "../db/schema.js";
import { runSeed } from "../db/seed.js";

const TEST_CONFIG: AppConfig = {
  nodeEnv: "test",
  port: 8080,
  databaseUrl: "pglite://:memory:",
  turnstileSecretKey: "1x0000000000000000000000000000000AA",
  corsOrigins: ["http://localhost:3000", "https://*-satunama.vercel.app"],
  rateLimitSalt: "test-salt-rahasia",
  trustedIpHeader: "cf-connecting-ip",
  indeksMinLaporan: 5,
  indeksAmbangBebasPungli: 90,
  dataDicekPada: "2026-11-30",
};

const FIXED_NOW = new Date("2026-12-02T14:30:00Z"); // 21:30:00 WIB

describe("Satu Nama API integration", () => {
  let conn: DbConnection;
  let logs: string[];
  let turnstileResult: boolean;

  beforeEach(async () => {
    conn = await createDbConnection("pglite://:memory:");
    await ensureSchema(conn);
    await runSeed(conn.db);
    logs = [];
    turnstileResult = true;
  });

  afterEach(async () => {
    await conn.close();
  });

  function makeApp() {
    return createApp({
      db: conn.db,
      config: TEST_CONFIG,
      verifyTurnstile: async () => turnstileResult,
      now: () => FIXED_NOW,
      log: (line) => logs.push(line),
    });
  }

  it("GET /healthz mengembalikan ok: true", async () => {
    const app = makeApp();
    const res = await app.request("/healthz");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("GET /v1/meta mengembalikan konfigurasi dan penanda simulasi", async () => {
    const app = makeApp();
    const res = await app.request("/v1/meta");
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=300, stale-while-revalidate=600");
    expect(await res.json()).toEqual({
      dataDicekPada: "2026-11-30",
      indeksMinLaporan: 5,
      indeksAmbangBebasPungli: 90,
      simulasi: true,
    });
  });

  it("menerapkan CORS dengan benar tanpa Access-Control-Allow-Credentials", async () => {
    const app = makeApp();
    const okRes = await app.request("/v1/meta", {
      headers: { Origin: "https://preview-12-satunama.vercel.app" },
    });
    expect(okRes.headers.get("access-control-allow-origin")).toBe("https://preview-12-satunama.vercel.app");
    expect(okRes.headers.get("access-control-allow-credentials")).toBeNull();

    const blockedRes = await app.request("/v1/meta", {
      headers: { Origin: "https://evil.example.com" },
    });
    expect(blockedRes.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("GET /v1/wilayah mengembalikan 5 wilayah DKI Jakarta", async () => {
    const app = makeApp();
    const res = await app.request("/v1/wilayah");
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data: Array<{ id: string }> };
    expect(json.data).toHaveLength(5);
    expect(json.data.map((w) => w.id)).toContain("jakarta-timur");
  });

  it("GET /v1/kantor mendukung filter kota dan jenis berulang serta menolak parameter invalid", async () => {
    const app = makeApp();
    const res = await app.request("/v1/kantor?kota=jakarta-selatan&jenis=dukcapil&jenis=mpp");
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data: Array<{ id: string }> };
    expect(json.data.map((k) => k.id).sort()).toEqual(["jakarta-selatan-dukcapil", "jakarta-selatan-mpp"]);

    const bad = await app.request("/v1/kantor?jenis=tidak-ada");
    expect(bad.status).toBe(400);
    const badJson = (await bad.json()) as { galat: { kode: string; kolom: string } };
    expect(badJson.galat.kode).toBe("VALIDASI");
    expect(badJson.galat.kolom).toBe("jenis");
  });

  it("GET /v1/kantor/:id mengembalikan detail kantor atau 404 TIDAK_DITEMUKAN", async () => {
    const app = makeApp();
    const ok = await app.request("/v1/kantor/jakarta-timur-pn");
    expect(ok.status).toBe(200);
    const okJson = (await ok.json()) as { data: { sla: null; tarif: { gratis: boolean }; indeks: { status: string } } };
    expect(okJson.data.sla).toBeNull();
    expect(okJson.data.tarif.gratis).toBe(false);
    expect(okJson.data.indeks.status).toBe("kurang-data");

    const missing = await app.request("/v1/kantor/tidak-ada");
    expect(missing.status).toBe(404);
    const missingJson = (await missing.json()) as { galat: { kode: string } };
    expect(missingJson.galat.kode).toBe("TIDAK_DITEMUKAN");
  });

  it("GET /v1/berkas mengembalikan daftar butir stabil termasuk gabungan untuk mpp", async () => {
    const app = makeApp();
    const res = await app.request("/v1/berkas?jenis=dukcapil&jalur=pembetulan");
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data: { jenis: string; jalur: string; butir: Array<{ id: string }> } };
    expect(json.data.jenis).toBe("dukcapil");
    expect(json.data.jalur).toBe("pembetulan");
    expect(json.data.butir.some((b) => b.id === "dukcapil-ktp-asli")).toBe(true);

    const mppRes = await app.request("/v1/berkas?jenis=mpp");
    expect(mppRes.status).toBe(200);
    const mppJson = (await mppRes.json()) as { data: { butir: Array<{ id: string }> } };
    expect(mppJson.data.butir.some((b) => b.id === "dukcapil-ktp-asli")).toBe(true);
    expect(mppJson.data.butir.some((b) => b.id === "bpjs-ktp")).toBe(true);

    const noJenis = await app.request("/v1/berkas");
    expect(noJenis.status).toBe(400);
  });

  it("POST /v1/laporan skenario wajib: Jaktim Dukcapil 24/92% -> 25/88% tanpa ID laporan", async () => {
    const app = makeApp();
    const res = await app.request("/v1/laporan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "CF-Connecting-IP": "203.0.113.42",
        "User-Agent": "SensitiveTestBrowser/99.0",
      },
      body: JSON.stringify({
        kantorId: "jakarta-timur-dukcapil",
        kategori: "pungli",
        layanan: "ktp",
        bulan: "2026-11",
        lamaHari: null,
        kisaranRp: "50-150rb",
        turnstileToken: "token-ok",
      }),
    });

    expect(res.status).toBe(201);
    const json = (await res.json()) as {
      data: {
        diterima: boolean;
        kantorId: string;
        indeksSebelum: { n: number; rataHari: number; persenTidakDiminta: number; status: string };
        indeks: { n: number; rataHari: number; persenTidakDiminta: number; status: string };
      };
    };

    expect(json.data).toEqual({
      diterima: true,
      kantorId: "jakarta-timur-dukcapil",
      indeksSebelum: {
        n: 24,
        rataHari: 4.0,
        persenTidakDiminta: 92,
        status: "perhatian",
        simulasi: true,
      },
      indeks: {
        n: 25,
        rataHari: 4.0,
        persenTidakDiminta: 88,
        status: "perhatian",
        simulasi: true,
      },
    });
    expect("id" in json.data).toBe(false);

    // Audit privasi: pastikan IP, UA, token, atau isi laporan tidak tersimpan di DB maupun log.
    const allLogs = logs.join("\n");
    expect(allLogs).not.toContain("203.0.113.42");
    expect(allLogs).not.toContain("SensitiveTestBrowser");
    expect(allLogs).not.toContain("token-ok");
    expect(allLogs).not.toContain("50-150rb");

    const rows = await conn.db.select().from(laporan).where(eq(laporan.simulasi, false));
    expect(rows).toHaveLength(1);
    const serialized = JSON.stringify(rows);
    expect(serialized).not.toContain("203.0.113.42");
    expect(serialized).not.toContain("SensitiveTestBrowser");
    expect(serialized).not.toContain("token-ok");
  });

  it("menolak kolom tidak dikenal dan pelanggaran validasi dengan 400 VALIDASI", async () => {
    const app = makeApp();
    const base = {
      kantorId: "jakarta-timur-dukcapil",
      kategori: "pungli",
      layanan: "ktp",
      bulan: "2026-11",
      lamaHari: null,
      kisaranRp: "50-150rb",
      turnstileToken: "token-ok",
    };

    const cases: Array<{ label: string; payload: Record<string, unknown>; expectedStatus: number; expectedKolom?: string }> = [
      { label: "kolom nama tak dikenal", payload: { ...base, nama: "Budi" }, expectedStatus: 400, expectedKolom: "nama" },
      { label: "kolom catatan tak dikenal", payload: { ...base, catatan: "cerita" }, expectedStatus: 400, expectedKolom: "catatan" },
      { label: "kantor tidak ada", payload: { ...base, kantorId: "kantor-fiktif" }, expectedStatus: 404, expectedKolom: "kantorId" },
      { label: "kategori invalid", payload: { ...base, kategori: "korupsi" }, expectedStatus: 400, expectedKolom: "kategori" },
      { label: "layanan tidak sah untuk dukcapil", payload: { ...base, layanan: "ijazah" }, expectedStatus: 400, expectedKolom: "layanan" },
      { label: "bulan di masa depan", payload: { ...base, bulan: "2027-01" }, expectedStatus: 400, expectedKolom: "bulan" },
      { label: "bulan > 12 bulan lalu", payload: { ...base, bulan: "2025-11" }, expectedStatus: 400, expectedKolom: "bulan" },
      { label: "pungli tanpa kisaranRp", payload: { ...base, kisaranRp: null }, expectedStatus: 400, expectedKolom: "kisaranRp" },
      { label: "lambat tanpa lamaHari", payload: { ...base, kategori: "lambat", kisaranRp: null, lamaHari: null }, expectedStatus: 400, expectedKolom: "lamaHari" },
      { label: "baik membawa kisaranRp", payload: { ...base, kategori: "baik", lamaHari: 2, kisaranRp: "lt50rb" }, expectedStatus: 400, expectedKolom: "kisaranRp" },
      { label: "lamaHari > 365", payload: { ...base, kategori: "lambat", kisaranRp: null, lamaHari: 400 }, expectedStatus: 400, expectedKolom: "lamaHari" },
    ];

    for (const tc of cases) {
      const res = await app.request("/v1/laporan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tc.payload),
      });
      expect(res.status, tc.label).toBe(tc.expectedStatus);
      const json = (await res.json()) as { galat: { kode: string; kolom: string | null } };
      if (tc.expectedKolom) {
        expect(json.galat.kolom, tc.label).toBe(tc.expectedKolom);
      }
    }
  });

  it("memeriksa Turnstile sebelum batas laju dan mengembalikan 400 TURNSTILE_GAGAL bila gagal", async () => {
    const app = makeApp();
    turnstileResult = false;

    const failRes = await app.request("/v1/laporan", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": "198.51.100.10" },
      body: JSON.stringify({
        kantorId: "jakarta-timur-dukcapil",
        kategori: "baik",
        layanan: "ktp",
        bulan: "2026-12",
        lamaHari: 2,
        kisaranRp: null,
        turnstileToken: "token-gagal",
      }),
    });
    expect(failRes.status).toBe(400);
    const failJson = (await failRes.json()) as { galat: { kode: string } };
    expect(failJson.galat.kode).toBe("TURNSTILE_GAGAL");

    // Kuota warga tidak boleh berkurang saat verifikasi Turnstile gagal.
    const rlRows = await conn.db.select().from(rateLimit);
    expect(rlRows).toHaveLength(0);

    turnstileResult = true;
    const okRes = await app.request("/v1/laporan", {
      method: "POST",
      headers: { "Content-Type": "application/json", "CF-Connecting-IP": "198.51.100.10" },
      body: JSON.stringify({
        kantorId: "jakarta-timur-dukcapil",
        kategori: "baik",
        layanan: "ktp",
        bulan: "2026-12",
        lamaHari: 2,
        kisaranRp: null,
        turnstileToken: "token-ok",
      }),
    });
    expect(okRes.status).toBe(201);
  });

  it("menerapkan batas harian per kantor (429 BATAS_HARIAN) dan 10/jam per jaringan (429 TERLALU_SERING)", async () => {
    // Tambah 2 kantor sementara agar cukup untuk menguji batas 10 laporan/jam.
    await conn.db.insert(kantor).values([
      {
        id: "jakarta-pusat-dukcapil",
        kota: "jakarta-pusat",
        jenis: "dukcapil",
        nama: "Sudin Dukcapil Jakarta Pusat",
        alamat: "Jl. Tanah Abang I",
        lat: -6.17,
        lng: 106.82,
        jamLayanan: [{ hari: [1, 2, 3, 4, 5], buka: "08:00", tutup: "15:00" }],
        zonaWaktu: "Asia/Jakarta",
        layananDaring: null,
        tarifGratis: true,
        tarifLabel: "Rp 0",
        tarifCatatan: null,
        slaMin: 1,
        slaMax: 3,
        loket: [],
        sumber: "https://dukcapil.jakarta.go.id",
        dicekPada: "2026-11-30",
        terverifikasi: false,
      },
      {
        id: "jakarta-utara-dukcapil",
        kota: "jakarta-utara",
        jenis: "dukcapil",
        nama: "Sudin Dukcapil Jakarta Utara",
        alamat: "Jl. Yos Sudarso",
        lat: -6.12,
        lng: 106.89,
        jamLayanan: [{ hari: [1, 2, 3, 4, 5], buka: "08:00", tutup: "15:00" }],
        zonaWaktu: "Asia/Jakarta",
        layananDaring: null,
        tarifGratis: true,
        tarifLabel: "Rp 0",
        tarifCatatan: null,
        slaMin: 1,
        slaMax: 3,
        loket: [],
        sumber: "https://dukcapil.jakarta.go.id",
        dicekPada: "2026-11-30",
        terverifikasi: false,
      },
    ]);

    const app = makeApp();
    const ip = "198.51.100.77";

    const sendTo = (kantorId: string, layanan: string, spoofXff = false) =>
      app.request("/v1/laporan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "CF-Connecting-IP": ip,
          ...(spoofXff ? { "X-Forwarded-For": "1.2.3.4" } : {}),
        },
        body: JSON.stringify({
          kantorId,
          kategori: "baik",
          layanan,
          bulan: "2026-12",
          lamaHari: 2,
          kisaranRp: null,
          turnstileToken: "token-ok",
        }),
      });

    expect((await sendTo("jakarta-timur-dukcapil", "ktp")).status).toBe(201);

    const dup = await sendTo("jakarta-timur-dukcapil", "ktp", true);
    expect(dup.status).toBe(429);
    const retryDaily = Number(dup.headers.get("retry-after"));
    expect(retryDaily).toBeGreaterThan(0);
    expect(retryDaily).toBeLessThanOrEqual(86400);
    expect(((await dup.json()) as { galat: { kode: string } }).galat.kode).toBe("BATAS_HARIAN");

    const nineOffices: Array<[string, string]> = [
      ["jakarta-timur-sekolah", "ijazah"],
      ["jakarta-timur-pn", "penetapan-nama"],
      ["jakarta-timur-bpjs", "bpjs"],
      ["jakarta-selatan-dukcapil", "ktp"],
      ["jakarta-selatan-sekolah", "ijazah"],
      ["jakarta-selatan-pn", "penetapan-nama"],
      ["jakarta-selatan-bpjs", "bpjs"],
      ["jakarta-selatan-mpp", "ktp"],
      ["jakarta-pusat-dukcapil", "ktp"],
    ];
    for (const [kId, lay] of nineOffices) {
      expect((await sendTo(kId, lay)).status, kId).toBe(201);
    }

    const hourlyBlocked = await sendTo("jakarta-utara-dukcapil", "ktp");
    expect(hourlyBlocked.status).toBe(429);
    const retryHourly = Number(hourlyBlocked.headers.get("retry-after"));
    expect(retryHourly).toBeGreaterThan(0);
    expect(retryHourly).toBeLessThanOrEqual(3600);
    expect(((await hourlyBlocked.json()) as { galat: { kode: string } }).galat.kode).toBe("TERLALU_SERING");
  });

  it("mengecualikan laporan berstatus ditandai dari indeks", async () => {
    const app = makeApp();
    await conn.db.insert(laporan).values({
      kantorId: "jakarta-timur-pn",
      kategori: "pungli",
      layanan: "penetapan-nama",
      bulan: "2026-12",
      lamaHari: null,
      kisaranRp: "gt500rb",
      simulasi: false,
      status: "ditandai",
    });

    const res = await app.request("/v1/kantor/jakarta-timur-pn");
    const json = (await res.json()) as { data: { indeks: { n: number } } };
    expect(json.data.indeks.n).toBe(3); // hanya 3 laporan simulasi tayang
  });
});
