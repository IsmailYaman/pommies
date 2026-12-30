"use client";

// One-pager in the dark "film" style (from klantenwerving-yamotion's film-site.tsx): everything follows the scroll
// position; only the logo intro and the marquee move by themselves. With "reduce motion" the video is a still image.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, easeInOut, easeOut, motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { ReactLenis, useLenis } from "lenis/react";
import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import "lenis/dist/lenis.css";
import { datumNl, openNu, WEEK, type Afwijking, type Tijd } from "@/lib/open";
import { euro } from "@/lib/euro";
import type { Foto, Site as SiteData, Vacature } from "@/sanity/fetch";
import { dataset, projectId } from "@/sanity/env";

const EASE = [0.2, 0.7, 0.2, 1] as const;

const KNOP =
  "inline-flex h-12 items-center justify-center gap-3 rounded-full px-6 text-[13px] font-semibold uppercase tracking-[.14em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

// Pommies' own Google Maps listing; coordinates sent people to the café next door.
const ROUTE = "https://maps.app.goo.gl/e1uc1KjA1c1rUKgX6";

const zigzag = (x: number) => `M${x} 30l10-16 10 16 10-16 10 16`;
const tel = (t: string) => `tel:${t.replace(/[^\d+]/g, "")}`;

// Fallbacks for texts the owner edits in Studio; the site still reads well with an empty Studio.
const WERKEN = "Kom ons team versterken. Geen ervaring nodig, wel zin om hard te werken en lol te hebben.";
const GEEN_VACATURES = "Er staan nu geen vacatures open. Een open sollicitatie is altijd welkom.";

/** Values every page needs, with fallbacks for an empty Studio. */
function basis(data: SiteData) {
  const s = data.settings ?? {};
  return { s, telefoon: s.telefoon ?? "010 591 6760", bestelUrl: s.bestelUrl ?? "https://online.byonesix.com/pommies" };
}

export function Site({ data }: { data: SiteData }) {
  const reduce = useReducedMotion() ?? false;
  const { s, telefoon, bestelUrl } = basis(data);
  const info = {
    kop: s.kop ?? "Verse friet, echte burgers",
    intro: s.intro?.trim(), // empty in Studio = no intro sentence on the site
    telefoon,
    adres: s.adres ?? "Koningshoek 92295\n3144 BA Maassluis",
    bestelUrl,
    tijden: s.openingstijden ?? [],
    dicht: s.gesloten ?? [],
  };
  // Categories picked in Studio go first (in that order); the rest keep the onesix order.
  const eerst = s.menuBovenaan ?? [];
  const plek = (id: string) => (eerst.includes(id) ? eerst.indexOf(id) : eerst.length);
  const menu = [...data.menu].sort((a, b) => plek(a._id) - plek(b._id));
  const uitleg = Object.fromEntries((s.menuUitleg ?? []).map((u) => [u.id, u.tekst]));
  const productUitleg = Object.fromEntries((s.productUitleg ?? []).map((u) => [u.product.trim().toLowerCase(), u.tekst]));
  const blokken = data.acties.filter((a) => a.soort !== "mededeling");
  return (
    <Schil data={data} thuis skip={["#menu", "Naar het menu"]}>
      <main id="top">
        <Hero kop={info.kop} ondertitel={s.ondertitel?.trim()} telefoon={info.telefoon} bestelUrl={info.bestelUrl} tijden={info.tijden} dicht={info.dicht} fotos={s.heroFotos ?? []} reduce={reduce}
          video={s.heroVideo ?? "/hero.mp4"} poster={s.heroPoster} />
        <Snel tijden={info.tijden} dicht={info.dicht} />
        {blokken.length > 0 && <Acties acties={blokken} />}
        <Kaart menu={menu} intro={s.menuIntro?.trim()} uitleg={uitleg} productUitleg={productUitleg} bestelUrl={info.bestelUrl} reduce={reduce} />
        {/* The intro sentence comes after the prices: hungry visitors see the menu first. */}
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8"><Band reduce={reduce} /></div>
        {info.intro && <Statement tekst={info.intro} />}
        <Sfeer fotos={s.sfeerfotos ?? []} reduce={reduce} />
        <Info {...info} routeTip={s.routeTip} goedOmTeWeten={s.goedOmTeWeten ?? []} />
        <WerkenBij tekst={s.werkenBij ?? WERKEN} geen={s.geenVacatures ?? GEEN_VACATURES} vacatures={data.vacatures} />
      </main>
    </Schil>
  );
}

