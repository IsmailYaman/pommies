import { defineArrayMember, defineField, defineType } from "sanity";
import { BellIcon } from "@sanity/icons/Bell";
import { CaseIcon } from "@sanity/icons/Case";
import { CogIcon } from "@sanity/icons/Cog";
import { DesktopIcon } from "@sanity/icons/Desktop";
import { MenuIcon } from "@sanity/icons/Menu";
import { apiVersion } from "./env";
import { ProductKeuze } from "./ProductKeuze";

const DAGEN = ["maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag"];
const TIJD = /^([01]\d|2[0-3]):[0-5]\d$/;

// Singleton, id "settings" (see sanity/structure.ts).
export const settings = defineType({
  name: "settings",
  title: "Instellingen",
  type: "document",
  icon: CogIcon,
  // Tabs follow the page from top to bottom, so the owner finds a text where he sees it on the site.
  groups: [
    { name: "contact", title: "Contact en bestellen", default: true },
    { name: "social", title: "Social media" },
    { name: "bovenaan", title: "Bovenaan (video)" },
    { name: "menu", title: "Menu" },
    { name: "overOns", title: "Over Pommies en foto's" },
    { name: "tijden", title: "Openingstijden en info" },
    { name: "werken", title: "Werken bij" },
    { name: "onderaan", title: "Onderaan de pagina" },
  ],
  fields: [
    defineField({ name: "kop", title: "Kop in de video", type: "string", group: "bovenaan", validation: (r) => r.required().max(60) }),
    defineField({ name: "intro", title: "Introtekst", type: "text", group: "overOns", rows: 3 }),
    defineField({ name: "telefoon", title: "Telefoon", type: "string", group: "contact", initialValue: "+31105916760" }),
    defineField({ name: "adres", title: "Adres", type: "text", group: "contact", rows: 2, initialValue: "Koningshoek 92295\n3144 BA Maassluis" }),
    defineField({ name: "facebook", title: "Facebook", type: "url", group: "social", description: "Leeg = niet tonen", initialValue: "https://www.facebook.com/PommiesMaassluis" }),
    defineField({ name: "instagram", title: "Instagram", type: "url", group: "social", description: "Leeg = niet tonen", initialValue: "https://www.instagram.com/_pommies/" }),
    defineField({ name: "ondertitel", title: "Regel boven het logo", type: "string", group: "bovenaan", description: "Bijv. 'Snackbar · Maassluis'", validation: (r) => r.max(40) }),
    defineField({ name: "menuIntro", title: "Tekst onder 'Menu'", type: "text", rows: 2, group: "menu" }),
    defineField({ name: "solliciterenTekst", title: "Tekst bij 'Zo solliciteer je'", type: "text", rows: 2, group: "werken" }),
    defineField({ name: "geenVacatures", title: "Tekst als er geen vacatures zijn", type: "string", group: "werken" }),
    defineField({ name: "slotKop", title: "Kop boven de laatste bestelknop", type: "string", group: "onderaan", description: "Bijv. 'Trek gekregen?'", validation: (r) => r.max(40) }),
    defineField({ name: "footerTekst", title: "Regel in de footer", type: "string", group: "onderaan", description: "Bijv. 'Snackbar Pommies · Koningshoek, Maassluis · KvK 34100647'" }),
    defineField({
      name: "routeTip",
      title: "Hoe vind je ons?",
      type: "string",
      group: "contact",
      description: "Eén zin onder de kaart, bijv. 'In winkelcentrum Koningshoek, gratis parkeren voor de deur.'",
    }),
    defineField({
      name: "goedOmTeWeten",
      title: "Goed om te weten",
      type: "array",
      group: "tijden",
      of: [{ type: "string" }],
      description: "Korte regels bij de openingstijden, bijv. 'Je kunt bij ons pinnen' of 'We bezorgen niet, alleen afhalen'. Leeg = niet tonen.",
    }),
    defineField({
      name: "menuBovenaan",
      title: "Menu: deze categorieën eerst",
      type: "array",
      group: "menu",
      of: [defineArrayMember({ type: "reference", to: [{ type: "menuCategorie" }], weak: true })],
      description: "In deze volgorde bovenaan het menu op de site. De rest volgt in de volgorde van onesix.",
    }),
    defineField({
      name: "productUitleg",
      title: "Menu: uitleg bij een product",
      type: "array",
      group: "menu",
      description: "Korte regel onder een product op de site, bijv. 'Dubbele burger met cheddar en uitjes'. De naam moet precies zo heten als in onesix.",
      of: [
        defineArrayMember({
          type: "object",
          name: "productRegel",
          fields: [
            defineField({ name: "product", title: "Productnaam (zoals in onesix)", type: "string", validation: (r) => r.required() }),
            defineField({ name: "tekst", type: "string", validation: (r) => r.required().max(90) }),
          ],
          preview: { select: { title: "product", subtitle: "tekst" } },
        }),
      ],
    }),
    defineField({
      name: "menuUitleg",
      title: "Menu: uitleg bij een categorie",
      type: "array",
      group: "menu",
      of: [
        defineArrayMember({
          type: "object",
          name: "uitleg",
          fields: [
            defineField({ name: "categorie", type: "reference", to: [{ type: "menuCategorie" }], weak: true, validation: (r) => r.required() }),
            defineField({ name: "tekst", type: "string", validation: (r) => r.required().max(80), description: "Bijv. 'Met friet en drinken.'" }),
          ],
          preview: { select: { title: "categorie.naam", subtitle: "tekst" } },
        }),
      ],
    }),
    defineField({
      name: "bestelUrl",
      title: "Link naar bestellen",
      group: "contact",
      type: "url",
      initialValue: "https://online.byonesix.com/pommies",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "openingstijden",
      title: "Openingstijden",
      group: "tijden",
      type: "array",
      validation: (r) => r.max(7),
      of: [
        defineArrayMember({
          type: "object",
          name: "dag",
          fields: [
            defineField({ name: "dag", type: "string", options: { list: DAGEN }, validation: (r) => r.required() }),
            defineField({ name: "gesloten", type: "boolean", initialValue: false }),
            defineField({
              name: "open",
              title: "Open (uu:mm)",
              type: "string",
              hidden: ({ parent }) => parent?.gesloten,
              validation: (r) => r.regex(TIJD, { name: "tijd" }),
            }),
            defineField({
              name: "dicht",
              title: "Dicht (uu:mm)",
              type: "string",
              hidden: ({ parent }) => parent?.gesloten,
              validation: (r) => r.regex(TIJD, { name: "tijd" }),
            }),
          ],
          preview: {
            select: { dag: "dag", open: "open", dicht: "dicht", gesloten: "gesloten" },
            prepare: ({ dag, open, dicht, gesloten }) => ({
              title: dag,
              subtitle: gesloten ? "Gesloten" : `${open ?? "?"} – ${dicht ?? "?"}`,
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "gesloten",
      title: "Afwijkende dagen",
      description: "Feestdagen of vakantie. Tijden leeg = die dag dicht. Tijden ingevuld = die dag gelden deze tijden in plaats van de gewone.",
      group: "tijden",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "dichtOp",
          fields: [
            defineField({ name: "datum", type: "date", validation: (r) => r.required() }),
            defineField({ name: "open", title: "Open (uu:mm)", type: "string", description: "Leeg = hele dag dicht", validation: (r) => r.regex(TIJD, { name: "tijd" }) }),
            defineField({ name: "dicht", title: "Dicht (uu:mm)", type: "string", description: "Leeg = hele dag dicht", validation: (r) => r.regex(TIJD, { name: "tijd" }) }),
            defineField({ name: "reden", type: "string", description: "Bijv. 'Oudejaarsdag'" }),
          ],
          preview: {
            select: { datum: "datum", open: "open", dicht: "dicht", reden: "reden" },
            prepare: ({ datum, open, dicht, reden }) => ({
              title: datum,
              subtitle: [open && dicht ? `${open} – ${dicht}` : "Dicht", reden].filter(Boolean).join(" · "),
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "heroVideo",
      title: "Openingsvideo",
      group: "bovenaan",
      description: "Korte loop zonder geluid bovenaan de site: mp4, liggend, ±8 seconden, max. 8 MB. Elke bezoeker downloadt hem, dus houd hem klein. Leeg = de standaardvideo.",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      // shortcut: size is checked after upload (Sanity has no pre-upload limit); bandwidth is why it matters.
      validation: (r) => r.custom(async (v: { asset?: { _ref?: string } } | undefined, ctx) => {
        if (!v?.asset?._ref) return true;
        const size = await ctx.getClient({ apiVersion }).fetch<number | null>(`*[_id == $id][0].size`, { id: v.asset._ref });
        return size && size > 8_000_000 ? `Deze video is ${(size / 1e6).toFixed(1)} MB. Maak hem kleiner dan 8 MB, bijv. korter of in 720p.` : true;
      }),
    }),
    defineField({
      name: "heroPoster",
      title: "Stilstaand beeld van de video",
      group: "bovenaan",
      description: "Te zien tot de video geladen is, en bij bezoekers die 'minder beweging' aan hebben. Neem een frame uit de video. Leeg = het standaardbeeld.",
      type: "image",
    }),
    defineField({
      name: "heroFotos",
      title: "Foto's in de openingsvideo",
      group: "bovenaan",
      description: "Twee foto's die op de computer links en rechts naast de video invliegen. Staand (3:4). Op de telefoon zie je ze niet.",
      type: "array",
      options: { layout: "grid" },
      validation: (r) => r.max(2),
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "Wat staat erop?", type: "string", description: "Voor slechtzienden en Google", validation: (r) => r.required() }),
          ],
        }),
      ],
    }),
    defineField({
      name: "sfeerfotos",
      title: "Sfeerfoto's",
      group: "overOns",
      description: "Staande foto's (4:5) werken het best. Sleep om de volgorde te wijzigen.",
      type: "array",
      options: { layout: "grid" },
      validation: (r) => r.max(12),
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({ name: "alt", title: "Wat staat erop?", type: "string", description: "Voor slechtzienden en Google", validation: (r) => r.required() }),
          ],
        }),
      ],
    }),
    defineField({
      name: "werkenBij",
      title: "Tekst bij Werken bij",
      group: "werken",
      type: "text",
      rows: 3,
      initialValue: "Kom ons team versterken. Geen ervaring nodig, wel zin om hard te werken en lol te hebben.",
    }),
    defineField({
      name: "sollicitatieMail",
      title: "Mailadres voor sollicitaties",
      group: "werken",
      type: "email",
      description: "Leeg = de knop belt het telefoonnummer.",
    }),
    defineField({
      name: "werkenBijFoto",
      title: "Foto bij 'Zo solliciteer je'",
      group: "werken",
      type: "image",
      options: { hotspot: true },
      description: "Op de pagina Werken bij, naast hoe je solliciteert. Bijv. het team achter de toonbank. Leeg = een sfeerfoto.",
      fields: [defineField({ name: "alt", title: "Wat staat erop?", type: "string", description: "Voor slechtzienden en Google" })],
    }),
  ],
});

