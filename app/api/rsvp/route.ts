import { NextResponse } from "next/server";
import { getInvitation } from "@/config/undangan";
import { appendRow, nowWib, sheetsReady, SHEETS_DISABLED_MESSAGE } from "@/lib/sheets";
import { rsvpSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = rsvpSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });
  }
  const d = parsed.data;
  const cfg = getInvitation(d.slug);
  if (!cfg) return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
  if (cfg.rsvpDeadline && new Date(cfg.rsvpDeadline) < new Date()) {
    return NextResponse.json({ error: "Batas konfirmasi sudah lewat" }, { status: 410 });
  }
  if (!sheetsReady(cfg.sheetId)) return NextResponse.json({ error: SHEETS_DISABLED_MESSAGE }, { status: 503 });

  try {
    await appendRow(cfg.sheetId, "RSVP", [
      nowWib(),
      d.fullName,
      d.whatsapp,
      d.addressCompany ?? "",
      d.position ?? "",
      d.response === "attending" ? "Hadir" : "Tidak hadir",
    ]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("Gagal menulis RSVP ke Google Sheet:", e);
    return NextResponse.json({ error: "Gagal menyimpan, coba lagi sebentar lagi." }, { status: 502 });
  }
}