/** The frame every page shares: colours, smooth scroll, header, closing order block, footer and the phone bar. */
function Schil({ data, thuis = false, skip, children }: { data: SiteData; thuis?: boolean; skip: [string, string]; children: ReactNode }) {
  const reduce = useReducedMotion() ?? false;
  const { s, telefoon, bestelUrl } = basis(data);
  const mededeling = data.acties.find((a) => a.soort === "mededeling"); // newest one; one bar is enough
  const p = thuis ? "" : "/"; // on other pages, section links go back to the one-pager
  return (
    <MotionConfig reducedMotion="user">
      {!reduce && <ReactLenis root options={{ lerp: 0.09, anchors: true }} />}
      <div style={{ "--bg": "#0f0d08", "--ink": "#f6eedc", "--soft": "rgba(246,238,220,.72)", "--line": "rgba(246,238,220,.16)", "--accent": "#dfb57a" } as CSSProperties}
        className="min-h-screen bg-[var(--bg)] pb-[calc(4rem+env(safe-area-inset-bottom))] font-[family-name:var(--font-sans)] text-[var(--ink)] antialiased lg:pb-0">
        {/* Skip link: parked above the screen, slides in on keyboard focus (same size in every state). */}
        <a href={skip[0]} className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-black transition-transform focus:translate-y-0">{skip[1]}</a>
        <Nav bestelUrl={bestelUrl} p={p} vacatures={data.vacatures.length} />
        {children}
        <footer className="px-5 py-12 text-center text-sm text-[var(--soft)]">
          {/* End on ordering, not on hiring. */}
          <div className="mb-14 flex flex-col items-center gap-5 text-[var(--ink)]">
            {s.slotKop?.trim() && <p className="font-[family-name:var(--font-kop)] text-[clamp(2rem,5vw,3.5rem)] uppercase leading-none">{s.slotKop}</p>}
            <Bestel url={bestelUrl} className="bg-[var(--accent)] text-black" />
          </div>
          <Logo className="mx-auto h-10" />
          {s.footerTekst?.trim() && <p className="mt-4 text-pretty">{s.footerTekst}</p>}
          <nav aria-label="Footer" className="mt-3 flex flex-wrap justify-center gap-x-6">
            {/* Socials come from Studio; an empty field hides the link. */}
            {([[tel(telefoon), `Bel ${telefoon}`], [`${p}#tijden`, "Openingstijden"], [s.facebook, "Facebook"], [s.instagram, "Instagram"], ["/werken-bij", "Werken bij Pommies"]]
              .filter((l): l is [string, string] => !!l[0])).map(([href, label]) => (
              <a key={href} href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:text-[var(--ink)] hover:underline">{label}</a>
            ))}
          </nav>
        </footer>
        <Actiebalk telefoon={telefoon} bestelUrl={bestelUrl} p={p} />
        {mededeling && <Melding m={mededeling} />}
      </div>
    </MotionConfig>
  );
}

/** /werken-bij: every open vacancy in full, then one clear way to apply. */
export function WerkenBijPagina({ data }: { data: SiteData }) {
  const { s, telefoon } = basis(data);
  const mail = s.sollicitatieMail;
  const n = data.vacatures.length;
  const foto = s.werkenBijFoto ?? s.sfeerfotos?.[1] ?? s.sfeerfotos?.[0];
  const mailNaar = (titel?: string) => `mailto:${mail}?subject=${encodeURIComponent(titel ? `Sollicitatie: ${titel}` : "Open sollicitatie")}`;
  const kop = "font-[family-name:var(--font-kop)] uppercase";
  return (
    <Schil data={data} skip={["#vacatures", "Naar de vacatures"]}>
      <main id="top" className="mx-auto max-w-[1200px] px-5 pb-[10svh] pt-32 sm:px-8 md:pt-44">
        <h1 className={`${kop} text-[clamp(3rem,9vw,7.5rem)] leading-[.9]`}>Werken bij Pommies</h1>
        <p className="mt-6 max-w-xl text-pretty text-lg text-[var(--soft)] sm:text-xl">{s.werkenBij ?? WERKEN}</p>

        <section id="vacatures" aria-labelledby="vacatures-titel" className="mt-[9svh] scroll-mt-24">
          <h2 id="vacatures-titel" className="text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)]">
            {n ? `${n} open ${n === 1 ? "vacature" : "vacatures"}` : "Vacatures"}
          </h2>
          <div className="mt-5 border-b border-[var(--line)]">
            {n ? data.vacatures.map((v) => (
              <article key={v._id} id={v._id} className="grid scroll-mt-28 gap-5 border-t border-[var(--line)] py-10 md:grid-cols-[1fr_1.3fr] md:gap-16 md:py-14">
                <div>
                  <h3 className={`${kop} text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[.95]`}>{v.titel}</h3>
                  {v.soort && <p className="mt-3 text-pretty text-[var(--soft)]">{v.soort}</p>}
                  {mail && <a href={mailNaar(v.titel)} className={`${KNOP} mt-6 border-[1.5px] border-[var(--accent)] text-[var(--accent)]`}>Solliciteer <Pijl /></a>}
                </div>
                {v.tekst && <p className="whitespace-pre-line text-pretty text-lg leading-relaxed text-[var(--soft)]">{v.tekst}</p>}
              </article>
            )) : (
              <p className="border-t border-[var(--line)] py-10 text-lg">{s.geenVacatures ?? GEEN_VACATURES}</p>
            )}
          </div>
        </section>

        {/* One place to apply instead of a phone button on every card. Photo from Studio, else a sfeerfoto. */}
        <section aria-labelledby="solliciteren-titel" className="mt-[8svh] grid overflow-hidden rounded-3xl bg-[var(--accent)] text-black md:grid-cols-[1.3fr_1fr]">
          {/* The text sets the panel height; the photo fills its column (absolute), so a tall photo never adds empty gold. */}
          {foto && (
            <div className="relative aspect-[16/10] md:order-last md:aspect-auto">
              {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN crops and resizes */}
              <img src={fotoUrl.image(bron(foto)).width(900).height(900).fit("crop").auto("format").url()}
                srcSet={[600, 900].map((w) => `${fotoUrl.image(bron(foto)).width(w).height(w).fit("crop").auto("format").url()} ${w}w`).join(", ")}
                sizes="(min-width: 768px) 40vw, 100vw" alt={foto.alt ?? ""} width={900} height={900} loading="lazy" decoding="async"
                className="absolute inset-0 size-full object-cover object-[50%_30%]" />
            </div>
          )}
          <div className="flex flex-col justify-center px-6 py-10 sm:px-12 sm:py-14 md:min-h-[340px]">
            <h2 id="solliciteren-titel" className={`${kop} text-[clamp(2.4rem,5vw,4rem)] leading-none`}>Zo solliciteer je</h2>
            <p className="mt-4 max-w-xl text-pretty text-lg">
              {s.solliciterenTekst ?? `${mail ? "Mail of bel ons" : "Bel ons"}, of loop even binnen in de zaak. Vertel wie je bent en wanneer je kunt werken.`}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={tel(telefoon)} className={`${KNOP} bg-black text-[var(--accent)] focus-visible:outline-black!`}>Bel {telefoon}</a>
              {mail && <a href={mailNaar()} className={`${KNOP} border-[1.5px] border-black focus-visible:outline-black!`}>Mail je sollicitatie</a>}
              <a href={ROUTE} target="_blank" rel="noopener noreferrer" className={`${KNOP} border-[1.5px] border-black/40 hover:border-black focus-visible:outline-black!`}>Route naar de zaak</a>
            </div>
          </div>
        </section>
      </main>
    </Schil>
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

/** The visitor's clock, set after load (so server and client render the same) and refreshed every minute. */
function useNu() {
  const [nu, setNu] = useState<Date | null>(null);
  useEffect(() => {
    const t = () => setNu(new Date());
    const eerst = setTimeout(t, 0);
    const id = setInterval(t, 60_000);
    return () => { clearTimeout(eerst); clearInterval(id); };
  }, []);
  return nu;
}

/** "Nu open · tot 22:00", in Dutch time; extra closed dates from Studio win over the weekly hours. */
function OpenBadge({ tijden, dicht }: { tijden: Tijd[]; dicht: Afwijking[] }) {
  const nu = useNu();
  const status = nu && openNu(tijden, nu, dicht);
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-black/35 px-3.5 py-1.5 text-[13px] font-semibold uppercase tracking-[.12em] backdrop-blur-sm">
      <span aria-hidden className={`size-2 rounded-full ${status.open ? "bg-emerald-400 motion-safe:animate-pulse" : "bg-[var(--soft)]"}`} />
      {status.tekst}
    </span>
  );
}

/** Matches a CSS media query; false during server render. */
function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => matchMedia(query).matches,
    () => false,
  );
}

