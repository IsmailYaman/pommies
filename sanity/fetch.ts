import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "next-sanity";
import type { Afwijking, Tijd } from "@/lib/open";
import type { RuwBlok } from "@/lib/tv";
import { apiVersion, dataset, projectId } from "./env";

const client = createClient({ projectId, dataset, apiVersion, useCdn: true });

export type Product = { _key: string; naam: string; prijsCenten?: number; uitverkocht: boolean; afbeelding?: string };
export type Categorie = { _id: string; naam: string; producten: Product[] };
/** soort: "mededeling" = bar at the top of the site, anything else (incl. older docs without it) = block above the menu. */
export type Actie = { _id: string; soort?: string; titel: string; tekst?: string; afbeelding?: string };
/** A Sanity image (asset ref + crop/hotspot) as @sanity/image-url expects it, plus its alt text and pixel size. */
export type Foto = {
  _key: string; alt?: string; asset: { _ref: string };
  crop?: Record<string, number>; hotspot?: Record<string, number>; breedte: number; hoogte: number;
};
export type Vacature = { _id: string; titel: string; soort?: string; tekst?: string };
export type Settings = {
  kop?: string; intro?: string; telefoon?: string; adres?: string; bestelUrl?: string; openingstijden?: Tijd[];
  heroVideo?: string; heroPoster?: string; heroFotos?: Foto[]; sfeerfotos?: Foto[]; werkenBij?: string; sollicitatieMail?: string;
  werkenBijFoto?: Foto; facebook?: string; instagram?: string; ondertitel?: string; menuIntro?: string; solliciterenTekst?: string; geenVacatures?: string;
  slotKop?: string; footerTekst?: string; gesloten?: Afwijking[]; routeTip?: string; goedOmTeWeten?: string[]; menuBovenaan?: string[]; menuUitleg?: { id: string; tekst: string }[]; productUitleg?: { product: string; tekst: string }[];
};
export type Site = { settings: Settings | null; acties: Actie[]; menu: Categorie[]; vacatures: Vacature[] };

const FOTO = `_key, alt, asset, crop, hotspot, "breedte": asset->metadata.dimensions.width, "hoogte": asset->metadata.dimensions.height`;

// waar: "website" or "tv".
const actief = (waar: "website" | "tv") =>
  `*[_type == "actie" && "${waar}" in toonOp &&(!defined(tot) || dateTime(tot + "T23:59:59Z") >= dateTime(now()))]
    | order(_createdAt desc) { _id, soort, titel, tekst, "afbeelding": afbeelding.asset->url }`;

/** Everything the one-pager needs. Studio edits show up within about a minute; a menu sync revalidates the "menu" tag. */
export async function getSite(): Promise<Site> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  return client.fetch(`{
    "settings": *[_id == "settings"][0] {
      kop, intro, telefoon, adres, bestelUrl, openingstijden[] { dag, gesloten, open, dicht }, werkenBij, sollicitatieMail,
      facebook, instagram, ondertitel, menuIntro, solliciterenTekst, geenVacatures, slotKop, footerTekst,
      "gesloten": gesloten[defined(datum)] { datum, open, dicht }, routeTip, goedOmTeWeten, "menuBovenaan": menuBovenaan[]._ref,
      "menuUitleg": menuUitleg[defined(categorie) && defined(tekst)] { "id": categorie._ref, tekst },
      "productUitleg": productUitleg[defined(product) && defined(tekst)] { product, tekst },
      "heroVideo": heroVideo.asset->url, "heroPoster": heroPoster.asset->url,
      "heroFotos": heroFotos[defined(asset)] { ${FOTO} },
      "sfeerfotos": sfeerfotos[defined(asset)] { ${FOTO} },
      "werkenBijFoto": select(defined(werkenBijFoto.asset) => werkenBijFoto { ${FOTO} })
    },
    "acties": ${actief("website")},
    // Sold-out products are left out, and so is a category with nothing left (site and JSON-LD alike).
    "menu": *[_type == "menuCategorie" && inOnesix && count(producten[uitverkocht != true]) > 0] | order(volgorde asc) { _id, naam, "producten": producten[uitverkocht != true] },
    "vacatures": *[_type == "vacature" && !(_id in path("drafts.**")) && (!defined(tot) || dateTime(tot + "T23:59:59Z") >= dateTime(now()))] | order(_createdAt asc) { _id, titel, soort, tekst }
  }`);
}

export type Tv = {
  tv: { naam?: string; weergave?: "lijst" | "fotos" | "carrousel"; seconden?: number; donker?: number; achtergrond?: string; video?: string; blokken: RuwBlok[] } | null;
  acties: Actie[];
};

/** One tv: its blocks in the order chosen in Studio (with the onesix category inlined), plus the promotions marked for tv's. */
export async function getTv(nummer: number): Promise<Tv> {
  "use cache";
  cacheLife("minutes");
  cacheTag("menu");
  return client.fetch(
    `{
      "tv": *[_type == "tv" && nummer == $nummer && !(_id in path("drafts.**"))][0] {
        naam, weergave, seconden, donker, "achtergrond": achtergrond.asset->url, "video": achtergrondVideo.asset->url,
        "blokken": coalesce(blokken[] {
          _key, _type, titel, notitie,
          _type == "onesixBlok" => { "categorie": categorie->{ naam, inOnesix, producten }, "alleen": alleen[defined(product)] { product, omschrijving } },
          _type == "eigenBlok" => { "regels": regels[defined(naam)] { _key, naam, omschrijving, prijs, middel, groot } }
        }, [])
      },
      "acties": select(*[_type == "tv" && nummer == $nummer && !(_id in path("drafts.**"))][0].meldingen == false => [], ${actief("tv")})
    }`,
    { nummer },
  );
}
