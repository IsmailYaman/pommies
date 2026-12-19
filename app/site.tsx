"use client";

// One-pager in the dark "film" style (from klantenwerving-yamotion's film-site.tsx): everything follows the scroll
// position; only the logo intro and the marquee move by themselves. With "reduce motion" the video is a still image.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MotionConfig, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import "lenis/dist/lenis.css";
import { openNu, WEEK, type Tijd } from "@/lib/open";
import { euro } from "@/lib/euro";
import type { Foto, Site as SiteData, Vacature } from "@/sanity/fetch";
import { dataset, projectId } from "@/sanity/env";

const EASE = [0.2, 0.7, 0.2, 1] as const;
const LAT = 51.92857;
const LON = 4.239316;

const KNOP =
  "inline-flex h-12 items-center justify-center gap-3 rounded-full px-6 text-[13px] font-semibold uppercase tracking-[.14em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

const zigzag = (x: number) => `M${x} 30l10-16 10 16 10-16 10 16`;
const tel = (t: string) => `tel:${t.replace(/[^\d+]/g, "")}`;

export function Site({ data }: { data: SiteData }) {
  const reduce = useReducedMotion() ?? false;
  const s = data.settings ?? {};
  const info = {
    kop: s.kop ?? "Verse friet, echte burgers",
    intro: s.intro ?? "Verse patat, burgers van de grill en milkshakes in Koningshoek, Maassluis. Bestel online en haal het warm op.",
    telefoon: s.telefoon ?? "010 591 6760",
    adres: s.adres ?? "Koningshoek 92295\n3144 BA Maassluis",
    bestelUrl: s.bestelUrl ?? "https://online.byonesix.com/pommies",
    tijden: s.openingstijden ?? [],
  };
  return (
    <MotionConfig reducedMotion="user">
      {!reduce && <ReactLenis root options={{ lerp: 0.09, anchors: true }} />}
      <div style={{ "--bg": "#0f0d08", "--ink": "#f6eedc", "--soft": "rgba(246,238,220,.72)", "--line": "rgba(246,238,220,.16)", "--accent": "#dfb57a" } as CSSProperties}
        className="min-h-screen bg-[var(--bg)] font-[family-name:var(--font-sans)] text-[var(--ink)] antialiased">
        <Nav bestelUrl={info.bestelUrl} />
        <main id="top">
          <Hero kop={info.kop} telefoon={info.telefoon} bestelUrl={info.bestelUrl} tijden={info.tijden} reduce={reduce} />
          <Statement tekst={info.intro} />
          <Sfeer fotos={s.sfeerfotos ?? []} reduce={reduce} />
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8"><Band reduce={reduce} /></div>
          {data.acties.length > 0 && <Acties acties={data.acties} />}
          <Kaart menu={data.menu} bestelUrl={info.bestelUrl} reduce={reduce} />
          <WerkenBij tekst={s.werkenBij ?? "Kom ons team versterken. Geen ervaring nodig, wel zin om hard te werken en lol te hebben."}
            vacatures={data.vacatures} mail={s.sollicitatieMail} telefoon={info.telefoon} />
          <Info {...info} />
        </main>
        <footer className="px-5 py-12 text-center text-sm text-[var(--soft)]">
          <Logo className="mx-auto h-10" />
          <p className="mt-4">Snackbar Pommies · Koningshoek, Maassluis · KvK 34100647</p>
          <a href="#werken-bij" className="mt-3 inline-flex min-h-11 items-center underline-offset-4 hover:underline">Werken bij Pommies</a>
        </footer>
      </div>
    </MotionConfig>
  );
}

