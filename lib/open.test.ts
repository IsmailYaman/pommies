import { test } from "node:test";
import assert from "node:assert/strict";
import { openNu, type Tijd } from "./open.ts";

const tijden: Tijd[] = [
  { dag: "vrijdag", open: "16:00", dicht: "01:00" },
  { dag: "zaterdag", open: "12:00", dicht: "22:00" },
  { dag: "zondag", gesloten: true },
];
// December: Amsterdam is UTC+1. 18-12-2026 is a Friday.
const at = (iso: string) => openNu(tijden, new Date(iso));

test("open within today's hours", () => {
  assert.deepEqual(at("2026-12-18T17:30:00Z"), { open: true, tekst: "Nu open · tot 01:00" });
});

test("still open after midnight from the day before", () => {
  assert.deepEqual(at("2026-12-18T23:30:00Z"), { open: true, tekst: "Nu open · tot 01:00" }); // Sat 00:30
  assert.deepEqual(at("2026-12-19T00:30:00Z"), { open: false, tekst: "Gesloten · vandaag vanaf 12:00" }); // Sat 01:30
});

test("closed before opening, after closing and on closed days", () => {
  assert.deepEqual(at("2026-12-18T10:00:00Z"), { open: false, tekst: "Gesloten · vandaag vanaf 16:00" });
  assert.deepEqual(at("2026-12-19T21:30:00Z"), { open: false, tekst: "Nu gesloten" }); // Sat 22:30
  assert.deepEqual(at("2026-12-20T12:00:00Z"), { open: false, tekst: "Nu gesloten" }); // Sunday
});

test("no hours filled in", () => {
  assert.equal(openNu([], new Date()), null);
});