export const actie = defineType({
  name: "actie",
  title: "Actiebanner",
  type: "document",
  icon: BellIcon,
  fields: [
    defineField({
      name: "soort",
      title: "Soort",
      type: "string",
      options: {
        list: [
          { title: "Mededeling: balk helemaal bovenaan de site (bijv. 'Dicht met kerst')", value: "mededeling" },
          { title: "Actie: blok boven het menu, met foto", value: "actie" },
        ],
        layout: "radio",
      },
      initialValue: "mededeling",
      validation: (r) => r.required(),
    }),
    defineField({ name: "titel", type: "string", validation: (r) => r.required().max(60) }),
    defineField({ name: "tekst", type: "text", rows: 2 }),
    defineField({
      name: "afbeelding", type: "image", options: { hotspot: true },
      description: "Alleen bij een actie.", hidden: ({ document }) => document?.soort === "mededeling",
    }),
    defineField({
      name: "toonOp",
      title: "Tonen op",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Website", value: "website" },
          { title: "Tv's (per tv aan of uit te zetten bij de tv zelf)", value: "tv" },
        ],
      },
      initialValue: ["website", "tv"],
    }),
    defineField({ name: "tot", title: "Tonen tot en met", type: "date", description: "Leeg = blijft staan" }),
  ],
  preview: { select: { title: "titel", subtitle: "soort" } },
});

