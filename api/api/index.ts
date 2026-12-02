import { handle } from "hono/vercel";
import { createApp } from "../src/app.js";
import { loadConfig } from "../src/config.js";
import { createDbConnection, type DbConnection } from "../src/db/client.js";
import { ensureSchema } from "../src/db/migrate.js";

let cachedApp: ReturnType<typeof createApp> | null = null;
let cachedConn: DbConnection | null = null;

async function getApp() {
  if (cachedApp) return cachedApp;
  const config = loadConfig();
  cachedConn = await createDbConnection(config.databaseUrl);
  await ensureSchema(cachedConn);
  cachedApp = createApp({ db: cachedConn.db, config });
  return cachedApp;
}

async function handler(req: Request) {
  const app = await getApp();
  return handle(app)(req);
}

export const GET = handler;
export const POST = handler;
export const OPTIONS = handler;
export default handler;
