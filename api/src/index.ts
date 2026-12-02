import { serve } from "@hono/node-server";
import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { createDbConnection } from "./db/client.js";
import { ensureSchema } from "./db/migrate.js";

async function start() {
  const config = loadConfig();
  const conn = await createDbConnection(config.databaseUrl);
  await ensureSchema(conn);

  const app = createApp({ db: conn.db, config });
  const server = serve({
    fetch: app.fetch,
    port: config.port,
  });

  console.log(`Satu Nama API berjalan di http://localhost:${config.port}`);

  const shutdown = async () => {
    server.close();
    await conn.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

start().catch((err) => {
  console.error("Gagal menjalankan server:", err);
  process.exit(1);
});