function Logo({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- small static PNG, no resizing needed
  return <img src="/logo.png" alt="Pommies" width={1024} height={300} className={`w-auto ${className ?? ""}`} />;
}

function Pijl() {
  return <svg aria-hidden width="20" height="12" viewBox="0 0 22 12" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M0 6h20M15 1l5 5-5 5" /></svg>;
}

function Bestel({ url, className }: { url: string; className: string }) {
  return <a href={url} target="_blank" rel="noopener" className={`${KNOP} ${className}`}>Bestel online <Pijl /></a>;
}

/** Zigzag border that draws itself once it scrolls into view. */
function Band({ reduce }: { reduce: boolean }) {
  const n = 60;
  return (
    <div aria-hidden className="overflow-hidden">
      <svg viewBox={`0 0 ${n * 40} 44`} preserveAspectRatio="xMinYMid slice" fill="none" stroke="currentColor" strokeWidth={2}
        strokeLinecap="round" strokeLinejoin="round" className="h-9 w-full text-[var(--accent)]">
        {Array.from({ length: n }, (_, i) => (
          <motion.path key={i} d={zigzag(i * 40)} initial={reduce ? false : { pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE, delay: Math.min(i, 36) * 0.025 }} />
        ))}
      </svg>
    </div>
  );
}

/** "Nu open · tot 22:00": computed after load (visitor's clock, Dutch time), refreshed every minute. */
function OpenBadge({ tijden }: { tijden: Tijd[] }) {
  const [status, setStatus] = useState<ReturnType<typeof openNu>>(null);
  useEffect(() => {
    const t = () => setStatus(openNu(tijden, new Date()));
    const eerst = setTimeout(t, 0);
    const id = setInterval(t, 60_000);
    return () => { clearTimeout(eerst); clearInterval(id); };
  }, [tijden]);
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-black/35 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[.14em] backdrop-blur-sm">
      <span aria-hidden className={`size-2 rounded-full ${status.open ? "bg-emerald-400 motion-safe:animate-pulse" : "bg-[var(--soft)]"}`} />
      {status.tekst}
    </span>
  );
}

function Nav({ bestelUrl }: { bestelUrl: string }) {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 40));
  return (
    <header className={`fixed inset-x-0 top-0 z-30 transition-colors duration-500 ${solid ? "bg-[var(--bg)]/80 backdrop-blur-md" : ""}`}>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-4 sm:px-7">
        <a href="#top" aria-label="Pommies, naar boven"><Logo className="h-8 sm:h-9" /></a>
        <nav aria-label="Hoofdmenu" className="ml-auto hidden gap-8 text-[13px] font-semibold uppercase tracking-[.14em] md:flex">
          <a href="#menu" className="hover:text-[var(--accent)]">Menu</a>
          <a href="#tijden" className="hover:text-[var(--accent)]">Tijden</a>
          <a href="#contact" className="hover:text-[var(--accent)]">Route</a>
          <a href="#werken-bij" className="hover:text-[var(--accent)]">Werken bij</a>
        </nav>
        <Bestel url={bestelUrl} className="ml-auto h-10 shrink-0 border-[1.5px] border-[var(--accent)] px-4 text-[11px] text-[var(--accent)] md:ml-0 md:px-5 md:text-[12px]" />
      </div>
    </header>
  );
}

function Hero({ kop, telefoon, bestelUrl, tijden, reduce }: { kop: string; telefoon: string; bestelUrl: string; tijden: Tijd[]; reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: s } = useScroll({ target: ref, offset: ["start start", "end end"] });
  // Scroll story: the video shrinks into a card, the headline slides away.
  const scale = useTransform(s, [0, 0.7], [1, reduce ? 1 : 0.62]);
  const radius = useTransform(s, [0, 0.7], [0, 28]);
  const kopY = useTransform(s, [0, 0.4], ["0vh", "-14vh"]);
  const kopOp = useTransform(s, [0.05, 0.35], [1, 0]);
  const waas = useTransform(s, [0.1, 0.6], [1, 0.35]);

  return (
    <section ref={ref} aria-label="Welkom" className={reduce ? "relative" : "relative h-[200svh]"}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div style={{ scale, borderRadius: radius }} className="absolute inset-0 overflow-hidden will-change-transform">
          {reduce ? (
            // eslint-disable-next-line @next/next/no-img-element -- static poster, same file as the video poster
            <img src="/hero-poster.jpg" alt="" className="h-full w-full object-cover" />
          ) : (
            <video src="/hero.mp4" poster="/hero-poster.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden className="h-full w-full object-cover" />
          )}
          <motion.div style={{ opacity: waas }} className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-black/30 to-black/45" />
        </motion.div>

        <motion.div style={{ y: kopY, opacity: kopOp }} className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-4 pb-[9svh] sm:px-7">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.15 }}
            className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <OpenBadge tijden={tijden} />
            <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)] sm:text-sm">Snackbar · Maassluis</p>
          </motion.div>
          {/* Logo is the name; it wipes in from left to right like handwriting. */}
          <h1>
            <motion.span className="block w-[min(88vw,760px)]" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}>
              <Logo className="h-auto w-full" />
            </motion.span>
            <span className="mt-4 block font-[family-name:var(--font-kop)] text-[clamp(1.8rem,4.6vw,3.6rem)] uppercase leading-[1]">{kop}</span>
          </h1>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.9 }}
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Bestel url={bestelUrl} className="bg-[var(--accent)] text-black" />
            <a href={tel(telefoon)} className="text-[13px] font-semibold uppercase tracking-[.14em] text-[var(--soft)] hover:text-[var(--ink)]">Bel {telefoon}</a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/** Big sentence that lights up word by word while scrolling. */
