import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "next-sanity";
import type { Tijd } from "@/lib/open";
import { apiVersion, dataset, projectId } from "./env";

const client = createClient({ projectId, dataset, apiVersion, useCdn: true });

export type Product = { _key: string; naam: string; prijsCenten?: number; uitverkocht: boolean; afbeelding?: string };
export type Categorie = { _id: string; naam: string; producten: Product[] };
export type Actie = { _id: string; titel: string; tekst?: string; afbeelding?: string };
export type Settings = {
  kop?: string; intro?: string; telefoon?: string; adres?: string; bestelUrl?: string; openingstijden?: Tijd[];
};
export type Site = { settings: Settings | null; acties: Actie[]; menu: Categorie[] };

const actief = (waar: "website" | "tv") =>
  `*[_type == "actie" && "${waar}" in toonOp && (!defined(tot) || dateTime(tot + "T23:59:59Z") >= now())]
    | order(_createdAt desc) { _id, titel, tekst, "afbeelding": afbeelding.asset->url }`;

/** Everything the one-pager needs. Studio edits show up within about a minute; a menu sync revalidates the "menu" tag. */
export async function getSite(): Promise<Site> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  return client.fetch(`{
    "settings": *[_id == "settings"][0] { kop, intro, telefoon, adres, bestelUrl, openingstijden[] { dag, gesloten, open, dicht } },
    "acties": ${actief("website")},
    "menu": *[_type == "menuCategorie" && inOnesix] | order(volgorde asc) { _id, naam, producten }
  }`);
}

export type Tv = { tv: { naam?: string; categorieen: (Categorie & { inOnesix: boolean } | null)[] } | null; acties: Actie[] };

/** One tv: its categories in the order chosen in Studio, plus the promotions marked for tv's. */
export async function getTv(nummer: number): Promise<Tv> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  return client.fetch(
    `{
      "tv": *[_type == "tv" && nummer == $nummer && !(_id in path("drafts.**"))][0] {
        naam, "categorieen": coalesce(categorieen[]->{ _id, naam, producten, inOnesix }, [])
      },
      "acties": ${actief("tv")}
    }`,
    { nummer },
  );
}

