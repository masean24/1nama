import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Samakan alias "@/" dengan tsconfig.json agar modul yang memakai "@/…" bisa diuji.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  // e2e/ dijalankan Playwright, bukan Vitest.
  test: { exclude: ["e2e/**", "node_modules/**", ".next/**"] },
});