type Verbinding = { saveData?: boolean; effectiveType?: string };
/** True on Save-Data or a 2G/3G connection, false otherwise, null during the server render (not known yet). */
function useZuinig() {
  return useSyncExternalStore<boolean | null>(
    () => () => {},
    () => {
      const c = (navigator as Navigator & { connection?: Verbinding }).connection;
      return !!c && (!!c.saveData || /2g|3g/.test(c.effectiveType ?? ""));
    },
    () => null,
  );
}

const ICOON = {
  menu: "M4 6h16M4 12h16M4 18h10",
  bel: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  route: "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  bestel: "M6 8h12l-1 12H7L6 8zM9 8V6a3 3 0 0 1 6 0v2",
  melding: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2zM10 21h4",
  sluit: "M6 6l12 12M18 6L6 18",
};

function Icoon({ d }: { d: string }) {
  return <svg aria-hidden width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
}

/** Phone and tablet bar at the bottom: the four things snackbar visitors come for, within thumb reach. */
function Actiebalk({ telefoon, bestelUrl, p }: { telefoon: string; bestelUrl: string; p: string }) {
  const item = "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-[12px] font-semibold uppercase tracking-[.1em]";
  return (
    <nav aria-label="Snelmenu" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-[var(--line)] bg-[var(--bg)]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
      <a href={`${p}#menu`} className={item}><Icoon d={ICOON.menu} />Menu</a>
      <a href={tel(telefoon)} className={item}><Icoon d={ICOON.bel} />Bel</a>
      <a href={ROUTE} target="_blank" rel="noopener noreferrer" className={item}><Icoon d={ICOON.route} />Route</a>
      <a href={bestelUrl} target="_blank" rel="noopener" className={`${item} my-1.5 rounded-2xl bg-[var(--accent)] text-black`}><Icoon d={ICOON.bestel} />Bestel</a>
    </nav>
  );
}

/**
 * Announcement ("Dicht met kerst") as a card fixed bottom-right, clear of the hero buttons (phones: above the bottom bar). Closing it leaves a
 * small "Let op" button that opens it again. Closed stays closed on later visits until the text changes.
 */
