import { createHmac } from "node:crypto";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import type { Context } from "hono";
import type { AppConfig } from "../config.js";
import type { AppDb } from "../db/client.js";
import { rateLimit } from "../db/schema.js";
import { getJakartaParts } from "./indeks.js";

export type RateLimitResult =
  | { allowed: true }
  | { allowed: false; kode: "BATAS_HARIAN" | "TERLALU_SERING"; retryAfter: number };

const HOURLY_MAX = 10;

/** Ambil IP klien dari header proxy yang tepercaya; abaikan X-Forwarded-For mentah. */
export function extractClientIp(c: Context, trustedIpHeader: string | null): string {
  if (trustedIpHeader) {
    const raw = c.req.header(trustedIpHeader);
    if (raw) {
      const first = raw.split(",")[0]?.trim();
      if (first) return first;
    }
  }
  const incoming = (c.env as { incoming?: { socket?: { remoteAddress?: string } } } | undefined)?.incoming;
  return incoming?.socket?.remoteAddress || "127.0.0.1";
}

export function hashRateLimitKey(salt: string, dateWib: string, scope: string, ip: string): string {
  return createHmac("sha256", `${salt}:${dateWib}`).update(`${scope}:${ip}`).digest("hex");
}

export function secondsUntilNextJakartaMidnight(now: Date): number {
  const parts = getJakartaParts(now);
  const elapsed = parts.hour * 3600 + parts.minute * 60 + parts.second;
  return Math.max(1, 86400 - elapsed);
}

export function secondsUntilNextHour(now: Date): number {
  const parts = getJakartaParts(now);
  const elapsed = parts.minute * 60 + parts.second;
  return Math.max(1, 3600 - elapsed);
}

/**
 * Cek dan catat kuota pengiriman laporan (1/kantor/hari WIB dan 10/jam/jaringan).
 */
export async function checkAndConsumeRateLimit(
  db: AppDb,
  config: Pick<AppConfig, "rateLimitSalt">,
  ip: string,
  kantorId: string,
  now: Date = new Date(),
): Promise<RateLimitResult> {
  const parts = getJakartaParts(now);
  const dailyKey = hashRateLimitKey(config.rateLimitSalt, parts.dateStr, `day:${kantorId}`, ip);
  const hourlyKey = hashRateLimitKey(config.rateLimitSalt, parts.dateStr, `hour:${parts.hourBucket}`, ip);

  // Bersihkan entri kedaluwarsa sebelum pengecekan.
  await db.delete(rateLimit).where(lt(rateLimit.kedaluwarsaPada, now));

  const [dailyRow] = await db
    .select({ jumlah: rateLimit.jumlah })
    .from(rateLimit)
    .where(and(eq(rateLimit.kunci, dailyKey), gt(rateLimit.kedaluwarsaPada, now)))
    .limit(1);

  if (dailyRow && dailyRow.jumlah >= 1) {
    return {
      allowed: false,
      kode: "BATAS_HARIAN",
      retryAfter: secondsUntilNextJakartaMidnight(now),
    };
  }

  const [hourlyRow] = await db
    .select({ jumlah: rateLimit.jumlah })
    .from(rateLimit)
    .where(and(eq(rateLimit.kunci, hourlyKey), gt(rateLimit.kedaluwarsaPada, now)))
    .limit(1);

  if (hourlyRow && hourlyRow.jumlah >= HOURLY_MAX) {
    return {
      allowed: false,
      kode: "TERLALU_SERING",
      retryAfter: secondsUntilNextHour(now),
    };
  }

  const dailyExpireAt = new Date(now.getTime() + secondsUntilNextJakartaMidnight(now) * 1000);
  const hourlyExpireAt = new Date(now.getTime() + secondsUntilNextHour(now) * 1000);

  await db
    .insert(rateLimit)
    .values({ kunci: dailyKey, jumlah: 1, kedaluwarsaPada: dailyExpireAt })
    .onConflictDoUpdate({
      target: rateLimit.kunci,
      set: {
        jumlah: sql`${rateLimit.jumlah} + 1`,
        kedaluwarsaPada: dailyExpireAt,
      },
    });

  await db
    .insert(rateLimit)
    .values({ kunci: hourlyKey, jumlah: 1, kedaluwarsaPada: hourlyExpireAt })
    .onConflictDoUpdate({
      target: rateLimit.kunci,
      set: {
        jumlah: sql`${rateLimit.jumlah} + 1`,
        kedaluwarsaPada: hourlyExpireAt,
      },
    });

  return { allowed: true };
}
