import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db, dbReady } from "@/lib/db";
import { invitation as cfg } from "@/config/invitation";
import InvitationView, { type InvitationData } from "@/components/InvitationView";

async function load(slug: string) {
  if (slug !== cfg.slug || !dbReady) return null;
  try {
    return await db.invitation.findUnique({
      where: { slug },
      include: { wishes: { where: { isVisible: true }, orderBy: { createdAt: "desc" }, take: 30 } },
    });
  } catch {
    // Database tidak bisa dihubungi: tetap tampilkan undangan dari config.
    return null;
  }
}

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (slug !== cfg.slug) return {};
  return {
    title: `Undangan Pernikahan ${cfg.title}`,
    description: "Kami mengundang Anda di hari bahagia kami.",
    openGraph: { title: `The Wedding of ${cfg.title}`, images: [cfg.coverImage] },
  };
}

async function Content({ params, searchParams }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const sp = await searchParams;
  const inv = await load(slug);
  if (slug !== cfg.slug) notFound();
  if (inv && inv.status !== "published") notFound();

  const token = typeof sp.to === "string" ? sp.to : undefined;
  let guest: { id: string; token: string; name: string; openedAt: Date | null } | null = null;
  if (inv && token) {
    try {
      guest = await db.guest.findFirst({ where: { token, invitationId: inv.id } });
      if (guest && !guest.openedAt) {
        await db.guest.update({ where: { id: guest.id }, data: { openedAt: new Date() } });
      }
    } catch {
      guest = null;
    }
  }

  const data: InvitationData = {
    slug: cfg.slug,
    token: guest?.token,
    guestName: guest?.name ?? null,
    weddingDate: new Date(cfg.weddingDate).toISOString(),
    rsvpDeadline: cfg.rsvpDeadline ? new Date(cfg.rsvpDeadline).toISOString() : null,
    quoteText: cfg.quote.text,
    quoteSource: cfg.quote.source,
    coverImageUrl: cfg.coverImage,
    closingImageUrl: cfg.closingImage,
    musicUrl: cfg.musicUrl,
    texts: cfg.texts,
    people: cfg.people.map((p) => ({ ...p })),
    events: cfg.events.map((e, i) => ({
      id: `event-${i}`,
      name: e.name,
      startAt: new Date(e.startAt).toISOString(),
      endAt: e.endAt ? new Date(e.endAt).toISOString() : null,
      venueName: e.venueName,
      address: e.address,
      mapsUrl: e.mapsUrl ?? null,
    })),
    photos: cfg.photos.map((imageUrl, i) => ({ id: `photo-${i}`, imageUrl })),
    wishes: (inv?.wishes ?? []).map((w) => ({ id: w.id, fullName: w.fullName, message: w.message })),
  };
  return <InvitationView data={data} />;
}

export default function Page(props: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center font-script text-3xl text-name">Memuat undangan…</div>}>
      <Content {...props} />
    </Suspense>
  );
}
