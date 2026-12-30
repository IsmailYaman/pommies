export type Tijd = { dag: string; gesloten?: boolean; open?: string; dicht?: string };
/** A date with other hours than usual ("2026-12-31", 11:30–16:00), or closed all day when open/dicht are empty. */
export type Afwijking = { datum: string; open?: string; dicht?: string };
type Uren = { open: string; dicht: string };

const DAGEN = ["zondag", "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag"]; // Date.getDay() order
const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const nacht = (t: Uren) => min(t.dicht) <= min(t.open); // closes after midnight

export const WEEK = [...DAGEN.slice(1), DAGEN[0]];

/** "2026-12-25": the calendar date in Dutch time, the same format as a Sanity date field. */
export const datumNl = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Amsterdam" }).format(d);

/**
 * "Nu open · tot 22:00" / "Opent om 12:00" / "Morgen open om 12:00" at `now`, in Dutch time. Null when no hours are filled in.
 * `afwijkend` holds dates with other hours, e.g. holidays: they win over the weekly hours (no times = closed that day).
 */
export function openNu(tijden: Tijd[], now: Date, afwijkend: Afwijking[] = []): { open: boolean; tekst: string } | null {
  if (!tijden.length) return null;
  const parts = new Intl.DateTimeFormat("nl-NL", {
    timeZone: "Europe/Amsterdam", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const dag = get("weekday");
  const nu = Number(get("hour")) * 60 + Number(get("minute"));
  const naamOp = (i: number) => DAGEN[(DAGEN.indexOf(dag) + i + 7) % 7];
  // Hours on the day i days from today: a date in `afwijkend` wins over the weekly hours.
  // shortcut: +i×24h can land on the wrong date within an hour of midnight on DST switch nights; fine for a badge.
  const urenOp = (i: number): Uren | undefined => {
    const a = afwijkend.find((x) => x.datum === datumNl(new Date(now.getTime() + i * 86_400_000)));
    if (a) return a.open && a.dicht ? { open: a.open, dicht: a.dicht } : undefined;
    const t = tijden.find((x) => x.dag === naamOp(i) && !x.gesloten && x.open && x.dicht);
    return t && { open: t.open!, dicht: t.dicht! };
  };
  const gisteren = urenOp(-1);
  const vandaag = urenOp(0);

  if (gisteren && nacht(gisteren) && nu < min(gisteren.dicht)) return { open: true, tekst: `Nu open · tot ${gisteren.dicht}` };
  if (vandaag) {
    if (nu >= min(vandaag.open) && (nacht(vandaag) || nu < min(vandaag.dicht))) return { open: true, tekst: `Nu open · tot ${vandaag.dicht}` };
    if (nu < min(vandaag.open)) return { open: false, tekst: `Opent om ${vandaag.open}` };
  }
  // Closed for the rest of today: name the next opening day ("Morgen open om 12:00", "Maandag open om 12:00").
  for (let i = 1; i <= 14; i++) {
    const t = urenOp(i);
    if (t) return { open: false, tekst: `${i === 1 ? "Morgen" : naamOp(i)[0].toUpperCase() + naamOp(i).slice(1)} open om ${t.open}` };
  }
  return { open: false, tekst: "Nu gesloten" };
}
