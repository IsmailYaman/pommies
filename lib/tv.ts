// Fits a tv's menu on one 16:9 screen without scrolling: picks the column count that allows the largest text.
// Sizes are in vh, so the same page works on 1080p and 4K.

type Cat = { naam: string; producten: { naam: string }[]; extra?: number; prijsBreedte?: number };

const BREEDTE = 94 * (16 / 9); // usable width in vh (94vw on a 16:9 screen)
const GAT = 3 * (16 / 9); // gap between columns in vh

/** extra: lines besides the products (note, size header); prijsBreedte: width of the price column(s) in em. */
export function tvLayout(cats: Cat[], hoogte: number): { kolommen: number; fontVh: number } {
  const regels = cats.reduce((s, c) => s + c.producten.length + 2.2 + (c.extra ?? 0), 0); // a heading takes ~2 lines
  const langste = Math.max(10, ...cats.flatMap((c) => c.producten.map((p) => p.naam.length)));
  const prijs = Math.max(7, ...cats.map((c) => c.prijsBreedte ?? 7));
  let best = { kolommen: 1, fontVh: 0 };
  for (let kolommen = 1; kolommen <= 4; kolommen++) {
    const perKolom = regels / kolommen + 2; // slack: columns never balance exactly
    const doorHoogte = hoogte / (perKolom * 1.45); // line-height 1.45
    const doorBreedte = (BREEDTE - (kolommen - 1) * GAT) / kolommen / (langste * 0.5 + prijs); // ~0.5em per char + price
    const fontVh = Math.min(doorHoogte, doorBreedte, 4.5);
    if (fontVh > best.fontVh) best = { kolommen, fontVh };
  }
  return best;
}

// --- Blocks: what a tv shows, built from Studio (tv document) and the onesix menu ---

type OnesixProduct = { naam: string; prijsCenten?: number; uitverkocht: boolean; afbeelding?: string };
export type RuwBlok =
  | {
      _key: string; _type: "onesixBlok"; titel?: string; notitie?: string;
      categorie: { naam: string; inOnesix: boolean; producten: OnesixProduct[] } | null;
      alleen?: { product: string; omschrijving?: string }[];
    }
  | {
      _key: string; _type: "eigenBlok"; titel?: string; notitie?: string;
      regels?: { _key: string; naam: string; omschrijving?: string; prijs?: number; middel?: number; groot?: number }[];
    };

/** prijzen: one price, or [klein, middel, groot] in cents; undefined = not sold in that size (or sold out). */
export type Regel = { key: string; naam: string; omschrijving?: string; prijzen: (number | undefined)[]; uitverkocht: boolean; afbeelding?: string };
export type Blok = { key: string; titel: string; notitie?: string; maten: boolean; regels: Regel[] };

const MAAT = /^(klein|middel|normaal|groot|grote)\s+|\s+(klein|middel|normaal|groot|grote)$/i;
const maatIndex = (w: string) => (/^klein$/i.test(w) ? 0 : /^(middel|normaal)$/i.test(w) ? 1 : 2);
const cent = (euro?: number) => (euro === undefined || euro === null ? undefined : Math.round(euro * 100));

// "Klein patat", "Middel patat", "Grote patat" -> one row "Patat" with three prices. Only when 2+ sizes exist.
function voegMatenSamen(regels: Regel[]): Regel[] {
  const basis = (n: string) => {
    const m = n.match(MAAT);
    if (!m) return null;
    const b = n.replace(MAAT, "").trim();
    return { naam: b.charAt(0).toUpperCase() + b.slice(1), maat: maatIndex(m[1] ?? m[2]) };
  };
  const telling = new Map<string, number>();
  for (const r of regels) {
    const b = basis(r.naam);
    if (b) telling.set(b.naam.toLowerCase(), (telling.get(b.naam.toLowerCase()) ?? 0) + 1);
  }
  const uit: Regel[] = [];
  const groepen = new Map<string, Regel>();
  for (const r of regels) {
    const b = basis(r.naam);
    if (!b || (telling.get(b.naam.toLowerCase()) ?? 0) < 2) {
      uit.push(r);
      continue;
    }
    let g = groepen.get(b.naam.toLowerCase());
    if (!g) {
      g = { ...r, key: r.key, naam: b.naam, prijzen: [undefined, undefined, undefined], uitverkocht: true };
      groepen.set(b.naam.toLowerCase(), g);
      uit.push(g);
    }
    if (!r.uitverkocht) g.prijzen[b.maat] = r.prijzen[0];
    g.uitverkocht &&= r.uitverkocht;
    g.omschrijving ??= r.omschrijving;
    g.afbeelding ??= r.afbeelding;
  }
  return uit;
}

export function bouwBlokken(ruw: RuwBlok[] | null | undefined): Blok[] {
  const blokken: Blok[] = [];
  for (const b of ruw ?? []) {
    let regels: Regel[];
    let titel = b.titel?.trim();
    if (b._type === "onesixBlok") {
      if (!b.categorie?.inOnesix) continue;
      titel ||= b.categorie.naam;
      const naarRegel = (p: OnesixProduct, i: number, omschrijving?: string): Regel => ({
        key: String(i), naam: p.naam, omschrijving, prijzen: [p.prijsCenten], uitverkocht: p.uitverkocht, afbeelding: p.afbeelding,
      });
      const producten = b.categorie.producten ?? [];
      const alleen = b.alleen ?? [];
      regels = alleen.length
        ? alleen.flatMap((a, i) => {
            const p = producten.find((x) => x.naam.trim().toLowerCase() === a.product.trim().toLowerCase());
            return p ? [naarRegel(p, i, a.omschrijving)] : []; // renamed or removed in onesix: skip
          })
        : producten.map((p, i) => naarRegel(p, i));
      regels = voegMatenSamen(regels).filter((r) => !r.uitverkocht); // sold out: not shown (a sold-out size stays an empty cell)
    } else {
      regels = (b.regels ?? []).map((r) => ({
        key: r._key, naam: r.naam, omschrijving: r.omschrijving, uitverkocht: false,
        prijzen: r.middel != null || r.groot != null ? [cent(r.prijs), cent(r.middel), cent(r.groot)] : [cent(r.prijs)],
      }));
    }
    if (!regels.length) continue;
    blokken.push({ key: b._key, titel: titel || "", notitie: b.notitie, maten: regels.some((r) => r.prijzen.length === 3), regels });
  }
  return blokken;
}

/** Drops a suffix every name shares ("… Combi Deal"), since the heading already says it. */
export function zonderGedeeldeStaart(namen: string[]): string[] {
  if (namen.length < 2) return namen;
  const woorden = namen.map((n) => n.split(/\s+/));
  let n = 0;
  while (woorden.every((w) => w.length > n + 1 && w[w.length - 1 - n].toLowerCase() === woorden[0][woorden[0].length - 1 - n].toLowerCase())) n++;
  return n ? woorden.map((w) => w.slice(0, w.length - n).join(" ")) : namen;
}
