import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { invitation as cfg } from "@/config/invitation";
import { rsvpSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = rsvpSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });
  }
  const d = parsed.data;
  const inv = await db.invitation.findUnique({ where: { slug: d.slug } });
  if (!inv || inv.status !== "published") return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
  if (d.slug !== cfg.slug) return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
  if (cfg.rsvpDeadline && new Date(cfg.rsvpDeadline) < new Date()) {
    return NextResponse.json({ error: "Batas konfirmasi sudah lewat" }, { status: 410 });
  }

  const guest = d.token ? await db.guest.findFirst({ where: { token: d.token, invitationId: inv.id } }) : null;
  const data = {
    fullName: d.fullName,
    whatsapp: d.whatsapp,
    addressCompany: d.addressCompany || null,
    position: d.position || null,
    response: d.response,
  };
  if (guest) {
    await db.rsvp.upsert({
      where: { guestId: guest.id },
      update: data,
      create: { ...data, invitationId: inv.id, guestId: guest.id },
    });
  } else {
    await db.rsvp.create({ data: { ...data, invitationId: inv.id } });
  }
  return NextResponse.json({ ok: true });
}
