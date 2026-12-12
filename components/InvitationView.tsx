"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { motion } from "framer-motion";

type Person = { role: "groom" | "bride"; nickname: string; fullName: string; fatherName: string | null; motherName: string | null; photoUrl: string | null; frameUrl: string | null; instagram: string | null };
type EventItem = { id: string; name: string; startAt: string; endAt: string | null; venueName: string; address: string; mapsUrl: string | null };

export type InvitationData = {
  slug: string;
  guestName: string | null;
  senderName: string;
  weddingDate: string;
  rsvpDeadline: string | null;
  quoteText: string | null;
  quoteSource: string | null;
  coverImageUrl: string | null;
  closingImageUrl: string | null;
  musicUrl: string;
  texts: { welcome: string; galleryTitle: string; galleryIntro: string; wishesIntro: string; blessing: string; closingTitle: string; closingText: string };
  people: Person[];
  events: EventItem[];
  photos: { id: string; imageUrl: string }[];
  wishes: { id: string; fullName: string; message: string }[];
};

const TZ = "Asia/Jakarta";
const fmtDate = (iso: string) => new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(new Date(iso));
const fmtTime = (iso: string) => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TZ }).format(new Date(iso));

const label = "text-[12px] font-semibold tracking-[0.25em] text-ink";
const pill = "inline-flex items-center gap-2 rounded-full border border-gold px-5 py-2.5 text-[12px] font-semibold tracking-[0.2em]";

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, ease: "easeOut" }}>
      {children}
    </motion.div>
  );
}

