import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;

// Tanpa DATABASE_URL (mis. di Vercel yang belum tersambung ke database),
// undangan tetap tampil dari config/invitation.ts. Hanya RSVP & ucapan yang nonaktif.
export const dbReady = Boolean(process.env.DATABASE_URL);

export const DB_DISABLED_MESSAGE =
  "Form belum aktif: database belum tersambung ke server. Hubungi pemilik undangan.";
