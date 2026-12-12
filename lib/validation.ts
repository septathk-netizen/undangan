import { z } from "zod";

export const rsvpSchema = z.object({
  slug: z.string().min(1),
  token: z.string().optional(),
  fullName: z.string().trim().min(2).max(100),
  whatsapp: z.string().trim().regex(/^\d{8,15}$/, "Nomor WhatsApp hanya angka, contoh 6289666613131"),
  addressCompany: z.string().trim().max(150).optional(),
  position: z.string().trim().max(100).optional(),
  response: z.enum(["attending", "declined"]),
});

export const wishSchema = z.object({
  slug: z.string().min(1),
  token: z.string().optional(),
  fullName: z.string().trim().min(2).max(100),
  address: z.string().trim().max(150).optional(),
  message: z.string().trim().min(3).max(500),
});
