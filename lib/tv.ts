// Fits a tv's menu on one 16:9 screen without scrolling: picks the column count that allows the largest text.
// Sizes are in vh, so the same page works on 1080p and 4K.

type Cat = { naam: string; producten: { naam: string }[] };

const BREEDTE = 94 * (16 / 9); // usable width in vh (94vw on a 16:9 screen)
const GAT = 3 * (16 / 9); // gap between columns in vh

export function tvLayout(cats: Cat[], hoogte: number): { kolommen: number; fontVh: number } {
  const regels = cats.reduce((s, c) => s + c.producten.length + 2.2, 0); // a heading takes ~2 lines
  const langste = Math.max(10, ...cats.flatMap((c) => c.producten.map((p) => p.naam.length)));
  let best = { kolommen: 1, fontVh: 0 };
  for (let kolommen = 1; kolommen <= 4; kolommen++) {
    const perKolom = regels / kolommen + 2; // slack: columns never balance exactly
    const doorHoogte = hoogte / (perKolom * 1.45); // line-height 1.45
    const doorBreedte = (BREEDTE - (kolommen - 1) * GAT) / kolommen / (langste * 0.5 + 7); // ~0.5em per char + price
    const fontVh = Math.min(doorHoogte, doorBreedte, 4.5);
    if (fontVh > best.fontVh) best = { kolommen, fontVh };
  }
  return best;
}
