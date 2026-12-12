import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getInvitation } from "@/config/undangan";
import { readWishes } from "@/lib/sheets";
import InvitationView, { type InvitationData } from "@/components/InvitationView";

const fromQuery = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().slice(0, 80) || null : null);

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const cfg = getInvitation(slug);
  if (!cfg) return {};
  return {
    title: `Undangan Pernikahan ${cfg.title}`,
    description: "Kami mengundang Anda di hari bahagia kami.",
    openGraph: { title: `The Wedding of ${cfg.title}`, images: [cfg.coverImage] },
  };
}

async function Content({ params, searchParams }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const cfg = getInvitation(slug);
  if (!cfg) notFound();
  const sp = await searchParams;

  const data: InvitationData = {
    slug: cfg.slug,
    guestName: fromQuery(sp.to),
    senderName: fromQuery(sp.from) ?? cfg.sender,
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
    wishes: await readWishes(cfg.sheetId),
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