function Statement({ tekst }: { tekst: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const woorden = tekst.split(" ");
  return (
    <section aria-label="Over Pommies" className="mx-auto max-w-[1200px] px-5 py-[16svh] sm:px-8">
      <p ref={ref} className="font-[family-name:var(--font-kop)] text-[clamp(2rem,5.2vw,4.8rem)] uppercase leading-[1.04]">
        {woorden.map((w, i) => <Woord key={i} p={scrollYProgress} van={i / woorden.length} tot={(i + 1) / woorden.length}>{w}</Woord>)}
      </p>
    </section>
  );
}

function Woord({ p, van, tot, children }: { p: MotionValue<number>; van: number; tot: number; children: string }) {
  const opacity = useTransform(p, [van, tot], [0.14, 1]);
  return <><motion.span style={{ opacity }}>{children}</motion.span>{" "}</>;
}

const fotoUrl = createImageUrlBuilder({ projectId, dataset });
const bron = (f: Foto) => f as unknown as SanityImageSource; // crop/hotspot come straight from Sanity

/**
 * Sfeerfoto's from Studio. A real horizontal scroller (swipe, trackpad, arrow buttons) that also drifts sideways
 * while you scroll the page, so it moves on its own and can still be scrolled by hand. Click opens the lightbox.
 */
function Sfeer({ fotos, reduce }: { fotos: Foto[]; reduce: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const lijst = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const { scrollY } = useScroll();
  const vorige = useRef(0);
  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - vorige.current;
    vorige.current = y;
    const el = lijst.current, sectie = ref.current;
    if (reduce || !el || !sectie) return;
    const r = sectie.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight || Math.abs(delta) > window.innerHeight / 2) return; // skip anchor jumps
    // One pass of the section through the viewport sweeps the whole strip; manual scrolling just shifts the start point.
    el.scrollLeft += (delta * (el.scrollWidth - el.clientWidth)) / (r.height + window.innerHeight);
  });
  const schuif = (richting: 1 | -1) => {
    const el = lijst.current;
    el?.scrollBy({ left: richting * (el.firstElementChild?.clientWidth ?? 300), behavior: reduce ? "auto" : "smooth" });
  };
  if (!fotos.length) return null;
  return (
    <section ref={ref} aria-label="Sfeerfoto's" className="py-[4svh]">
      <ul ref={lijst} className={`flex gap-4 overflow-x-auto px-5 [scrollbar-width:none] sm:gap-6 sm:px-8 ${reduce ? "snap-x snap-mandatory" : ""}`}>
        {fotos.map((f, i) => (
          <li key={f._key} className="w-[68vw] shrink-0 snap-start sm:w-[38vw] lg:w-[26vw]">
            <button type="button" onClick={() => setOpen(i)} aria-label={`Foto vergroten: ${f.alt ?? "sfeerfoto"}`}
              className="block w-full cursor-zoom-in overflow-hidden rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN crops and resizes */}
              <img src={fotoUrl.image(bron(f)).width(900).height(1125).fit("crop").auto("format").url()}
                srcSet={[600, 900].map((w) => `${fotoUrl.image(bron(f)).width(w).height(w * 1.25).fit("crop").auto("format").url()} ${w}w`).join(", ")}
                sizes="(min-width: 1024px) 26vw, (min-width: 640px) 38vw, 68vw"
                alt={f.alt ?? ""} width={900} height={1125} loading="lazy" decoding="async"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-[1.03]" />
            </button>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-5 flex max-w-[1440px] justify-end gap-3 px-5 sm:px-8">
        {([-1, 1] as const).map((r) => (
          <button key={r} type="button" onClick={() => schuif(r)} aria-label={r < 0 ? "Vorige foto's" : "Volgende foto's"}
            className="grid size-11 place-items-center rounded-full border border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)]">
            <span className={r < 0 ? "rotate-180" : ""}><Pijl /></span>
          </button>
        ))}
      </div>
      {open !== null && <Lightbox fotos={fotos} start={open} sluit={() => setOpen(null)} />}
    </section>
  );
}

/** Full-size photo in a native modal <dialog>: Esc or a click outside closes it, arrow keys browse. */
function Lightbox({ fotos, start, sluit }: { fotos: Foto[]; start: number; sluit: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(start);
  const lenis = useLenis();
  const ga = (stap: number) => setI((n) => (n + stap + fotos.length) % fotos.length);
  useEffect(() => {
    ref.current?.showModal();
    lenis?.stop(); // keep the page still behind the dialog
    return () => lenis?.start();
  }, [lenis]);
  const f = fotos[i];
  return (
    <dialog ref={ref} onClose={sluit} aria-label="Foto" data-lenis-prevent
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => { if (e.key === "ArrowRight") ga(1); if (e.key === "ArrowLeft") ga(-1); }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/90 p-0 text-[var(--ink)] backdrop:bg-black/80">
      <div className="pointer-events-none flex h-full items-center justify-center p-4 sm:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN resizes */}
        <img src={fotoUrl.image(bron(f)).width(1800).fit("max").auto("format").url()} alt={f.alt ?? ""}
          className="pointer-events-auto max-h-full max-w-full rounded-2xl object-contain" />
      </div>
      <button type="button" onClick={() => ref.current?.close()} aria-label="Sluiten" autoFocus
        className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-black/60 text-2xl leading-none hover:text-[var(--accent)]">×</button>
      {fotos.length > 1 && ([-1, 1] as const).map((r) => (
        <button key={r} type="button" onClick={() => ga(r)} aria-label={r < 0 ? "Vorige foto" : "Volgende foto"}
          className={`absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/60 hover:text-[var(--accent)] ${r < 0 ? "left-4" : "right-4"}`}>
          <span className={r < 0 ? "rotate-180" : ""}><Pijl /></span>
        </button>
      ))}
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-sm tabular-nums text-[var(--soft)]">{i + 1} / {fotos.length}</p>
    </dialog>
  );
}

function WerkenBij({ tekst, vacatures, mail, telefoon }: { tekst: string; vacatures: Vacature[]; mail?: string; telefoon: string }) {
  const link = (titel?: string) =>
    mail ? `mailto:${mail}?subject=${encodeURIComponent(titel ? `Sollicitatie: ${titel}` : "Open sollicitatie")}` : tel(telefoon);
  return (
    <section id="werken-bij" aria-labelledby="werken-titel" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 pb-[12svh] sm:px-8">
      <div className="border-t border-[var(--line)] pt-[10svh]">
        <h2 id="werken-titel" className="font-[family-name:var(--font-kop)] text-[clamp(2.6rem,6vw,5.5rem)] uppercase leading-[.95]">Werken bij Pommies</h2>
        <p className="mt-5 max-w-xl text-lg text-[var(--soft)]">{tekst}</p>
        {vacatures.length > 0 && <div className="mt-10 grid gap-6 md:grid-cols-2">
          {vacatures.map((v) => (
            <article key={v._id} className="flex flex-col rounded-3xl border border-[var(--line)] p-6">
              {v.soort && <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)]">{v.soort}</p>}
              <h3 className="mt-2 font-[family-name:var(--font-kop)] text-3xl uppercase leading-none">{v.titel}</h3>
              {v.tekst && <p className="mt-3 whitespace-pre-line text-[var(--soft)]">{v.tekst}</p>}
              <a href={link(v.titel)} className={`${KNOP} mt-6 self-start bg-[var(--accent)] text-black`}>Solliciteer <Pijl /></a>
            </article>
          ))}
        </div>}
        {!vacatures.length && <p className="mt-8 text-lg">Er staan nu geen vacatures open. Een open sollicitatie is altijd welkom.</p>}
        <a href={link()} className={`${KNOP} mt-8 border-[1.5px] border-[var(--accent)] text-[var(--accent)]`}>
          {mail ? "Stuur een open sollicitatie" : `Bel ons: ${telefoon}`} <Pijl />
        </a>
      </div>
    </section>
  );
}

function Acties({ acties }: { acties: SiteData["acties"] }) {
  return (
    <section aria-label="Acties" className="mx-auto grid max-w-[1200px] gap-6 px-5 pt-[10svh] sm:px-8 md:grid-cols-2">
      {acties.map((a) => (
        <motion.article key={a._id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.9, ease: EASE }} className="overflow-hidden rounded-3xl border border-[var(--accent)]">
          {a.afbeelding && (
            // eslint-disable-next-line @next/next/no-img-element -- Sanity image CDN resizes via query params
            <img src={`${a.afbeelding}?w=1200&h=675&fit=crop&auto=format`} alt="" loading="lazy" className="aspect-video w-full object-cover" />
          )}
          <div className="p-6">
            <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)]">Actie</p>
            <h2 className="mt-2 font-[family-name:var(--font-kop)] text-4xl uppercase leading-none">{a.titel}</h2>
            {a.tekst && <p className="mt-3 text-[var(--soft)]">{a.tekst}</p>}
          </div>
        </motion.article>
      ))}
    </section>
  );
}