function Countdown({ target }: { target: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - (now ?? new Date(target).getTime()));
  const cells = [
    ["DAYS", Math.floor(diff / 86400000)],
    ["HOURS", Math.floor(diff / 3600000) % 24],
    ["MINUTES", Math.floor(diff / 60000) % 60],
    ["SECONDS", Math.floor(diff / 1000) % 60],
  ] as const;
  return (
    <div className="flex items-center pt-3">
      {cells.map(([u, v], i) => (
        <div key={u} className="flex items-center">
          {i > 0 && <div className="h-10 w-px bg-gold" />}
          <div className="flex flex-col items-center gap-1 px-4">
            <span className="text-[26px] font-semibold tabular-nums">{now === null ? "--" : v}</span>
            <span className="text-[10px] font-semibold tracking-wider">{u}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function IgButton({ handle }: { handle: string }) {
  return (
    <a href={`https://instagram.com/${handle}`} target="_blank" rel="noreferrer" className={`${pill} !tracking-normal text-[14px] font-normal`}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" /></svg>
      {handle}
    </a>
  );
}

function PersonSection({ p }: { p: Person }) {
  return (
    <section className="flex flex-col items-center gap-[18px] px-[30px] py-11">
      <Reveal className="flex flex-col items-center gap-[18px]">
        <span className={label}>{p.role === "groom" ? "T H E   G R O O M" : "T H E   B R I D E"}</span>
        <div className="relative h-[300px] w-[280px]">
          {p.frameUrl && <div className="absolute left-[10px] top-0 h-[260px] w-[260px] rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${p.frameUrl})` }} />}
          {p.photoUrl && <div className="absolute left-[48px] top-[38px] h-[230px] w-[184px] rounded-full bg-cover bg-center" style={{ backgroundImage: `url(${p.photoUrl})` }} />}
        </div>
        <h2 className="font-script text-[36px] text-name">{p.fullName}</h2>
        <div className="flex flex-col items-center gap-1 text-[15px]">
          <span>{p.role === "groom" ? "Son of" : "Daughter of"}</span>
          <span>{p.fatherName}</span>
          <span>&amp; {p.motherName}</span>
        </div>
        {p.instagram && <IgButton handle={p.instagram} />}
      </Reveal>
    </section>
  );
}

function RsvpForm({ d }: { d: InvitationData }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    const res = await fetch("/api/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: d.slug, fullName: f.get("fullName"), whatsapp: f.get("whatsapp"), addressCompany: f.get("addressCompany"), position: f.get("position"), response: f.get("response") }),
    });
    if (res.ok) return setState("done");
    setError((await res.json().catch(() => null))?.error ?? "Gagal mengirim, coba lagi.");
    setState("idle");
  }
  const field = "w-full border-0 border-b border-ink bg-transparent py-2 text-[14px] outline-none placeholder:text-[#8a8873] focus:border-sage";
  return (
    <div className="mx-6 my-11 rounded-md border-[1.5px] border-gold bg-cream-light px-[26px] py-9">
      <div className="flex flex-col items-center gap-[18px]">
        <span className={label}>R S V P</span>
        <h2 className="font-script text-[34px] text-name">Attendance</h2>
        <p className="text-center text-[15px]">Mohon konfirmasi kehadiran Anda sebelum</p>
        {d.rsvpDeadline && <p className="text-[16px] font-bold">{fmtDate(d.rsvpDeadline)}</p>}
      </div>
      {state === "done" ? (
        <p className="py-8 text-center text-[16px]">Terima kasih, konfirmasi Anda sudah kami terima.</p>
      ) : (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-[14px]">
          <input name="fullName" required defaultValue={d.guestName ?? ""} placeholder="Your full name" aria-label="Nama lengkap" className={field} />
          <input name="whatsapp" required inputMode="numeric" placeholder="Whatsapp number ex: 6289666613131" aria-label="Nomor WhatsApp" className={field} />
          <input name="addressCompany" placeholder="Address/Company" aria-label="Alamat atau perusahaan" className={field} />
          <input name="position" placeholder="Your Positions" aria-label="Jabatan" className={field} />
          <fieldset className="flex flex-col gap-2.5 pt-1.5">
            <legend className="mb-2 text-[14px] text-[#8a8873]">Your Response</legend>
            <label className="flex items-center gap-2.5 text-[14px]"><input type="radio" name="response" value="attending" required className="accent-sage" /> Yes, I&apos;ll be there</label>
            <label className="flex items-center gap-2.5 text-[14px]"><input type="radio" name="response" value="declined" className="accent-sage" /> Sorry, I can&apos;t</label>
          </fieldset>
          {error && <p role="alert" className="text-[13px] text-red-700">{error}</p>}
          <button disabled={state === "sending"} className="mt-2 rounded-full bg-sage py-3 text-[12px] font-semibold tracking-[0.2em] text-cream-light disabled:opacity-60">
            {state === "sending" ? "M E N G I R I M …" : "S U B M I T   C O N F I R M A T I O N"}
          </button>
        </form>
      )}
    </div>
  );
}

function WishesSection({ d }: { d: InvitationData }) {
  const [wishes, setWishes] = useState(d.wishes);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setSending(true);
    setError("");
    const res = await fetch("/api/wishes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug: d.slug, fullName: f.get("fullName"), address: f.get("address"), message: f.get("message") }),
    });
    setSending(false);
    const json = await res.json().catch(() => null);
    if (!res.ok) return setError(json?.error ?? "Gagal mengirim, coba lagi.");
    setWishes((w) => [json.wish, ...w]);
    form.reset();
  }
  const input = "w-full rounded-sm border border-[#d9d3c2] bg-white px-3.5 py-3 text-[14px] outline-none placeholder:text-[#8a8873] focus:border-sage";
  return (
    <section className="flex flex-col gap-4 px-[30px] py-11">
      <span className={label}>P R A Y E R S   &amp;   W I S H E S</span>
      <h2 className="font-script text-[38px] text-name">Kirim Doa</h2>
      <p className="text-[15px] leading-[1.3]">{d.texts.wishesIntro}</p>
      <p className="text-[18px] font-semibold">Send a wish:</p>
      <form onSubmit={submit} className="flex flex-col gap-2.5">
        <input name="fullName" required defaultValue={d.guestName ?? ""} placeholder="Your full name" aria-label="Nama lengkap" className={input} />
        <input name="address" placeholder="Your address" aria-label="Alamat" className={input} />
        <textarea name="message" required rows={3} placeholder="ex: congrats for this event" aria-label="Ucapan" className={input} />
        {error && <p role="alert" className="text-[13px] text-red-700">{error}</p>}
        <button disabled={sending} className="rounded bg-sage py-3 text-[12px] font-semibold tracking-[0.2em] text-cream-light disabled:opacity-60">S U B M I T   N O W</button>
      </form>
      {wishes.length > 0 && (
        <ul className="mt-2 flex max-h-80 flex-col gap-3 overflow-y-auto">
          {wishes.map((w) => (
            <li key={w.id} className="rounded-sm bg-cream-light px-4 py-3 text-[14px]">
              <p className="font-semibold">{w.fullName}</p>
              <p className="whitespace-pre-line">{w.message}</p>
            </li>
          ))}
        </ul>
      )}
      <p className="pt-2 text-center text-[15px] italic leading-[1.3]">{d.texts.blessing}</p>
    </section>
  );
}

function googleCalendarUrl(d: InvitationData) {
  const start = new Date(d.weddingDate);
  const end = new Date(start.getTime() + 6 * 3600000);
  const f = (x: Date) => x.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const names = d.people.map((p) => p.nickname).join(" & ");
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Pernikahan ${names}`)}&dates=${f(start)}/${f(end)}`;
}

function useLocalMusic(src: string) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(src);
    audio.loop = true;
    audio.volume = 0.55;
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [src]);

  function play() {
    audioRef.current?.play().catch(() => {});
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().catch(() => {});
    else audio.pause();
  }

  return { playing, play, toggle };
}