function Melding({ m }: { m: SiteData["acties"][number] }) {
  const sleutel = `${m._id}:${m.titel}:${m.tekst ?? ""}`;
  const [open, setOpen] = useState<boolean>();
  useEffect(() => {
    let dicht = false;
    try { dicht = localStorage.getItem("pommies-melding") === sleutel; } catch {} // private mode: just show it
    const t = setTimeout(() => setOpen(!dicht), 600); // after the first paint, so it arrives instead of being there
    return () => clearTimeout(t);
  }, [sleutel]);
  const zet = (o: boolean) => {
    setOpen(o);
    try { if (o) localStorage.removeItem("pommies-melding"); else localStorage.setItem("pommies-melding", sleutel); } catch {}
  };
  const plek = "fixed right-3 z-40 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] sm:right-6 lg:bottom-6";
  return (
    <AnimatePresence mode="wait" initial={false}>
      {open === true && (
        <motion.aside key="kaart" aria-label="Melding" className={`${plek} left-3 max-w-sm rounded-2xl bg-[var(--accent)] p-5 pr-14 text-black shadow-[0_12px_32px_rgba(0,0,0,.45)] sm:left-auto`}
          initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, transition: { duration: 0.2 } }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
          <p className="flex items-center gap-2 font-[family-name:var(--font-kop)] text-2xl uppercase leading-none"><Icoon d={ICOON.melding} />{m.titel}</p>
          {m.tekst && <p className="mt-2 text-pretty leading-snug">{m.tekst}</p>}
          <button type="button" onClick={() => zet(false)} aria-label="Melding sluiten"
            className="absolute right-2 top-2 grid size-11 place-items-center rounded-full hover:bg-black/10 focus-visible:outline-black!"><Icoon d={ICOON.sluit} /></button>
        </motion.aside>
      )}
      {open === false && (
        <motion.button key="knop" type="button" onClick={() => zet(true)} aria-label={`Melding openen: ${m.titel}`}
          className={`${plek} inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-4 text-[13px] font-semibold uppercase tracking-[.1em] text-black shadow-[0_8px_20px_rgba(0,0,0,.4)] focus-visible:outline-black!`}
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
          <Icoon d={ICOON.melding} /><span className="max-w-[40vw] truncate">{m.titel}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** Right under the hero: today's hours, where, and a link to the full week. */
function Snel({ tijden, dicht }: { tijden: Tijd[]; dicht: Afwijking[] }) {
  const nu = useNu();
  const vandaag = nu && new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", weekday: "long" }).format(nu);
  const t = tijden.find((x) => x.dag === vandaag);
  const a = nu && dicht.find((x) => x.datum === datumNl(nu)); // a special day wins over the weekly hours
  const [open, sluit] = a ? [a.open, a.dicht] : t && !t.gesloten ? [t.open, t.dicht] : [];
  const uren = !vandaag ? null : open && sluit ? `Vandaag ${open} – ${sluit}` : "Vandaag gesloten";
  return (
    <section aria-label="Vandaag" className="border-b border-[var(--line)]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-1 px-5 py-4 sm:px-8">
        <p className="text-[var(--soft)]">
          {uren && <span className="text-[var(--ink)] tabular-nums">{uren}</span>}
          {uren && " · "}Koningshoek, Maassluis
        </p>
        <a href="#tijden" className="inline-flex min-h-11 items-center text-[var(--soft)] underline underline-offset-4 hover:text-[var(--ink)] sm:ml-auto">Alle openingstijden</a>
      </div>
    </section>
  );
}

function Nav({ bestelUrl, p, vacatures }: { bestelUrl: string; p: string; vacatures: number }) {
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [weg, setWeg] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    setSolid(y > 40);
    // Phones: once the menu's category bar is stuck at the top, the header steps aside so the list gets the room.
    const balk = document.querySelector("[data-chipbalk]")?.getBoundingClientRect();
    const menu = document.getElementById("menu")?.getBoundingClientRect();
    setWeg(!!balk?.height && !!menu && balk.top <= 64 && menu.bottom > 200);
  });
  useEffect(() => { document.documentElement.dataset.kop = weg ? "weg" : ""; }, [weg]);
  return (
    <header className={`fixed inset-x-0 top-0 z-30 transition-[background-color,translate] duration-500 ${solid ? "bg-[var(--bg)]/80 backdrop-blur-md" : ""} ${weg ? "max-md:-translate-y-full" : ""}`}>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-6 px-4 sm:px-7">
        {/* On the homepage's first phone screen the hero already shows the big logo; this one fades in once you scroll. */}
        <a href={p ? "/" : "#top"} aria-label={p ? "Pommies, naar de homepage" : "Pommies, naar boven"}
          className={`transition-opacity duration-500 ${!p && !solid ? "max-md:invisible max-md:opacity-0" : ""}`}><Logo className="h-8 sm:h-9" /></a>
        <nav aria-label="Hoofdmenu" className="ml-auto hidden gap-8 text-[13px] font-semibold uppercase tracking-[.14em] lg:flex">
          {([["menu", "Menu"], ["tijden", "Openingstijden"], ["route", "Route"]] as const).map(([id, label]) => (
            <a key={id} href={`${p}#${id}`} className="inline-flex min-h-11 items-center hover:text-[var(--accent)]">{label}</a>
          ))}
          <a href="/werken-bij" aria-label={vacatures ? `Werken bij, ${vacatures} ${vacatures === 1 ? "vacature" : "vacatures"}` : undefined}
            className="inline-flex min-h-11 items-center gap-2 hover:text-[var(--accent)]">
            Werken bij
            {vacatures > 0 && <span aria-hidden className="grid size-5 place-items-center rounded-full bg-[var(--accent)] text-[11px] tracking-normal text-black tabular-nums">{vacatures}</span>}
          </a>
        </nav>
        <Bestel url={bestelUrl} className="ml-auto h-10 shrink-0 border-[1.5px] border-[var(--accent)] px-5 text-[12px] text-[var(--accent)] max-lg:hidden lg:ml-0" />
      </div>
    </header>
  );
}

function Hero({ kop, ondertitel, telefoon, bestelUrl, tijden, dicht, fotos, reduce, video, poster }: {
  kop: string; ondertitel?: string; telefoon: string; bestelUrl: string; tijden: Tijd[]; dicht: Afwijking[]; fotos: Foto[]; reduce: boolean; video: string; poster?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  // Scroll story (video shrinks into a card, headline moves up) only on tablet and up: on a phone it would
  // cost a whole extra screen of scrolling before the menu.
  const groot = useMedia("(min-width: 768px)");
  const verhaal = groot && !reduce;
  const still = poster ? `${poster}?w=${groot ? 1920 : 1080}&fit=max&auto=format` : "/hero-poster.jpg";
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section ref={ref} aria-label="Welkom" className={verhaal ? "relative h-[130svh]" : "relative"}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Keyed on `verhaal`: Motion runs these opacities as accelerated scroll animations that keep the ranges
            from their first render, so the layers must remount when the media query flips after hydration. */}
        <HeroLagen key={String(verhaal)} s={scrollYProgress} verhaal={verhaal} reduce={reduce}
          kop={kop} ondertitel={ondertitel} telefoon={telefoon} bestelUrl={bestelUrl} tijden={tijden} dicht={dicht} fotos={fotos} video={video} poster={still} />
      </div>
    </section>
  );
}

