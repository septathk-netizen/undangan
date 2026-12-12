import { NextResponse } from "next/server";
import { db, dbReady, DB_DISABLED_MESSAGE } from "@/lib/db";
import { wishSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!dbReady) return NextResponse.json({ error: DB_DISABLED_MESSAGE }, { status: 503 });
  const parsed = wishSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Data tidak valid" }, { status: 400 });
  }
  const d = parsed.data;
  try {
    const inv = await db.invitation.findUnique({ where: { slug: d.slug } });
    if (!inv || inv.status !== "published") return NextResponse.json({ error: "Undangan tidak ditemukan" }, { status: 404 });
    const guest = d.token ? await db.guest.findFirst({ where: { token: d.token, invitationId: inv.id } }) : null;

    const wish = await db.wish.create({
      data: {
        invitationId: inv.id,
        guestId: guest?.id,
        fullName: d.fullName,
        address: d.address || null,
        message: d.message,
      },
    });
    return NextResponse.json({ ok: true, wish: { id: wish.id, fullName: wish.fullName, message: wish.message } });
  } catch {
    return NextResponse.json({ error: DB_DISABLED_MESSAGE }, { status: 503 });
  }
}
