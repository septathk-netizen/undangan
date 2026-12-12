import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { getInvitation } from "@/config/undangan";
import { appendRow, nowWib, sheetsReady, SHEETS_DISABLED_MESSAGE, wishesTag } from "@/lib/sheets";
import { wishSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = wishSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });
  }
  const d = parsed.data;
  const cfg = getInvitation(d.slug);
  if (!cfg) return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
  if (!sheetsReady(cfg.sheetId)) return NextResponse.json({ error: SHEETS_DISABLED_MESSAGE }, { status: 503 });

  try {
    await appendRow(cfg.sheetId, "Ucapan", [nowWib(), d.fullName, d.address ?? "", d.message, "YA"]);
    revalidateTag(wishesTag(cfg.sheetId), { expire: 0 });
    return NextResponse.json({ ok: true, wish: { id: crypto.randomUUID(), fullName: d.fullName, message: d.message } });
  } catch (e) {
    console.error("Gagal menulis ucapan ke Google Sheet:", e);
    return NextResponse.json({ error: "Gagal menyimpan, coba lagi sebentar lagi." }, { status: 502 });
  }
}