function HeroLagen({ s, verhaal, reduce, kop, ondertitel, telefoon, bestelUrl, tijden, dicht, fotos, video, poster }: {
  s: MotionValue<number>; verhaal: boolean; reduce: boolean; kop: string; ondertitel?: string; telefoon: string; bestelUrl: string; tijden: Tijd[]; dicht: Afwijking[]; fotos: Foto[];
  video: string; poster: string;
}) {
  // The card is small by 0.55, so the two side photos (0.3–0.75) fly in around it. A spring on top of the scroll
  // position gives the movement some follow-through instead of being glued to the wheel.
  const zacht = useSpring(s, { stiffness: 110, damping: 26, mass: 0.6 });
  const scale = useTransform(zacht, [0, 0.55], [1, verhaal ? 0.62 : 1], { ease: easeInOut });
  const radius = useTransform(zacht, [0, 0.55], [0, verhaal ? 28 : 0], { ease: easeInOut });
  const kopY = useTransform(zacht, [0, 0.4], ["0vh", verhaal ? "-4vh" : "0vh"], { ease: easeInOut }); // small lift: leaves room top-left for a photo
  const waas = useTransform(s, [0.1, 0.6], [1, verhaal ? 0.8 : 1]); // stays darkish: the headline stays on the card
  const nu = useNu();
  const open = !nu || openNu(tijden, nu, dicht)?.open !== false; // until we know, assume open
  const zuinig = useZuinig();

  return (
    <>
    <motion.div style={{ scale, borderRadius: radius }} className="absolute inset-0 overflow-hidden will-change-transform">
      {/* Still image on reduced motion, on Save-Data or 2G/3G, and in the server HTML; the video takes over after load. */}
      {reduce || zuinig !== false ? (
        // eslint-disable-next-line @next/next/no-img-element -- still image, same as the video poster
        <img src={poster} alt="" className="h-full w-full object-cover" />
      ) : (
        <video src={video} poster={poster} autoPlay muted loop playsInline preload="auto" aria-hidden className="h-full w-full object-cover" />
      )}
      <motion.div style={{ opacity: waas }} className="absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-black/30 to-black/45" />
    </motion.div>

    {/* Above the card, below the text. Phones and reduced motion skip them: the Sfeer strip shows the same photos. */}
    {verhaal && fotos.map((f, i) => <ZijFoto key={f._key} foto={f} p={zacht} links={i === 0} />)}

    <motion.div style={{ y: kopY }} className="absolute inset-x-0 bottom-0 mx-auto max-w-[1440px] px-4 pb-[9svh] sm:px-7">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.15 }}
        className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
        <OpenBadge tijden={tijden} dicht={dicht} />
        {ondertitel && <p className="text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)] sm:text-sm">{ondertitel}</p>}
      </motion.div>
      {/* Logo is the name; it wipes in from left to right like handwriting. */}
      <h1>
        <motion.span className="block w-[min(88vw,760px)]" initial={{ clipPath: "inset(0 100% 0 0)" }} animate={{ clipPath: "inset(0 0% 0 0)" }}
          transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}>
          <Logo className="h-auto w-full" />
        </motion.span>
        <span className="mt-4 block font-[family-name:var(--font-kop)] text-[clamp(1.8rem,4.6vw,3.6rem)] uppercase leading-[1]">
          {/* Hyphenated words ("Zuid-Holland") never break at the hyphen. */}
          {kop.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}{w.includes("-") ? <span className="whitespace-nowrap">{w}</span> : w}</span>)}
        </span>
      </h1>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EASE, delay: 0.9 }}
        className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        {/* Closed: looking at the menu comes first, ordering steps back to an outline button. */}
        {open ? <>
          <Bestel url={bestelUrl} className="bg-[var(--accent)] text-black" />
          <a href="#menu" className={`${KNOP} border-[1.5px] border-[var(--ink)]/40 bg-black/30 backdrop-blur-sm hover:border-[var(--ink)]`}>Bekijk het menu</a>
        </> : <>
          <a href="#menu" className={`${KNOP} bg-[var(--accent)] text-black`}>Bekijk het menu</a>
          <Bestel url={bestelUrl} className="border-[1.5px] border-[var(--ink)]/40 bg-black/30 backdrop-blur-sm hover:border-[var(--ink)]" />
        </>}
        {/* Phones and tablets have Bel in the bottom bar. */}
        <a href={tel(telefoon)} className={`${KNOP} border-[1.5px] border-[var(--ink)]/40 bg-black/30 backdrop-blur-sm hover:border-[var(--ink)] max-lg:hidden`}>Bel {telefoon}</a>
      </motion.div>
    </motion.div>
    </>
  );
}

/**
 * Sfeerfoto that flies in from the side while the hero video shrinks into a card. They land on a diagonal:
 * one top-left that may overlap the card and the top of the headline (the text layer stays on top), and one bottom-right.
 */
