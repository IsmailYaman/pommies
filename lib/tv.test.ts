import { test } from "node:test";
import assert from "node:assert/strict";
import { tvLayout } from "./tv.ts";

const cat = (n: number, naam = "Kroket") => ({ naam: "X", producten: Array.from({ length: n }, () => ({ naam })) });

test("few short items: one or two big columns, capped font", () => {
  const l = tvLayout([cat(4)], 80);
  assert.equal(l.fontVh, 4.5);
});

test("more items: more columns, smaller text, still readable", () => {
  const klein = tvLayout([cat(8), cat(8)], 80);
  const groot = tvLayout([cat(16), cat(16), cat(12)], 80);
  assert.ok(groot.kolommen >= klein.kolommen);
  assert.ok(groot.fontVh < klein.fontVh);
  assert.ok(groot.fontVh > 2, `font ${groot.fontVh}vh too small for 3 m`);
});

test("long names push towards fewer, wider columns", () => {
  const kort = tvLayout([cat(30)], 80);
  const lang = tvLayout([cat(30, "Chicken Sandwich Original Combi Deal Extra")], 80);
  assert.ok(lang.kolommen <= kort.kolommen);
});

import { bouwBlokken, zonderGedeeldeStaart, type RuwBlok } from "./tv.ts";

const p = (naam: string, prijsCenten: number, uitverkocht = false) => ({ naam, prijsCenten, uitverkocht });
const patat: RuwBlok = {
  _key: "a", _type: "onesixBlok",
  categorie: { naam: "Verse patat", inOnesix: true, producten: [p("Klein patat", 310), p("Middel patat", 360), p("Grote patat", 440, true), p("Sharebag patat normaal", 1495), p("Sharebag patat groot", 1595), p("Mayo", 80), p("Bitterballen", 295, true)] },
};

test("sizes merge into one row with klein/middel/groot; sold-out size is empty; sold-out product is left out", () => {
  const [b] = bouwBlokken([patat]);
  assert.equal(b.titel, "Verse patat");
  assert.ok(b.maten);
  assert.deepEqual(b.regels.map((r) => [r.naam, r.prijzen]), [
    ["Patat", [310, 360, undefined]],
    ["Sharebag patat", [undefined, 1495, 1595]],
    ["Mayo", [80]],
  ]);
});

test("'alleen' picks products in that order, adds descriptions, skips unknown names", () => {
  const [b] = bouwBlokken([{ ...patat, titel: "Friet", alleen: [{ product: "mayo ", omschrijving: "Huisgemaakt" }, { product: "Bestaat niet" }] }]);
  assert.equal(b.titel, "Friet");
  assert.deepEqual(b.regels.map((r) => [r.naam, r.omschrijving]), [["Mayo", "Huisgemaakt"]]);
  assert.equal(b.maten, false);
});

test("own block: euros to cents, three prices only when middel or groot is set; empty blocks and gone categories drop", () => {
  const blokken = bouwBlokken([
    { _key: "b", _type: "eigenBlok", titel: "IJs", regels: [{ _key: "1", naam: "Kinderijs", prijs: 1.5 }, { _key: "2", naam: "Slush", middel: 2, groot: 2.95 }] },
    { _key: "c", _type: "eigenBlok", titel: "Leeg", regels: [] },
    { _key: "d", _type: "onesixBlok", categorie: { naam: "Weg", inOnesix: false, producten: [p("X", 1)] } },
  ]);
  assert.equal(blokken.length, 1);
  assert.deepEqual(blokken[0].regels.map((r) => r.prijzen), [[150], [undefined, 200, 295]]);
});

test("shared suffix is dropped only when every name has it", () => {
  assert.deepEqual(zonderGedeeldeStaart(["Cheesy Combi Deal", "Triple Tower Combi Deal"]), ["Cheesy", "Triple Tower"]);
  assert.deepEqual(zonderGedeeldeStaart(["Cheesy Combi Deal", "Kipsaté"]), ["Cheesy Combi Deal", "Kipsaté"]);
});
