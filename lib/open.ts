export type Tijd = { dag: string; gesloten?: boolean; open?: string; dicht?: string };

const DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"]; // Date.getDay() order
const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const nacht = (t: Tijd) => !!(t.open && t.dicht && min(t.dicht) <= min(t.open)); // closes after midnight

export const WEEK = [...DAGEN.slice(1), DAGEN[0]];

/** "Nu open · tot 22:00" / "Opent om 12:00" / "Morgen open om 12:00" at `now`, in Dutch time. Null when no hours are filled in. */
export function openNu(tijden: Tijd[], now: Date): { open: boolean; tekst: string } | null {
  if (!tijden.length) return null;
  const parts = new Intl.DateTimeFormat("nl-NL", {
    timeZone: "Europe/Amsterdam", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const dag = get("weekday");
  const nu = Number(get("hour")) * 60 + Number(get("minute"));
  const vandaag = tijden.find((t) => t.dag === dag && !t.gesloten && t.open && t.dicht);
  const gisteren = tijden.find((t) => t.dag === DAGEN[(DAGEN.indexOf(dag) + 6) % 7] && !t.gesloten);

  if (gisteren && nacht(gisteren) && nu < min(gisteren.dicht!)) return { open: true, tekst: `Nu open · tot ${gisteren.dicht}` };
  if (vandaag) {
    if (nu >= min(vandaag.open!) && (nacht(vandaag) || nu < min(vandaag.dicht!))) return { open: true, tekst: `Nu open · tot ${vandaag.dicht}` };
    if (nu < min(vandaag.open!)) return { open: false, tekst: `Opent om ${vandaag.open}` };
  }
  // Closed for the rest of today: name the next opening day ("Morgen open om 12:00", "Maandag open om 12:00").
  for (let i = 1; i <= 7; i++) {
    const naam = DAGEN[(DAGEN.indexOf(dag) + i) % 7];
    const t = tijden.find((x) => x.dag === naam && !x.gesloten && x.open && x.dicht);
    if (t) return { open: false, tekst: `${i === 1 ? "Morgen" : naam[0].toUpperCase() + naam.slice(1)} open om ${t.open}` };
  }
  return { open: false, tekst: "Nu gesloten" };
}
