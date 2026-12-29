import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { euro } from "@/lib/euro";
import { bouwBlokken, tvLayout, zonderGedeeldeStaart, type Blok, type Regel } from "@/lib/tv";
import { getTv } from "@/sanity/fetch";
import { Carrousel, type Slide } from "./carrousel";

// Menu boards behind the counter (Edge kiosk on the shop pc, landscape, 1080p), read from about 3 metres.
// Three layouts chosen per tv in Studio: list, photo grid, carousel. Sizes in vh so 1080p and 4K look the same.
// The page reloads itself every 5 minutes to pick up menu and Studio changes.

export const metadata: Metadata = { title: "Pommies menu", robots: { index: false } };

export function generateStaticParams() {
  return ["1", "2", "3"].map((n) => ({ n })); // other numbers still work, rendered on first request
}

export default function TvPage({ params }: PageProps<"/tv/[n]">) {
  return (
    <Suspense>
      <Bord params={params} />
    </Suspense>
  );
}

const onesixFoto = (url: string, breedte: number) => `${url}${url.includes("?") ? "&" : "?"}width=${breedte}`;

async function Bord({ params }: { params: PageProps<"/tv/[n]">["params"] }) {
  const nummer = Number((await params).n);
  if (!Number.isInteger(nummer) || nummer < 1) notFound();
  const { tv, acties } = await getTv(nummer);
  const blokken = bouwBlokken(tv?.blokken);
  const actie = acties[0];
  const weergave = tv?.weergave ?? "lijst";
  const donker = Math.min(90, Math.max(0, tv?.donker ?? 60));

  return (
    <div className="relative h-screen w-screen cursor-none overflow-hidden bg-black font-[family-name:var(--font-sans)] text-[#f6eedc]">
      <meta httpEquiv="refresh" content="300" />
      {tv?.video ? (
        <video src={tv.video} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      ) : tv?.achtergrond ? (
        // eslint-disable-next-line @next/next/no-img-element -- Sanity CDN sizes it
        <img src={`${tv.achtergrond}?w=1920&h=1080&fit=crop&auto=format&q=70`} alt="" className="absolute inset-0 size-full object-cover" />
      ) : null}
      {(tv?.video || tv?.achtergrond) && <div className="absolute inset-0 bg-black" style={{ opacity: donker / 100 }} />}

      <div className="relative flex h-full flex-col px-[3vw] py-[3vh]">
        <header className="flex shrink-0 items-end justify-between border-b border-[#f6eedc]/15 pb-[2vh]">
          {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
          <img src="/logo.png" alt="Pommies" className="h-[8vh] w-auto" />
          <p className="text-[2.4vh] font-semibold uppercase tracking-[.16em] text-[#dfb57a]">Bestel ook online · pommies.nl</p>
        </header>

        {!blokken.length ? (
          <main className="grid flex-1 place-items-center text-center text-[3vh] text-[#f6eedc]/70">
            <p>Tv {nummer} heeft nog niets om te tonen.<br />Kies blokken in pommies.nl/studio onder &ldquo;Tv&rsquo;s&rdquo;.</p>
          </main>
        ) : weergave === "fotos" ? (
          <Fotos blokken={blokken} />
        ) : weergave === "carrousel" ? (
          <main className="min-h-0 flex-1 pt-[3vh]">
            <Carrousel titel={blokken[0].titel} slides={slides(blokken)} />
          </main>
        ) : (
          <Lijst blokken={blokken} hoogte={actie ? 68 : 80} />
        )}

        {actie && (
          <footer className="mt-[2vh] flex h-[10vh] shrink-0 items-center gap-[2vw] rounded-[2vh] bg-[#dfb57a] px-[2.5vw] text-[#0f0d08]">
            <span className="text-[2.2vh] font-semibold uppercase tracking-[.18em]">{actie.soort === "mededeling" ? "Let op" : "Actie"}</span>
            <span className="font-[family-name:var(--font-kop)] text-[4.4vh] uppercase leading-none">{actie.titel}</span>
            {actie.tekst && <span className="truncate text-[2.8vh]">{actie.tekst}</span>}
          </footer>
        )}
      </div>
    </div>
  );
}

function Prijs({ cents }: { cents?: number }) {
  return cents === undefined ? null : <span className="whitespace-nowrap font-semibold tabular-nums">€ {euro(cents)}</span>;
}

// --- List: names and prices in columns (tv 2) ---

const MAATKOP = ["klein", "middel", "groot"];

function Lijst({ blokken, hoogte }: { blokken: Blok[]; hoogte: number }) {
  const { kolommen, fontVh } = tvLayout(
    blokken.map((b) => ({
      naam: b.titel,
      producten: b.regels,
      extra: (b.notitie ? 1 : 0) + b.regels.filter((r) => r.omschrijving).length * 0.8,
      prijsBreedte: b.maten ? 14 : 7,
    })),
    hoogte,
  );
  return (
    <main className="min-h-0 flex-1 pt-[3vh]" style={{ columnCount: kolommen, columnGap: "3vw", columnFill: "auto", fontSize: `${fontVh}vh` }}>
      {blokken.map((b) => (
        <section key={b.key} className="mb-[0.9em]">
          <div className="flex break-after-avoid items-end gap-[.5em]">
            <h2 className="flex-1 font-[family-name:var(--font-kop)] text-[1.35em] uppercase leading-[1.25] text-[#dfb57a]">{b.titel}</h2>
            {b.maten && MAATKOP.map((m) => (
              <span key={m} className="mb-[.3em] w-[4.2em] text-right">
                <span className="text-[.62em] font-semibold uppercase tracking-[.1em] text-[#dfb57a]/80">{m}</span>
              </span>
            ))}
          </div>
          {b.notitie && <p className="text-[.8em] leading-[1.3] text-[#f6eedc]/70">{b.notitie}</p>}
          <ul>
            {b.regels.map((r) => <LijstRegel key={r.key} r={r} maten={b.maten} />)}
          </ul>
        </section>
      ))}
    </main>
  );
}

function LijstRegel({ r, maten }: { r: Regel; maten: boolean }) {
  const cellen = maten ? [r.prijzen[0], r.prijzen[1], r.prijzen[2]] : [r.prijzen[0]];
  return (
    <li className="break-inside-avoid leading-[1.45]">
      <div className="flex items-baseline gap-[.5em]">
        <span>{r.naam}</span>
        <span aria-hidden className="mb-[.25em] flex-1 border-b border-dotted border-[#f6eedc]/20" />
        {cellen.map((c, i) => (
          <span key={i} className={maten ? "w-[4.2em] shrink-0 text-right" : "shrink-0"}>
            <Prijs cents={c} />
          </span>
        ))}
      </div>
      {r.omschrijving && <p className="-mt-[.15em] text-[.75em] leading-[1.3] text-[#f6eedc]/65">{r.omschrijving}</p>}
    </li>
  );
}

// --- Photo grid: each product with photo, name and price (tv 1) ---

function Fotos({ blokken }: { blokken: Blok[] }) {
  const regels = blokken.flatMap((b) => b.regels);
  const kolommen = Math.min(5, Math.ceil(Math.sqrt(regels.length * 1.6)));
  const rijen = Math.ceil(regels.length / kolommen);
  return (
    <main className="flex min-h-0 flex-1 flex-col pt-[3vh]">
      <h1 className="font-[family-name:var(--font-kop)] text-[6vh] uppercase leading-none text-[#dfb57a]">{blokken[0].titel}</h1>
      <ul className="grid min-h-0 flex-1 gap-x-[2vw] gap-y-[2vh] pt-[2vh]" style={{ gridTemplateColumns: `repeat(${kolommen}, 1fr)`, gridTemplateRows: `repeat(${rijen}, 1fr)` }}>
        {regels.map((r) => (
          <li key={r.key} className="flex min-h-0 flex-col items-center text-center">
            <div className="relative grid min-h-0 w-full flex-1 place-items-center">
              <div aria-hidden className="absolute inset-x-[15%] inset-y-[10%] rounded-full bg-[radial-gradient(closest-side,rgba(223,181,122,.22),transparent)]" />
              {r.afbeelding && (
                // eslint-disable-next-line @next/next/no-img-element -- onesix CDN sizes it
                <img src={onesixFoto(r.afbeelding, 600)} alt="" className={`relative h-full max-h-[26vh] w-auto object-contain drop-shadow-[0_1.5vh_1.5vh_rgba(0,0,0,.55)]`} />
              )}
            </div>
            <p className="mt-[.6vh] font-[family-name:var(--font-kop)] text-[3.4vh] uppercase leading-[1.1]">{r.naam}</p>
            {r.omschrijving && <p className="text-[1.9vh] leading-[1.25] text-[#f6eedc]/70">{r.omschrijving}</p>}
            <p className="text-[3.2vh] text-[#dfb57a]">
              <Prijs cents={r.prijzen.find((c) => c !== undefined)} />
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}

// --- Carousel (tv 3): the client part rotates; here the data is shaped ---

function slides(blokken: Blok[]): Slide[] {
  const regels = blokken.flatMap((b) => b.regels);
  const korte = zonderGedeeldeStaart(regels.map((r) => r.naam));
  return regels.map((r, i) => ({
    key: `${r.key}-${i}`,
    naam: korte[i],
    omschrijving: r.omschrijving,
    prijs: r.prijzen.find((c) => c !== undefined) !== undefined ? `€ ${euro(r.prijzen.find((c) => c !== undefined)!)}` : undefined,
    groot: r.afbeelding && onesixFoto(r.afbeelding, 1000),
    klein: r.afbeelding && onesixFoto(r.afbeelding, 400),
  }));
}
