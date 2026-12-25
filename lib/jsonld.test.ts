import { test } from "node:test";
import assert from "node:assert/strict";
import { restaurantJsonLd } from "./jsonld.ts";

test("address, phone and hours map to schema.org; closed days are left out", () => {
  const ld = restaurantJsonLd({
    telefoon: "010 591 6760",
    adres: "Koningshoek 92295\n3144 BA Maassluis",
    instagram: "https://www.instagram.com/_pommies/",
    openingstijden: [
      { dag: "vrijdag", open: "16:00", dicht: "01:00" },
      { dag: "zondag", gesloten: true },
    ],
  });
  assert.equal(ld.telephone, "+31105916760");
  assert.deepEqual(ld.sameAs, ["https://www.instagram.com/_pommies/"]);
  assert.deepEqual(ld.address, {
    "@type": "PostalAddress", streetAddress: "Koningshoek 92295", addressCountry: "NL", postalCode: "3144 BA", addressLocality: "Maassluis",
  });
  assert.deepEqual(ld.openingHoursSpecification, [
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Friday", opens: "16:00", closes: "01:00" },
  ]);
});

test("empty settings still give a valid Restaurant", () => {
  const ld = restaurantJsonLd({});
  assert.equal(ld["@type"], "Restaurant");
  assert.equal("address" in ld, false);
  assert.equal("sameAs" in ld, false);
  assert.deepEqual(ld.openingHoursSpecification, []);
});
