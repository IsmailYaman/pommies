import { isDeepStrictEqual } from "node:util";
import { createClient } from "@sanity/client";
import { apiVersion, dataset, projectId } from "../../sanity/env.ts";
import { parseMenu, type Category } from "./parse.ts";

export const ONESIX_URL = "https://online.byonesix.com/pommies";

type MenuDoc = {
  _id: string;
  _type: "menuCategorie";
  naam: string;
  onesixId: string;
  volgorde: number;
  inOnesix: boolean;
  producten: { _key: string; _type: "product"; naam: string; prijsCenten?: number; uitverkocht: boolean; afbeelding?: string }[];
};

const FIELDS = ["naam", "onesixId", "volgorde", "inOnesix", "producten"] as const;
const pick = (d: Partial<MenuDoc>) => Object.fromEntries(FIELDS.map((f) => [f, d[f]]));

// Which documents to write so Sanity matches the onesix menu. Unchanged documents are skipped
// to avoid a new revision every 5 minutes; categories gone from onesix are kept but flagged.
export function planSync(menu: Category[], existing: MenuDoc[]): MenuDoc[] {
  const wanted: MenuDoc[] = menu.map((c, i) => ({
    // Fixed id per onesix category so a sync updates the same document that tv's reference.
    _id: `onesix-${c.id}`,
    _type: "menuCategorie",
    naam: c.name,
    onesixId: c.id,
    volgorde: i,
    inOnesix: true,
    producten: c.products.map((p, j) => ({
      _key: String(j),
      _type: "product",
      naam: p.name,
      ...(p.priceCents !== null && { prijsCenten: p.priceCents }),
      uitverkocht: p.soldOut,
      ...(p.image && { afbeelding: p.image }),
    })),
  }));
  const gone = existing
    .filter((e) => e.inOnesix && !wanted.some((w) => w._id === e._id))
    .map((e) => ({ ...e, inOnesix: false }));
  const changed = wanted.filter((w) => {
    const e = existing.find((x) => x._id === w._id);
    return !e || !isDeepStrictEqual(pick(e), pick(w));
  });
  return [...changed, ...gone];
}

// Fetch onesix, parse, write changes. Throws on any failure: Sanity then keeps the last good menu.
export async function syncMenu(): Promise<number> {
  const res = await fetch(ONESIX_URL, { cache: "no-store", headers: { "user-agent": "Mozilla/5.0 (pommies.nl menu sync)" } });
  if (!res.ok) throw new Error(`onesix: HTTP ${res.status}`);
  const menu = parseMenu(await res.text());

  const client = createClient({ projectId, dataset, apiVersion, token: process.env.SANITY_API_WRITE_TOKEN, useCdn: false });
  const existing = await client.fetch<MenuDoc[]>(`*[_type == "menuCategorie" && !(_id in path("drafts.**"))]`);
  const writes = planSync(menu, existing);
  if (writes.length) {
    const tx = client.transaction();
    writes.forEach((d) => tx.createOrReplace(d));
    await tx.commit();
  }
  return writes.length;
}
