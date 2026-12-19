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
