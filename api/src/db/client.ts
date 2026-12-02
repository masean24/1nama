import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite, type PgliteDatabase } from "drizzle-orm/pglite";
import { Pool } from "pg";
import * as schema from "./schema.js";

export type AppDb = NodePgDatabase<typeof schema> | PgliteDatabase<typeof schema>;

export interface DbConnection {
  db: AppDb;
  executeRaw: (sqlText: string) => Promise<void>;
  close: () => Promise<void>;
}

export async function createDbConnection(databaseUrl: string): Promise<DbConnection> {
  if (!databaseUrl || databaseUrl.startsWith("pglite://")) {
    const rawTarget = databaseUrl.replace(/^pglite:\/\//, "");
    const target = rawTarget === ":memory:" || !rawTarget ? undefined : rawTarget;
    if (target) {
      mkdirSync(dirname(target), { recursive: true });
    }
    const client = new PGlite(target);
    await client.waitReady;
    const db = drizzlePglite(client, { schema });
    return {
      db,
      executeRaw: async (sqlText) => {
        await client.exec(sqlText);
      },
      close: async () => {
        await client.close();
      },
    };
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzlePg(pool, { schema });
  return {
    db,
    executeRaw: async (sqlText) => {
      await pool.query(sqlText);
    },
    close: async () => {
      await pool.end();
    },
  };
}
