import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Coolify menjalankan image Docker; output standalone menyalin hanya berkas yang dibutuhkan server.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
