import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { euro } from "@/lib/euro";
import { tvLayout } from "@/lib/tv";
import { getTv } from "@/sanity/fetch";

// Menu boards behind the counter (Fully Kiosk on a Google TV stick, landscape). Calm on purpose: no motion,
// big prices, readable from 3 metres. Content refreshes through the cache; the page reloads itself every 5 minutes.

export const metadata: Metadata = { title: "Pommies menu", robots: { index: false } };

export function generateStaticParams() {
  return ["1", "2", "3", "4"].map((n) => ({ n })); // other numbers still work, rendered on first request
}

export default function TvPage({ params }: PageProps<"/tv/[n]">) {
  return (
    <Suspense>
      <Bord params={params} />
    </Suspense>
  );
}

async function Bord({ params }: { params: PageProps<"/tv/[n]">["params"] }) {
  const nummer = Number((await params).n);
  if (!Number.isInteger(nummer) || nummer < 1) notFound();
  const { tv, acties } = await getTv(nummer);
  const cats = (tv?.categorieen ?? []).flatMap((c) => (c?.inOnesix ? [c] : []));
  const actie = acties[0];
  const { kolommen, fontVh } = tvLayout(cats, actie ? 68 : 80);

  return (
    <div className="flex h-screen w-screen cursor-none flex-col overflow-hidden bg-[#0f0d08] px-[3vw] py-[3vh] font-[family-name:var(--font-sans)] text-[#f6eedc]">
      {/* Fallback reload for a browser without Fully Kiosk's own reload timer. */}
      <meta httpEquiv="refresh" content="300" />
      <header className="flex shrink-0 items-end justify-between border-b border-[#f6eedc]/15 pb-[2vh]">
        {/* eslint-disable-next-line @next/next/no-img-element -- static logo */}
        <img src="/logo.png" alt="Pommies" className="h-[8vh] w-auto" />
        <p className="text-[2.4vh] font-semibold uppercase tracking-[.16em] text-[#dfb57a]">Bestel ook online · pommies.nl</p>
      </header>

      {cats.length ? (
        <main className="min-h-0 flex-1 pt-[3vh]" style={{ columnCount: kolommen, columnGap: "3vw", columnFill: "auto", fontSize: `${fontVh}vh` }}>
          {cats.map((c) => (
            <section key={c._id} className="mb-[0.9em]">
              <h2 className="break-after-avoid font-[family-name:var(--font-kop)] text-[1.35em] uppercase leading-[1.25] text-[#dfb57a]">{c.naam}</h2>
              <ul>
                {c.producten.map((p) => (
                  <li key={p._key} className="flex break-inside-avoid items-baseline gap-[.5em] leading-[1.45]">
                    <span className={p.uitverkocht ? "text-[#f6eedc]/45 line-through" : ""}>{p.naam}</span>
                    <span aria-hidden className="mb-[.25em] flex-1 border-b border-dotted border-[#f6eedc]/20" />
                    {p.uitverkocht ? (
                      <span className="text-[.7em] font-semibold uppercase tracking-[.12em] text-[#f6eedc]/55">Uitverkocht</span>
                    ) : p.prijsCenten !== undefined && <span className="font-semibold tabular-nums">€ {euro(p.prijsCenten)}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </main>
      ) : (
        <main className="grid flex-1 place-items-center text-center text-[3vh] text-[#f6eedc]/70">
          <p>Tv {nummer} heeft nog geen categorieën.<br />Kies ze in pommies.nl/studio onder &ldquo;Tv&rsquo;s&rdquo;.</p>
        </main>
      )}

      {actie && (
        <footer className="flex h-[10vh] shrink-0 items-center gap-[2vw] rounded-[2vh] bg-[#dfb57a] px-[2.5vw] text-[#0f0d08]">
          <span className="text-[2.2vh] font-semibold uppercase tracking-[.18em]">{actie.soort === "mededeling" ? "Let op" : "Actie"}</span>
          <span className="font-[family-name:var(--font-kop)] text-[4.4vh] uppercase leading-none">{actie.titel}</span>
          {actie.tekst && <span className="truncate text-[2.8vh]">{actie.tekst}</span>}
        </footer>
      )}
    </div>
  );
}
