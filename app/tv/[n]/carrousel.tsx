"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export type Slide = { key: string; naam: string; omschrijving?: string; prijs?: string; groot?: string };

const UIT = [0.16, 1, 0.3, 1] as const; // ease-out-expo

// Like the old board: the current product big in front, the next two smaller and further back. Every few s
// (seconden, set in Studio) the front one leaves, the others step forward and a new one comes in at the back. The list stays on the right.
const PLEK = [
  { x: "0vw", y: "0vh", scale: 1, opacity: 1, filter: "brightness(1)", zIndex: 3 },
  { x: "21vw", y: "-9vh", scale: 0.55, opacity: 1, filter: "brightness(.8)", zIndex: 2 },
  { x: "33vw", y: "-15vh", scale: 0.36, opacity: 1, filter: "brightness(.62)", zIndex: 1 },
];
const ACHTER = { x: "41vw", y: "-19vh", scale: 0.2, opacity: 0, filter: "brightness(.5)", zIndex: 0 };
const WEG = { x: "-10vw", y: "0vh", scale: 1.08, opacity: 0, zIndex: 4, transition: { duration: 0.6, ease: "easeIn" as const } };

export function Carrousel({ titel, slides, seconden = 8 }: { titel: string; slides: Slide[]; seconden?: number }) {
  const [nu, setNu] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setNu((i) => (i + 1) % slides.length), Math.max(3, seconden) * 1000);
    return () => clearInterval(t);
  }, [slides.length, seconden]);
  // Warm the cache for the photo that comes in at the back next, so it never pops in empty.
  useEffect(() => {
    const volgende = slides[(nu + 3) % slides.length]?.groot;
    if (volgende) new Image().src = volgende;
  }, [nu, slides]);

  const s = slides[nu];
  const rij = Array.from({ length: Math.min(3, slides.length) }, (_, d) => slides[(nu + d) % slides.length]);
  // List text as large as fits the column: grow while no name is cut off and nothing spills past the bottom.
  // Refits whenever the column changes size (window resize, announcement bar appearing).
  const lijst = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const el = lijst.current;
    if (!el) return;
    const past = (f: number) => {
      el.style.fontSize = `${f}vh`;
      const afgekapt = [...el.querySelectorAll<HTMLElement>("[data-naam]")].some((n) => n.scrollWidth > n.clientWidth + 1);
      return !afgekapt && el.scrollHeight <= el.clientHeight + 1;
    };
    let bezig = false;
    const pas = () => {
      if (bezig) return;
      bezig = true;
      let f = 1.2;
      while (f < 3.6 && past(f + 0.05)) f += 0.05;
      past(f);
      requestAnimationFrame(() => { bezig = false; }); // our own font change also triggers the observer: ignore that one
    };
    document.fonts.ready.then(pas);
    const ro = new ResizeObserver(pas);
    ro.observe(el.parentElement!);
    return () => ro.disconnect();
  }, [slides]);

  return (
    <div className="grid h-full grid-cols-[1.35fr_1fr] grid-rows-[minmax(0,1fr)] gap-[3vw]">
      <div className="relative flex min-h-0 flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={s.key}
            initial={{ opacity: 0, y: "1.5vh" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.3, ease: "easeIn" } }}
            transition={{ duration: 0.7, ease: UIT }}
          >
            <h1 className="text-balance font-[family-name:var(--font-kop)] text-[7.5vh] uppercase leading-[1.02]">{s.naam}</h1>
            {s.omschrijving && <p className="mt-[1vh] max-w-[40ch] text-[2.8vh] leading-[1.3] text-[#f6eedc]/80">{s.omschrijving}</p>}
          </motion.div>
        </AnimatePresence>

        <div className="relative min-h-0 flex-1">
          <div aria-hidden className="absolute bottom-0 left-[-4vw] h-[90%] w-[42vw] rounded-full bg-[radial-gradient(closest-side,rgba(223,181,122,.22),transparent)]" />
          <AnimatePresence initial={false}>
            {rij.map((v, plek) => (
              <motion.div
                key={v.key}
                className="absolute bottom-[3vh] left-0 flex h-[92%] w-[34vw] items-end justify-center"
                style={{ transformOrigin: "50% 100%" }}
                initial={ACHTER}
                animate={PLEK[plek]}
                exit={WEG}
                transition={{ duration: 1.1, ease: UIT }}
              >
                {v.groot && (
                  // eslint-disable-next-line @next/next/no-img-element -- onesix CDN sizes it
                  <img src={v.groot} alt="" className="max-h-full w-full object-contain object-bottom drop-shadow-[0_2.5vh_2.5vh_rgba(0,0,0,.6)]" />
                )}
              </motion.div>
            ))}
          </AnimatePresence>
          <AnimatePresence>
            {s.prijs && (
              <motion.div
                key={s.key}
                className="absolute left-[25vw] top-[8%] z-10 rotate-[-4deg] rounded-[1.4vh] bg-[#dfb57a] px-[1.6vw] py-[1.2vh] text-center text-[#0f0d08] shadow-[0_1vh_2.5vh_rgba(0,0,0,.45)]"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, transition: { delay: 0.6, duration: 0.5, ease: UIT } }}
                exit={{ opacity: 0, transition: { duration: 0.2 } }}
              >
                <p className="text-[1.9vh] font-semibold uppercase tracking-[.14em]">Voor maar</p>
                <p className="font-[family-name:var(--font-kop)] text-[6.5vh] leading-none tabular-nums">{s.prijs}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex min-h-0 flex-col overflow-hidden pt-[4vh]">
        <h2 className="font-[family-name:var(--font-kop)] text-[5vh] uppercase leading-none text-[#dfb57a]">{titel}</h2>
        <ul ref={lijst} className="mt-[1.5vh] min-h-0 flex-1 overflow-hidden" style={{ fontSize: "1.2vh" }}>
          {slides.map((v, i) => (
            <li key={v.key} className={`relative flex items-baseline gap-[.6em] px-[.6em] leading-[1.45] transition-colors duration-500 ${i === nu ? "text-[#0f0d08]" : "text-[#f6eedc]/80"}`}>
              {i === nu && <motion.span layoutId="nu" className="absolute inset-0 -z-0 rounded-[.4em] bg-[#dfb57a]" transition={{ duration: 0.6, ease: UIT }} />}
              <span data-naam className="relative truncate">{v.naam}</span>
              <span aria-hidden className={`relative mb-[.25em] flex-1 border-b border-dotted ${i === nu ? "border-[#0f0d08]/30" : "border-[#f6eedc]/20"}`} />
              <span className="relative font-semibold tabular-nums">{v.prijs}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