function MusicButton({ playing, toggle }: { playing: boolean; toggle: () => void }) {
  return (
    <>
      <button
        onClick={toggle}
        aria-label={playing ? "Pause music" : "Play music"}
        className="fixed bottom-6 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-sage shadow-lg transition-transform active:scale-95"
      >
        {playing ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21"/></svg>
        )}
      </button>
    </>
  );
}

export default function InvitationView({ data: d }: { data: InvitationData }) {
  const [opened, setOpened] = useState(false);
  const music = useLocalMusic(d.musicUrl);
  const groom = d.people.find((p) => p.role === "groom");
  const bride = d.people.find((p) => p.role === "bride");
  const dateText = fmtDate(d.weddingDate);

  useEffect(() => {
    document.body.style.overflow = opened ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [opened]);

  function open() {
    music.play();
    setOpened(true);
    setTimeout(() => document.getElementById("couple")?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <main className="mx-auto w-full max-w-[430px] overflow-hidden bg-cream shadow-xl">
      {opened && <MusicButton playing={music.playing} toggle={music.toggle} />}
      {/* Cover */}
      <section className="relative h-[100svh] min-h-[640px] max-h-[900px] overflow-hidden">
        {d.coverImageUrl && <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${d.coverImageUrl})` }} />}
        <div className="absolute inset-x-0 top-0 h-[62%] bg-gradient-to-b from-cream-light/95 via-cream-light/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-cream-light from-45% via-cream-light/90 to-transparent" />
        <div className="absolute inset-[14px] rounded border border-gold" />
        <div className="absolute inset-x-0 top-[12%] flex flex-col items-center gap-0.5 px-7 text-center [@media(max-height:720px)]:top-[7%]">
          <span className="text-[12px] font-semibold tracking-[0.25em]">T H E   W E D D I N G   O F</span>
          <span className="font-script text-[88px] leading-[1.05] text-name [@media(max-height:720px)]:text-[62px]">{bride?.nickname}</span>
          <span className="text-[28px] [@media(max-height:720px)]:text-[22px]">&amp;</span>
          <span className="font-script text-[88px] leading-[1.05] text-name [@media(max-height:720px)]:text-[62px]">{groom?.nickname}</span>
          <div className="flex items-center gap-3 pt-5 [@media(max-height:720px)]:pt-2"><span className="h-px w-12 bg-gold" /><span className="text-[16px] font-semibold">{dateText}</span><span className="h-px w-12 bg-gold" /></div>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3.5 px-8 pb-10">
          {d.guestName && (
            <div className="flex flex-col items-center gap-1 text-center">
              <p className="text-[16px] font-medium text-ink">Kepada Yth. <b className="font-bold">{d.guestName}</b></p>
              <p className="text-[14px] font-semibold text-sage-dark">dari {d.senderName}</p>
            </div>
          )}
          <p className="text-center text-[17px] font-medium leading-[1.4] text-ink">{d.texts.welcome}</p>
          <button onClick={open} className="h-[52px] w-full rounded-full bg-sage text-[16px] font-semibold tracking-wide text-cream-light">Buka Undangan</button>
          <span className="text-[13px] font-medium text-sage-dark">Geser ke bawah untuk melihat detail</span>
        </div>
      </section>

      {opened && (
        <div className="bg-cream">
          {/* Names + dear */}
          <section id="couple" className="relative h-[726px] overflow-hidden">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${d.closingImageUrl ?? d.coverImageUrl})` }} />
            <div className="absolute inset-x-0 top-0 h-[400px] bg-gradient-to-b from-cream-light/95 via-cream-light/90 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-[280px] bg-gradient-to-t from-cream to-transparent" />
            <div className="absolute inset-x-0 top-14 flex flex-col items-center gap-1 px-5 text-center">
              <span className="text-[12px] font-semibold tracking-[0.25em]">T H E   W E D D I N G   O F</span>
              <span className="font-script text-[44px] text-name">{groom?.nickname}</span>
              <span className="text-[20px]">&amp;</span>
              <span className="font-script text-[44px] text-name">{bride?.nickname}</span>
              <div className="flex items-center gap-2.5 pt-4"><span className="h-px w-10 bg-gold" /><span className="text-[14px] font-semibold">{dateText}</span><span className="h-px w-10 bg-gold" /></div>
            </div>
            <div className="absolute inset-x-0 top-[570px] flex flex-col items-center gap-2 text-center">
              <span className={label}>DEAR</span>
              <div className="flex items-center gap-2.5"><span className="h-px w-10 bg-gold" /><span className="max-w-[200px] text-[14px] font-semibold">{d.guestName ?? "Bapak/Ibu/Saudara/i di tempat"}</span><span className="h-px w-10 bg-gold" /></div>
              <span className="text-[13px] text-sage">dari {d.senderName}</span>
            </div>
          </section>

          {/* Quote */}
          {d.quoteText && (
            <section className="flex flex-col items-center gap-7 px-[30px] pb-12 pt-10">
              {d.photos[2] && <Reveal><div className="h-[270px] w-[230px] rounded bg-cover bg-center" style={{ backgroundImage: `url(${d.photos[2].imageUrl})` }} /></Reveal>}
              <Reveal><p className="max-w-[290px] text-center text-[15px] leading-[1.4]">“{d.quoteText}” ({d.quoteSource})</p></Reveal>
            </section>
          )}

          {groom && <PersonSection p={groom} />}
          <div className="flex justify-center pb-6 font-script text-[40px] text-sage">V</div>
          {bride && <PersonSection p={bride} />}

          {/* Gallery */}
          <section className="flex flex-col gap-4 px-[30px] pt-11">
            <span className={label}>G A L L E R Y</span>
            <h2 className="font-script text-[34px] text-name">{d.texts.galleryTitle}</h2>
            <p className="text-[15px] leading-[1.3]">{d.texts.galleryIntro}</p>
            <div className="grid grid-cols-2 gap-2.5">
              {d.photos.map((p) => (
                <Reveal key={p.id}><div className="h-[230px] rounded bg-cover bg-center" style={{ backgroundImage: `url(${p.imageUrl})` }} /></Reveal>
              ))}
            </div>
          </section>

          {/* Countdown */}
          <section className="flex flex-col items-center gap-3 px-[30px] pb-11 pt-9">
            <span className={label}>S A V E   T H E   D A T E</span>
            <h2 className="font-script text-[34px] text-name">The Big Day</h2>
            <Countdown target={d.weddingDate} />
          </section>

          {/* Events */}
          <section>
            <div className="flex flex-col items-center gap-2.5 px-[30px] pb-5 pt-7">
              <span className="text-[17px] font-semibold">{dateText}</span>
              <a href={googleCalendarUrl(d)} target="_blank" rel="noreferrer" className={pill}>S A V E   T H E   D A T E</a>
            </div>
            <div className="flex flex-col items-center gap-1 px-[30px] pb-6 pt-8">
              <span className={label}>W A K T U   &amp;   T E M P A T</span>
              <h2 className="font-script text-[36px] text-name">Order of Events</h2>
            </div>
            <div className="flex flex-col gap-7 bg-sage px-7 py-9 text-cream-light">
              {d.events.map((ev, i) => (
                <div key={ev.id} className="flex flex-col gap-7">
                  {i > 0 && <div className="flex items-center justify-center gap-2.5"><span className="h-px w-10 bg-cream-light" /><span className="text-[12px]">◇</span><span className="h-px w-10 bg-cream-light" /></div>}
                  <div className="flex flex-col items-center gap-2.5 text-center">
                    <h3 className="font-script text-[28px]">{ev.name}</h3>
                    <p className="text-[12px] font-semibold uppercase">{fmtDate(ev.startAt)}<br />AT {fmtTime(ev.startAt)}{ev.endAt ? ` – ${fmtTime(ev.endAt)}` : ""}</p>
                    <p className="text-[16px] font-semibold">{ev.venueName}</p>
                    <p className="text-[14px] text-[#e4e2d6]">{ev.address}</p>
                    {ev.mapsUrl && <a href={ev.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-cream-light px-[18px] py-[9px] text-[12px] font-semibold tracking-[0.2em]">V I E W   L O C A T I O N ↗</a>}
                  </div>
                </div>
              ))}
            </div>
          </section>

          <RsvpForm d={d} />
          <WishesSection d={d} />

          {/* Closing */}
          <section className="relative h-[660px] overflow-hidden">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${d.closingImageUrl ?? d.coverImageUrl})` }} />
            <div className="absolute inset-x-0 top-0 h-[340px] bg-gradient-to-b from-cream via-cream-light/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-[230px] bg-gradient-to-t from-cream to-transparent" />
            <div className="absolute inset-x-0 top-[70px] flex flex-col items-center gap-2.5 px-10 text-center">
              <span className="font-script text-[44px] text-sage-dark">{d.texts.closingTitle}</span>
              <p className="text-[15px] leading-[1.3]">{d.texts.closingText}</p>
              <span className="font-script text-[30px] text-sage-dark">{groom?.nickname} &amp; {bride?.nickname}</span>
            </div>
          </section>

          <footer className="flex flex-col items-center gap-2.5 py-7">
            <span className="text-[13px] text-[#8a8873]">powered by</span>
            <span className="text-[15px] font-bold">SiapUndang <span className="text-[#c0607a]">LINK</span></span>
          </footer>
        </div>
      )}
    </main>
  );
}
