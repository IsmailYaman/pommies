// Reads the menu from the server-rendered onesix order page (online.byonesix.com/pommies).
// Onesix has no public API; if their HTML changes, parseMenu throws and the last good menu stays live.

export type Product = {
  name: string;
  priceCents: number | null; // null when sold out: onesix shows no price then
  soldOut: boolean;
  image: string | null;
};

export type Category = { id: string; name: string; products: Product[] };

const ENTITIES: Record<string, string> = { amp: "&", quot: '"', "#39": "'", "#x27": "'", lt: "<", gt: ">", nbsp: " " };
const decode = (s: string) => s.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? m).replace(/ /g, " ").trim();

export function parseMenu(html: string): Category[] {
  const chunks = html.split('<div id="category_').slice(1);
  const categories = chunks.map((chunk): Category => {
    const id = chunk.slice(0, chunk.indexOf('"'));
    // The last chunk runs into the cart ("Jouw bestelling"); stop at the next <h2>.
    const nextH2 = chunk.indexOf("<h2", chunk.indexOf("</h2>"));
    const body = nextH2 === -1 ? chunk : chunk.slice(0, nextH2);
    const name = decode(body.match(/<h2[^>]*>(.*?)<\/h2>/)?.[1] ?? "");
    const products = body
      .split('<div role="button"')
      .slice(1)
      .map((card): Product => {
        const price = card.match(/<p class="text-muted">€\s*([\d.]+),(\d{2})<\/p>/);
        return {
          name: decode(card.match(/<h3[^>]*>(.*?)<\/h3>/)?.[1] ?? ""),
          priceCents: price ? Number(price[1].replace(/\./g, "")) * 100 + Number(price[2]) : null,
          soldOut: card.includes("Niet beschikbaar"),
          image: card.match(/<img[^>]*\ssrc="([^"?]+)/)?.[1] ?? null,
        };
      });
    return { id, name, products };
  });

  // category_0 is "Populair": duplicates of products from the real categories.
  const menu = categories.filter((c) => c.id !== "0");

  const broken =
    menu.length === 0 ||
    menu.some((c) => !c.name || c.products.length === 0) ||
    menu.some((c) => c.products.some((p) => !p.name || (p.priceCents === null && !p.soldOut)));
  if (broken) throw new Error("onesix: menu HTML has an unexpected shape, parser needs an update");
  return menu;
}
