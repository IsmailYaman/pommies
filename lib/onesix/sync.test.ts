import { test } from "node:test";
import assert from "node:assert/strict";
import { planSync } from "./sync.ts";
import type { Category } from "./parse.ts";

const menu: Category[] = [
  { id: "1", name: "Burgers", products: [{ name: "Triple Tower", priceCents: 1095, soldOut: false, image: "https://img/x.png" }] },
  { id: "2", name: "Snacks", products: [{ name: "Kroket", priceCents: null, soldOut: true, image: null }] },
];

test("first sync writes every category, without null fields", () => {
  const docs = planSync(menu, []);
  assert.deepEqual(docs.map((d) => d._id), ["onesix-1", "onesix-2"]);
  assert.deepEqual(docs[1].producten[0], { _key: "0", _type: "product", naam: "Kroket", uitverkocht: true });
});

test("unchanged menu writes nothing, even with Sanity system fields and other key order", () => {
  const stored = planSync(menu, []).map((d) => ({ _rev: "abc", _updatedAt: "2026", ...d, producten: d.producten.map((p) => Object.fromEntries(Object.entries(p).reverse())) })) as unknown as ReturnType<typeof planSync>;
  assert.deepEqual(planSync(menu, stored), []);
});

test("a price change rewrites only that category", () => {
  const stored = planSync(menu, []);
  const nieuw = structuredClone(menu);
  nieuw[0].products[0].priceCents = 1150;
  assert.deepEqual(planSync(nieuw, stored).map((d) => d._id), ["onesix-1"]);
});

test("a category removed from onesix is flagged, not deleted", () => {
  const stored = planSync(menu, []);
  const docs = planSync(menu.slice(0, 1), stored);
  assert.deepEqual(docs.map((d) => [d._id, d.inOnesix]), [["onesix-2", false]]);
  assert.deepEqual(planSync(menu.slice(0, 1), [stored[0], { ...stored[1], inOnesix: false }]), []);
});
