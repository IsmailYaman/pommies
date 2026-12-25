import type { Tijd } from "./open.ts";

const DAG: Record<string, string> = {
  maandag: "Monday", dinsdag: "Tuesday", woensdag: "Wednesday", donderdag: "Thursday",
  vrijdag: "Friday", zaterdag: "Saturday", zondag: "Sunday",
};

type Info = { telefoon?: string; adres?: string; bestelUrl?: string; openingstijden?: Tijd[]; facebook?: string; instagram?: string };

/**
 * schema.org Restaurant for Google (hours, address, phone in search and Maps). Hours come from Studio.
 * Past midnight stays one entry (closes < opens), which is how Google reads late hours.
 */
export function restaurantJsonLd({ telefoon, adres, bestelUrl, openingstijden = [], facebook, instagram }: Info) {
  const [straat, plaatsRegel = ""] = (adres ?? "").split("\n").map((r) => r.trim());
  const plaats = plaatsRegel.match(/^(\d{4}\s?[A-Z]{2})\s+(.+)$/);
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: "Snackbar Pommies",
    url: "https://pommies.nl",
    image: "https://pommies.nl/hero-poster.jpg",
    servesCuisine: ["Friet", "Burgers", "Snacks"],
    hasMenu: "https://pommies.nl/#menu",
    ...((facebook || instagram) && { sameAs: [facebook, instagram].filter(Boolean) }), // social profiles, for Google
    ...(telefoon && { telephone: telefoon.replace(/[^\d+]/g, "").replace(/^0/, "+31") }),
    ...(bestelUrl && { potentialAction: { "@type": "OrderAction", target: bestelUrl } }),
    ...(straat && {
      address: {
        "@type": "PostalAddress", streetAddress: straat, addressCountry: "NL",
        ...(plaats ? { postalCode: plaats[1], addressLocality: plaats[2] } : { addressLocality: plaatsRegel }),
      },
    }),
    openingHoursSpecification: openingstijden
      .filter((t) => !t.gesloten && t.open && t.dicht && DAG[t.dag])
      .map((t) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: DAG[t.dag], opens: t.open, closes: t.dicht })),
  };
}
