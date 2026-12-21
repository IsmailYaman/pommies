import { test } from "node:test";
import assert from "node:assert/strict";
import { openNu, type Tijd } from "./open.ts";

const tijden: Tijd[] = [
  { dag: "vrijdag", open: "16:00", dicht: "01:00" },
  { dag: "zaterdag", open: "12:00", dicht: "22:00" },
  { dag: "zondag", gesloten: true },
  { dag: "maandag", open: "12:00", dicht: "20:00" },
];
// December: Amsterdam is UTC+1. 18-12-2026 is a Friday.
const at = (iso: string) => openNu(tijden, new Date(iso));

test("open within today's hours", () => {
  assert.deepEqual(at("2026-12-18T17:30:00Z"), { open: true, tekst: "Nu open · tot 01:00" });
});

test("still open after midnight from the day before", () => {
  assert.deepEqual(at("2026-12-18T23:30:00Z"), { open: true, tekst: "Nu open · tot 01:00" }); // Sat 00:30
  assert.deepEqual(at("2026-12-19T00:30:00Z"), { open: false, tekst: "Opent om 12:00" }); // Sat 01:30
});

test("closed before opening, after closing and on closed days", () => {
  assert.deepEqual(at("2026-12-18T10:00:00Z"), { open: false, tekst: "Opent om 16:00" });
  assert.deepEqual(at("2026-12-19T21:30:00Z"), { open: false, tekst: "Maandag open om 12:00" }); // Sat 22:30, Sunday closed
  assert.deepEqual(at("2026-12-20T12:00:00Z"), { open: false, tekst: "Morgen open om 12:00" }); // Sunday
  assert.deepEqual(at("2026-12-21T20:30:00Z"), { open: false, tekst: "Vrijdag open om 16:00" }); // Mon 21:30, Tue–Thu unknown
});

test("closed dates override the weekly hours", () => {
  const dicht = ["2026-12-19", "2026-12-21"]; // Saturday and Monday
  const op = (iso: string) => openNu(tijden, new Date(iso), dicht);
  assert.deepEqual(op("2026-12-19T13:00:00Z"), { open: false, tekst: "Vrijdag open om 16:00" }); // Sat 14:00, Sun closed, Mon closed date
  assert.deepEqual(op("2026-12-18T23:30:00Z"), { open: true, tekst: "Nu open · tot 01:00" }); // Sat 00:30: Friday's late hours still count
  assert.deepEqual(openNu(tijden, new Date("2026-12-18T23:30:00Z"), ["2026-12-18"]), { open: false, tekst: "Opent om 12:00" }); // Friday was a closed date
  assert.deepEqual(op("2026-12-18T17:30:00Z"), { open: true, tekst: "Nu open · tot 01:00" }); // other days untouched
});

test("every day closed", () => {
  assert.deepEqual(openNu([{ dag: "maandag", gesloten: true }], new Date("2026-12-21T12:00:00Z")), { open: false, tekst: "Nu gesloten" });
});

test("no hours filled in", () => {
  assert.equal(openNu([], new Date()), null);
});