export const tv = defineType({
  name: "tv",
  title: "Tv",
  type: "document",
  icon: DesktopIcon,
  fields: [
    defineField({
      name: "nummer",
      type: "number",
      description: "Deze tv toont pommies.nl/tv/<nummer>",
      validation: (r) =>
        r.required().integer().min(1).custom(async (nummer, { document, getClient }) => {
          const id = document?._id.replace(/^drafts\./, "");
          const dubbel = await getClient({ apiVersion: "2026-12-01" }).fetch<number>(
            `count(*[_type == "tv" && nummer == $nummer && !(_id in [$id, "drafts." + $id])])`,
            { nummer, id },
          );
          return dubbel ? "Dit nummer is al in gebruik" : true;
        }),
    }),
    defineField({ name: "naam", type: "string", description: "Bijv. 'Links boven de counter'" }),
    defineField({
      name: "weergave",
      type: "string",
      initialValue: "lijst",
      options: {
        layout: "radio",
        list: [
          { title: "Lijst: namen en prijzen in kolommen", value: "lijst" },
          { title: "Foto's: elk product met foto, naam en prijs", value: "fotos" },
          { title: "Carrousel: één product groot, wisselt steeds, met de lijst ernaast", value: "carrousel" },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "seconden",
      title: "Seconden per product",
      type: "number",
      initialValue: 8,
      description: "Hoe lang elk product vooraan staat voordat de volgende komt. Lager = sneller.",
      hidden: ({ document }) => document?.weergave !== "carrousel",
      validation: (r) => r.min(3).max(60),
    }),
    defineField({
      name: "blokken",
      title: "Wat staat erop",
      description: "In deze volgorde. Een onesix-categorie volgt de prijzen en 'uitverkocht' uit onesix. Een eigen blok is voor wat niet in onesix staat, zoals koffie.",
      type: "array",
      validation: (r) => r.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "onesixBlok",
          title: "Onesix-categorie",
          icon: MenuIcon,
          fields: [
            defineField({ name: "categorie", type: "reference", to: [{ type: "menuCategorie" }], weak: true, validation: (r) => r.required() }),
            defineField({ name: "titel", type: "string", description: "Leeg = de naam uit onesix" }),
            defineField({ name: "notitie", type: "string", description: "Kleine regel onder de titel, bijv. 'Aardbei, banaan, chocolade of vanille'" }),
            defineField({
              name: "alleen",
              title: "Alleen deze producten",
              description: "Leeg = alle producten van de categorie. Kies je er een paar, dan alleen die, in deze volgorde.",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "keuze",
                  fields: [
                    defineField({ name: "product", type: "string", components: { input: ProductKeuze }, validation: (r) => r.required() }),
                    defineField({ name: "omschrijving", type: "string", description: "Bijv. 'Burger, verse friet en een blikje'", validation: (r) => r.max(90) }),
                  ],
                  preview: { select: { title: "product", subtitle: "omschrijving" } },
                }),
              ],
            }),
          ],
          preview: {
            select: { titel: "titel", naam: "categorie.naam", alleen: "alleen" },
            prepare: ({ titel, naam, alleen }) => ({ title: titel || naam || "Kies een categorie", subtitle: `onesix${alleen?.length ? ` · ${alleen.length} gekozen` : " · alle producten"}` }),
          },
        }),
        defineArrayMember({
          type: "object",
          name: "eigenBlok",
          title: "Eigen blok",
          icon: CaseIcon,
          fields: [
            defineField({ name: "titel", type: "string", validation: (r) => r.required() }),
            defineField({ name: "notitie", type: "string" }),
            defineField({
              name: "regels",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "regel",
                  fields: [
                    defineField({ name: "naam", type: "string", validation: (r) => r.required() }),
                    defineField({ name: "omschrijving", type: "string" }),
                    defineField({ name: "prijs", title: "Prijs (of klein)", type: "number", description: "In euro, bijv. 2.95" }),
                    defineField({ name: "middel", type: "number", description: "Alleen bij maten" }),
                    defineField({ name: "groot", type: "number", description: "Alleen bij maten" }),
                  ],
                  preview: {
                    select: { title: "naam", prijs: "prijs", middel: "middel", groot: "groot" },
                    prepare: ({ title, prijs, middel, groot }) => ({ title, subtitle: [prijs, middel, groot].filter((x) => x != null).map((x) => `€ ${Number(x).toFixed(2)}`).join(" / ") }),
                  },
                }),
              ],
            }),
          ],
          preview: { select: { title: "titel" }, prepare: ({ title }) => ({ title, subtitle: "eigen blok" }) },
        }),
      ],
    }),
    defineField({
      name: "achtergrond",
      title: "Achtergrondfoto",
      type: "image",
      options: { hotspot: true },
      description: "Liggend, minstens 1920×1080. Leeg = zwart.",
    }),
    defineField({
      name: "achtergrondVideo",
      title: "Achtergrondvideo (in plaats van de foto)",
      type: "file",
      options: { accept: "video/mp4,video/webm" },
      description: "Speelt zonder geluid in een lus. Mp4, 1080p, kort houden: de pc achter de counter is oud.",
    }),
    defineField({
      name: "donker",
      title: "Donkere laag over de achtergrond (%)",
      type: "number",
      initialValue: 60,
      description: "Hoe donkerder, hoe beter de tekst leesbaar is. 0 = geen laag.",
      validation: (r) => r.min(0).max(90),
    }),
    defineField({
      name: "meldingen",
      title: "Mededelingen en acties tonen op deze tv",
      type: "boolean",
      initialValue: true,
      description: "Uit = deze tv toont geen balk onderaan, ook als er een mededeling of actie loopt.",
    }),
  ],
  preview: {
    select: { nummer: "nummer", naam: "naam" },
    prepare: ({ nummer, naam }) => ({ title: `Tv ${nummer ?? "?"}`, subtitle: naam }),
  },
});