const ZICHTBAAR = 8; // items per category shown directly; the rest behind "Nog n producten"

function Kaart({ menu, bestelUrl, reduce }: { menu: SiteData["menu"]; bestelUrl: string; reduce: boolean }) {
  const item = (p: SiteData["menu"][number]["producten"][number]) => (
    <div className="flex items-center gap-4">
      {/* Cut-out PNGs from onesix; ?width= makes their CDN serve a small AVIF/WebP. Empty slot keeps names aligned. */}
      <span className="size-14 shrink-0 sm:size-16">
        {p.afbeelding && (
          // eslint-disable-next-line @next/next/no-img-element -- onesix CDN already resizes
          <img src={`${p.afbeelding}?width=128`} srcSet={`${p.afbeelding}?width=128 128w, ${p.afbeelding}?width=256 256w`} sizes="64px"
            alt="" width={64} height={64} loading="lazy" decoding="async"
            className={`size-full object-contain ${p.uitverkocht ? "opacity-35 grayscale" : ""}`} />
        )}
      </span>
      <div className="flex min-w-0 flex-1 items-baseline gap-3">
        <span className={`text-lg font-medium ${p.uitverkocht ? "text-[var(--soft)] line-through" : ""}`}>{p.naam}</span>
        <span aria-hidden className="mb-1 flex-1 border-b border-dotted border-[var(--line)]" />
        {p.uitverkocht ? (
          <span className="text-[12px] font-semibold uppercase tracking-[.14em] text-[var(--soft)]">Uitverkocht</span>
        ) : p.prijsCenten !== undefined && <span className="shrink-0 tabular-nums">€ {euro(p.prijsCenten)}</span>}
      </div>
    </div>
  );
  return (
    <section id="menu" aria-labelledby="menu-titel" className="mx-auto grid max-w-[1200px] scroll-mt-20 gap-12 px-5 py-[14svh] sm:px-8 md:grid-cols-[1fr_1.4fr]">
      <div className="md:sticky md:top-28 md:self-start">
        <h2 id="menu-titel" className="font-[family-name:var(--font-kop)] text-[clamp(2.6rem,6vw,5.5rem)] uppercase leading-[.95]">Menu</h2>
        <p className="mt-5 max-w-sm text-[var(--soft)]">Altijd de actuele prijzen. Bestel online en haal je bestelling warm op.</p>
        <Bestel url={bestelUrl} className="mt-6 bg-[var(--accent)] text-black" />
        <nav aria-label="Menucategorieën" className="mt-8 flex max-w-sm flex-wrap gap-2">
          {menu.map((c) => (
            <a key={c._id} href={`#${c._id}`} className="inline-flex min-h-11 items-center rounded-full border border-[var(--line)] px-4 text-[12px] font-semibold uppercase tracking-[.12em] hover:border-[var(--accent)] hover:text-[var(--accent)]">
              {c.naam}
            </a>
          ))}
        </nav>
        <div className="mt-8 hidden max-w-sm md:block"><Band reduce={reduce} /></div>
      </div>
      <div className="grid gap-14">
        {menu.map((c) => (
          <div key={c._id} id={c._id} className="scroll-mt-24">
            <motion.h3 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, ease: EASE }}
              className="font-[family-name:var(--font-kop)] text-3xl uppercase text-[var(--accent)]">
              {c.naam}
            </motion.h3>
            <ul className="mt-5 grid gap-4">
              {c.producten.slice(0, ZICHTBAAR).map((p, i) => (
                <motion.li key={p._key} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.9, ease: EASE, delay: 0.06 * i }}>
                  {item(p)}
                </motion.li>
              ))}
            </ul>
            {c.producten.length > ZICHTBAAR && (
              <details className="group mt-4">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center text-[13px] font-semibold uppercase tracking-[.14em] text-[var(--accent)] [&::-webkit-details-marker]:hidden">
                  <span className="group-open:hidden">Nog {c.producten.length - ZICHTBAAR} producten</span>
                  <span className="hidden group-open:inline">Minder tonen</span>
                </summary>
                <ul className="mt-4 grid gap-4">{c.producten.slice(ZICHTBAAR).map((p) => <li key={p._key}>{item(p)}</li>)}</ul>
              </details>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function Info({ telefoon, adres, tijden }: { telefoon: string; adres: string; tijden: Tijd[] }) {
  const kop = "text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)]";
  const route = `https://www.google.com/maps/dir/?api=1&destination=${LAT},${LON}`;
  const dagen = WEEK.map((dag) => tijden.find((t) => t.dag === dag)).filter((t) => t !== undefined);
  return (
    <section aria-label="Openingstijden en route" className="border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-[12svh] sm:px-8 md:grid-cols-2">
        <div id="tijden" className="scroll-mt-24">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className={kop}>Openingstijden</h2>
            <OpenBadge tijden={tijden} />
          </div>
          {dagen.length ? (
            <dl className="mt-5 grid max-w-sm grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-lg">
              {dagen.map((t) => (
                <div key={t.dag} className="contents">
                  <dt className="capitalize">{t.dag}</dt>
                  <dd className="tabular-nums text-[var(--soft)]">{t.gesloten ? "Gesloten" : `${t.open} – ${t.dicht}`}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-5 text-lg text-[var(--soft)]">Bel ons voor de actuele openingstijden.</p>
          )}
          <h2 className={`${kop} mt-12`}>Contact</h2>
          <address className="mt-5 grid gap-2 text-lg not-italic">
            <span className="whitespace-pre-line">{adres}</span>
            <a className="underline-offset-4 hover:underline" href={tel(telefoon)}>{telefoon}</a>
          </address>
        </div>
        <div id="contact" className="scroll-mt-24">
          <h2 className={kop}>Route</h2>
          {/* Static image stitched once from OpenStreetMap tiles: no embed, so no cookies and no consent banner. */}
          <a href={route} target="_blank" rel="noopener noreferrer" className="mt-5 block overflow-hidden rounded-3xl border border-[var(--line)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static file, already sized */}
            <img src="/kaart.webp" alt="Kaart: Pommies in winkelcentrum Koningshoek, Maassluis" width={1200} height={900} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </a>
          <p className="mt-2 text-xs text-[var(--soft)]">Kaart © <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers</p>
          <a href={route} target="_blank" rel="noopener noreferrer" className={`${KNOP} mt-6 border-[1.5px] border-[var(--accent)] text-[var(--accent)]`}>
            Plan je route <Pijl />
          </a>
        </div>
      </div>
      {/* Marquee: the name runs on endlessly (stands still with "reduce motion"). */}
      <div aria-hidden className="overflow-hidden border-y border-[var(--line)] py-6">
        <motion.div className="flex w-max gap-12 whitespace-nowrap font-[family-name:var(--font-kop)] text-[clamp(3rem,9vw,8rem)] uppercase leading-none"
          animate={{ x: ["0%", "-50%"] }} transition={{ duration: 28, ease: "linear", repeat: Infinity }}>
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="flex items-center gap-12">
              Friet · Burgers · Shakes
              <svg viewBox="0 0 40 44" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-[.55em] w-auto text-[var(--accent)]"><path d={zigzag(0)} /></svg>
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
