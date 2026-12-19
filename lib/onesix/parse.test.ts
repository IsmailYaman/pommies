import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseMenu } from "./parse.ts";

// fixture.html: saved copy of online.byonesix.com/pommies from 19-12-2026.
const html = readFileSync(new URL("./fixture.html", import.meta.url), "utf8");

test("parses all 13 categories, without Populair and the cart", () => {
  const menu = parseMenu(html);
  assert.deepEqual(
    menu.map((c) => c.name),
    ["Burgers", "Chickenburgers", "Kipspecialiteiten", "Barbecue", "Snacks", "Broodjes met snacks", "Chicken bucket",
      "Combi Deals", "Verse patat", "Smoothies", "Frisdranken", "Sauzen", "Milkshakes"],
  );
  assert.equal(menu[0].id, "3028580173629888209");
});

test("parses products with price, image and sold-out state", () => {
  const products = parseMenu(html).flatMap((c) => c.products);
  assert.ok(products.length > 90, `only ${products.length} products`);

  const triple = products.find((p) => p.name === "Triple Tower");
  assert.deepEqual(triple, {
    name: "Triple Tower",
    priceCents: 1095,
    soldOut: false,
    image: "https://img.onesix.co/files/d826cb3b-396f-49e1-b244-aef717bb1c1e.png",
  });

  const bbq = products.find((p) => p.name === "BBQ Chicken");
  assert.equal(bbq?.soldOut, true);
  assert.equal(bbq?.priceCents, null);
});

test("throws on a page with an unexpected shape", () => {
  assert.throws(() => parseMenu("<html><body>Onderhoud</body></html>"));
  assert.throws(() => parseMenu(html.replaceAll("<h3", "<h4").replaceAll("</h3>", "</h4>")));
  assert.throws(() => parseMenu(html.replaceAll('<p class="text-muted">€', '<span class="price">€')));
});
