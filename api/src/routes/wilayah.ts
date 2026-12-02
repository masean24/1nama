import { asc } from "drizzle-orm";
import { Hono } from "hono";
import type { AppDb } from "../db/client.js";
import { wilayah } from "../db/schema.js";

export function createWilayahRoutes(db: AppDb) {
  const app = new Hono();

  app.get("/", async (c) => {
    const rows = await db.select().from(wilayah).orderBy(asc(wilayah.id));
    return c.json({
      data: rows.map((row) => ({
        id: row.id,
        nama: row.nama,
        provinsi: row.provinsi,
        pusat: {
          lat: row.lat,
          lng: row.lng,
        },
      })),
    });
  });

  return app;
}