// Filled by the onesix sync (lib/onesix/sync.ts), read-only in Studio: change the menu in onesix.
export const menuCategorie = defineType({
  name: "menuCategorie",
  title: "Menucategorie (uit onesix)",
  type: "document",
  icon: MenuIcon,
  readOnly: true,
  fields: [
    defineField({ name: "naam", type: "string" }),
    defineField({ name: "onesixId", type: "string" }),
    defineField({ name: "volgorde", type: "number" }),
    defineField({ name: "inOnesix", title: "Staat nog in onesix", type: "boolean" }),
    defineField({
      name: "producten",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "product",
          fields: [
            defineField({ name: "naam", type: "string" }),
            defineField({ name: "prijsCenten", type: "number" }),
            defineField({ name: "uitverkocht", type: "boolean" }),
            defineField({ name: "afbeelding", type: "url" }),
          ],
          preview: {
            select: { title: "naam", prijs: "prijsCenten", uit: "uitverkocht" },
            prepare: ({ title, prijs, uit }) => ({
              title,
              subtitle: uit ? "Niet beschikbaar" : `€ ${(prijs / 100).toFixed(2).replace(".", ",")}`,
            }),
          },
        }),
      ],
    }),
  ],
  orderings: [{ title: "Volgorde", name: "volgorde", by: [{ field: "volgorde", direction: "asc" }] }],
  preview: { select: { title: "naam", inOnesix: "inOnesix" }, prepare: ({ title, inOnesix }) => ({ title, subtitle: inOnesix ? "" : "Niet meer in onesix" }) },
});

export const vacature = defineType({
  name: "vacature",
  title: "Vacature",
  type: "document",
  icon: CaseIcon,
  fields: [
    defineField({ name: "titel", type: "string", description: "Bijv. 'Medewerker keuken'", validation: (r) => r.required().max(60) }),
    defineField({ name: "soort", type: "string", description: "Bijv. 'Bijbaan · 10–20 uur per week'" }),
    defineField({ name: "tekst", title: "Omschrijving", type: "text", rows: 5 }),
    defineField({ name: "tot", title: "Tonen tot en met", type: "date", description: "Leeg = blijft staan" }),
  ],
  preview: { select: { title: "titel", subtitle: "soort" } },
});

export const schemaTypes = [settings, actie, vacature, tv, menuCategorie];