function ZijFoto({ foto, p, links }: { foto: Foto; p: MotionValue<number>; links: boolean }) {
  // Ease out: fast entry, soft landing next to the card.
  const x = useTransform(p, [0.3, 0.75], [links ? "-60vw" : "60vw", "0vw"], { ease: easeOut });
  const rotate = useTransform(p, [0.3, 0.75], links ? [-14, -6] : [14, 6], { ease: easeOut });
  const opacity = useTransform(p, [0.3, 0.55], [0, 1]);
  return (
    <motion.div style={{ x, rotate, opacity }}
      className={`absolute aspect-[3/4] overflow-hidden rounded-2xl shadow-2xl will-change-transform ${links ? "left-[6vw] top-[10svh] h-[40svh]" : "bottom-[8svh] right-[3vw] w-[22vw] max-w-[360px]"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Sanity CDN crops and resizes */}
      <img src={fotoUrl.image(bron(foto)).width(700).height(933).fit("crop").auto("format").url()} alt={foto.alt ?? ""}
        width={700} height={933} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      {/* Same darkening as the video card, so the photos don't pop out brighter than the background. */}
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/30 to-black/40" />
    </motion.div>
  );
}

/** Big sentence that lights up word by word while scrolling. */
function Statement({ tekst }: { tekst: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const woorden = tekst.split(" ");
  return (
    <section aria-label="Over Pommies" className="mx-auto max-w-[1200px] px-5 py-[10svh] sm:px-8 md:py-[16svh]">
      <p ref={ref} className="text-pretty font-[family-name:var(--font-kop)] text-[clamp(2rem,5.2vw,4.8rem)] uppercase leading-[1.04]">
        {woorden.map((w, i) => <Woord key={i} p={scrollYProgress} van={i / woorden.length} tot={(i + 1) / woorden.length}>{w}</Woord>)}
      </p>
    </section>
  );
}

function Woord({ p, van, tot, children }: { p: MotionValue<number>; van: number; tot: number; children: string }) {
  const opacity = useTransform(p, [van, tot], [0.4, 1]); // floor keeps unlit words readable (≥3:1 for this display size)
  return <><motion.span style={{ opacity }}>{children}</motion.span>{" "}</>;
}

const fotoUrl = createImageUrlBuilder({ projectId, dataset });
const bron = (f: Foto) => f as unknown as SanityImageSource; // crop/hotspot come straight from Sanity

/** Sfeerfoto's from Studio: a plain horizontal scroller (swipe, trackpad, arrow buttons). Click opens the lightbox. */
function Sfeer({ fotos, reduce }: { fotos: Foto[]; reduce: boolean }) {
  const lijst = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const schuif = (richting: 1 | -1) => {
    const el = lijst.current;
    el?.scrollBy({ left: richting * (el.firstElementChild?.clientWidth ?? 300), behavior: reduce ? "auto" : "smooth" });
  };
  if (!fotos.length) return null;
  return (
    <section aria-label="Sfeerfoto's" className="py-[4svh]">
      <ul ref={lijst} className="flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 [scrollbar-width:none] sm:scroll-px-8 sm:gap-6 sm:px-8">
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

/** Teaser on the one-pager: the open vacancies as rows; the full texts and how to apply live on /werken-bij. */
function WerkenBij({ tekst, geen, vacatures }: { tekst: string; geen: string; vacatures: Vacature[] }) {
  return (
    <section id="werken-bij" aria-labelledby="werken-titel" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 pb-[12svh] sm:px-8">
      <div className="grid gap-10 border-t border-[var(--line)] pt-[10svh] md:grid-cols-[1fr_1.15fr] md:gap-16">
        <div>
          <h2 id="werken-titel" className="font-[family-name:var(--font-kop)] text-[clamp(2.6rem,6vw,5.5rem)] uppercase leading-[.95]">Werken bij Pommies</h2>
          <p className="mt-5 max-w-md text-pretty text-lg text-[var(--soft)]">{tekst}</p>
        </div>
        <div className="md:pt-4">
          {vacatures.length > 0 ? (
            <ul className="border-t border-[var(--line)]">
              {vacatures.map((v) => (
                <li key={v._id} className="border-b border-[var(--line)]">
                  <a href={`/werken-bij#${v._id}`} className="group flex min-h-24 items-center gap-6 py-5 transition-colors hover:text-[var(--accent)]">
                    <span className="flex-1">
                      <span className="block font-[family-name:var(--font-kop)] text-[clamp(1.6rem,3vw,2.25rem)] uppercase leading-none">{v.titel}</span>
                      {v.soort && <span className="mt-2 block text-pretty text-[var(--soft)]">{v.soort}</span>}
                    </span>
                    <span className="transition-transform duration-300 group-hover:translate-x-1"><Pijl /></span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <>
              <p className="text-lg">{geen}</p>
              <a href="/werken-bij" className={`${KNOP} mt-6 border-[1.5px] border-[var(--accent)] text-[var(--accent)]`}>Zo solliciteer je <Pijl /></a>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Acties({ acties }: { acties: SiteData["acties"] }) {
  return (
    <section aria-label="Acties" className={`mx-auto grid max-w-[1200px] gap-6 px-5 pt-[10svh] sm:px-8 ${acties.length > 1 ? "md:grid-cols-2" : ""}`}>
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

// Side orders get a compact list without photos. Matched on the onesix name; a new category just gets the normal list.
const BIJZAAK = new Set(["Frisdranken", "Sauzen", "Smoothies", "Milkshakes"]);

function Kaart({ menu, intro, uitleg, productUitleg, bestelUrl, reduce }: {
  menu: SiteData["menu"]; intro?: string; uitleg: Record<string, string>; productUitleg: Record<string, string>; bestelUrl: string; reduce: boolean;
}) {
  const [actief, setActief] = useState<string>();
  const balk = useRef<HTMLElement>(null);
  // Highlight the category crossing a thin band at ~15% of the viewport (high enough for short blocks like Sauzen).
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActief(e.target.id)), { rootMargin: "-15% 0px -84% 0px" });
    menu.forEach((c) => { const el = document.getElementById(c._id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [menu]);
  // Keep the active chip in view on the swipeable phone bar (horizontal only, never moves the page).
  useEffect(() => {
    const nav = balk.current;
    const a = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (nav && a) nav.scrollTo({ left: a.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
  }, [actief, reduce]);

  const item = (p: SiteData["menu"][number]["producten"][number], klein: boolean) => (
    <div className="flex items-center gap-4">
      {/* Cut-out PNGs from onesix; ?width= makes their CDN serve a small AVIF/WebP. Empty slot keeps names aligned. */}
      {!klein && (
        <span className="size-14 shrink-0 sm:size-16">
          {p.afbeelding && (
            // eslint-disable-next-line @next/next/no-img-element -- onesix CDN already resizes
            <img src={`${p.afbeelding}?width=128`} srcSet={`${p.afbeelding}?width=128 128w, ${p.afbeelding}?width=256 256w`} sizes="64px"
              alt="" width={64} height={64} loading="lazy" decoding="async"
              className="size-full object-contain" />
          )}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <span className={`${klein ? "" : "text-lg"} font-medium`}>{p.naam}</span>
          <span aria-hidden className="mb-1 min-w-4 flex-1 border-b border-dotted border-[var(--line)]" />
          {p.prijsCenten !== undefined && <span className="shrink-0 tabular-nums">€ {euro(p.prijsCenten)}</span>}
        </div>
        {productUitleg[p.naam.trim().toLowerCase()] && <p className="mt-0.5 text-pretty text-sm text-[var(--soft)]">{productUitleg[p.naam.trim().toLowerCase()]}</p>}
      </div>
    </div>
  );
  const chip = "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[13px] font-semibold uppercase tracking-[.1em] transition-colors";
  const links = menu.map((c) => (
    <a key={c._id} href={`#${c._id}`} aria-current={actief === c._id || undefined}
      className={`${chip} ${actief === c._id ? "border-[var(--accent)] bg-[var(--accent)] text-black" : "border-[var(--line)] hover:border-[var(--accent)] hover:text-[var(--accent)]"}`}>
      {c.naam}
    </a>
  ));
  return (
    <section id="menu" aria-labelledby="menu-titel" className="mx-auto grid max-w-[1200px] scroll-mt-20 gap-12 px-5 py-[14svh] sm:px-8 md:grid-cols-[1fr_1.4fr] xl:grid-cols-[320px_1fr]">
      <div className="md:sticky md:top-28 md:self-start">
        <h2 id="menu-titel" className="font-[family-name:var(--font-kop)] text-[clamp(2.6rem,6vw,5.5rem)] uppercase leading-[.95]">Menu</h2>
        {intro && <p className="mt-5 max-w-sm text-pretty text-[var(--soft)]">{intro}</p>}
        <Bestel url={bestelUrl} className="mt-6 bg-[var(--accent)] text-black" />
        <nav aria-label="Menucategorieën" className="mt-8 flex max-w-sm flex-wrap gap-2 max-md:hidden">{links}</nav>
        <div className="mt-8 hidden max-w-sm md:block"><Band reduce={reduce} /></div>
      </div>
      {/* No grid gap: categories touch (top padding instead), so the scroll-spy band always sits inside one. */}
      <div className="grid min-w-0">
        {/* Phones: one swipeable row of categories that sticks under the header while you scroll the menu. */}
        {/* Sticky backdrop outside, scroller inside: only the chips fade at the right edge (a hint the row scrolls). */}
        <div data-chipbalk className="sticky top-16 z-20 -mx-5 min-w-0 bg-[var(--bg)]/95 backdrop-blur-md transition-[top] duration-500 in-data-[kop=weg]:top-0 md:hidden">
          <nav ref={balk} aria-label="Menucategorieën" className="flex gap-2 overflow-x-auto px-5 py-2 [mask-image:linear-gradient(to_right,black_82%,transparent)] [scrollbar-width:none]">{links}</nav>
        </div>
        <div className="h-6 md:hidden" />
        {menu.map((c, i) => {
          const klein = BIJZAAK.has(c.naam);
          // Wide screens: two columns that fill top to bottom, so size steps (klein, middel, groot) stay together.
          // Side orders also go two-up on the full-width small-tablet layout.
          const rij = klein ? "-mb-3 [&>li]:mb-3" : "-mb-4 [&>li]:mb-4"; // negative margin cancels the last row's gap
          const lijst = `[&>li]:break-inside-avoid ${rij} xl:columns-2 xl:gap-x-10 ${klein ? "sm:max-md:columns-2 sm:max-md:gap-x-10" : ""}`;
          return (
            <div key={c._id} id={c._id} className={i ? "scroll-mt-[88px] pt-14 md:scroll-mt-10" : "scroll-mt-36 md:scroll-mt-24"}>
              <div className="flex items-baseline justify-between gap-4">
                <motion.h3 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.9, ease: EASE }}
                  className="font-[family-name:var(--font-kop)] text-3xl uppercase text-[var(--accent)]">
                  {c.naam}
                </motion.h3>
                {/* Seen something you like? Order it from here instead of scrolling back up. */}
                {/* onesix marks every category with id="category_<onesix id>", so this opens the right spot there. */}
                <a href={`${bestelUrl}#category_${c._id.replace(/^onesix-/, "")}`} target="_blank" rel="noopener"
                  className="inline-flex min-h-11 shrink-0 items-center gap-2 text-[13px] font-semibold uppercase tracking-[.14em] text-[var(--soft)] hover:text-[var(--accent)]">
                  Bestel<span className="sr-only"> {c.naam} online</span> <Pijl />
                </a>
              </div>
              {uitleg[c._id] && <p className="mt-1 text-pretty text-[var(--soft)]">{uitleg[c._id]}</p>}
              <ul className={`mt-5 ${lijst}`}>
                {c.producten.map((p) => <li key={p._key}>{item(p, klein)}</li>)}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Info({ telefoon, adres, tijden, dicht, routeTip, goedOmTeWeten }: {
  telefoon: string; adres: string; tijden: Tijd[]; dicht: Afwijking[]; routeTip?: string; goedOmTeWeten: string[];
}) {
  const kop = "text-[12px] font-semibold uppercase tracking-[.18em] text-[var(--accent)]";
  const dagen = WEEK.map((dag) => tijden.find((t) => t.dag === dag)).filter((t) => t !== undefined);
  const nu = useNu();
  const vandaag = nu && new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", weekday: "long" }).format(nu);
  // Upcoming special days, e.g. "do 31 dec 11:30 – 16:00" or "vr 1 jan gesloten". Noon UTC keeps the date stable in Dutch time.
  const kort = new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", weekday: "short", day: "numeric", month: "short" });
  const afwijkend = nu ? dicht.filter((d) => d.datum >= datumNl(nu)).sort((x, y) => x.datum.localeCompare(y.datum)).slice(0, 4) : [];
  return (
    <section aria-label="Openingstijden en route" className="border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-[12svh] sm:px-8 md:grid-cols-2">
        <div id="tijden" className="scroll-mt-24">
          <div className="flex flex-wrap items-center gap-4">
            <h2 className={kop}>Openingstijden</h2>
            <OpenBadge tijden={tijden} dicht={dicht} />
          </div>
          {dagen.length ? (
            <dl className="mt-5 grid max-w-sm grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-lg">
              {dagen.map((t) => (
                <div key={t.dag} className={`contents ${t.dag === vandaag ? "text-[var(--accent)]" : ""}`}>
                  <dt className="capitalize">{t.dag}{t.dag === vandaag && <span className="ml-2 text-[12px] font-semibold uppercase tracking-[.14em]">vandaag</span>}</dt>
                  <dd className={`tabular-nums ${t.dag === vandaag ? "" : "text-[var(--soft)]"}`}>{t.gesloten ? "Gesloten" : `${t.open} – ${t.dicht}`}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-5 text-lg text-[var(--soft)]">Bel ons voor de actuele openingstijden.</p>
          )}
          {afwijkend.length > 0 && <>
            <h3 className="mt-6 font-semibold">Afwijkende tijden</h3>
            <dl className="mt-2 grid max-w-sm grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-lg">
              {afwijkend.map((d) => (
                <div key={d.datum} className="contents">
                  <dt>{kort.format(new Date(`${d.datum}T12:00:00Z`))}</dt>
                  <dd className="tabular-nums text-[var(--soft)]">{d.open && d.dicht ? `${d.open} – ${d.dicht}` : "Gesloten"}</dd>
                </div>
              ))}
            </dl>
          </>}
          {goedOmTeWeten.length > 0 && <>
            <h2 className={`${kop} mt-12`}>Goed om te weten</h2>
            <ul className="mt-5 grid gap-2 text-lg">
              {goedOmTeWeten.map((r) => <li key={r} className="text-pretty">{r}</li>)}
            </ul>
          </>}
          <h2 className={`${kop} mt-12`}>Contact</h2>
          <address className="mt-5 grid gap-2 text-lg not-italic">
            <span className="whitespace-pre-line">{adres}</span>
            <a className="inline-flex min-h-11 items-center self-start underline decoration-[var(--accent)] underline-offset-4 hover:text-[var(--accent)]" href={tel(telefoon)}>{telefoon}</a>
          </address>
        </div>
        <div id="route" className="scroll-mt-24">
          <h2 className={kop}>Route</h2>
          {/* Static image stitched once from OpenStreetMap tiles: no embed, so no cookies and no consent banner. */}
          <a href={ROUTE} target="_blank" rel="noopener noreferrer" className="mt-5 block overflow-hidden rounded-3xl border border-[var(--line)]">
            {/* eslint-disable-next-line @next/next/no-img-element -- static file, already sized */}
            <img src="/kaart.webp" alt="Kaart: Pommies in winkelcentrum Koningshoek, Maassluis" width={1200} height={900} loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </a>
          <p className="mt-4 text-pretty text-lg">{routeTip ?? "In winkelcentrum Koningshoek, Maassluis."}</p>
          <p className="mt-2 text-xs text-[var(--soft)]">Kaart © <a className="underline" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-bijdragers</p>
          <a href={ROUTE} target="_blank" rel="noopener noreferrer" className={`${KNOP} mt-6 border-[1.5px] border-[var(--accent)] text-[var(--accent)]`}>
            Plan je route <Pijl />
          </a>
        </div>
      </div>
    </section>
  );
}
