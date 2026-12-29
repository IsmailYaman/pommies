"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export type Slide = { key: string; naam: string; omschrijving?: string; prijs?: string; groot?: string; klein?: string };

const ELKE = 8000; // ms per product
const UIT = [0.16, 1, 0.3, 1] as const; // ease-out-expo

// One product big on the left, the next two small, the full list on the right with the current one marked.
export function Carrousel({ titel, slides }: { titel: string; slides: Slide[] }) {
  const [nu, setNu] = useState(0);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => setNu((i) => (i + 1) % slides.length), ELKE);
    return () => clearInterval(t);
  }, [slides.length]);
  // Warm the cache for the next big photo so the swap never shows an empty frame.
  useEffect(() => {
    const volgende = slides[(nu + 1) % slides.length]?.groot;
    if (volgende) new Image().src = volgende;
  }, [nu, slides]);

  const s = slides[nu];
  const straks = slides.length > 2 ? [1, 2].map((d) => slides[(nu + d) % slides.length]) : [];
  const lijstFont = Math.min(2.6, 38 / (slides.length * 1.45));

  return (
    <div className="grid h-full grid-cols-[1.35fr_1fr] gap-[3vw]">
      <div className="relative flex min-h-0 flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={s.key}
            className="flex min-h-0 flex-1 flex-col"
            initial={{ opacity: 0, x: "4vw", filter: "blur(8px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: "-3vw", transition: { duration: 0.35, ease: "easeIn" } }}
            transition={{ duration: 0.8, ease: UIT }}
          >
            <h1 className="text-balance font-[family-name:var(--font-kop)] text-[7.5vh] uppercase leading-[1.02]">{s.naam}</h1>
            {s.omschrijving && <p className="mt-[1vh] max-w-[40ch] text-[2.8vh] leading-[1.3] text-[#f6eedc]/80">{s.omschrijving}</p>}
            <div className="relative grid min-h-0 flex-1 place-items-center">
              <div aria-hidden className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(223,181,122,.25),transparent)]" />
              {s.groot && (
                // eslint-disable-next-line @next/next/no-img-element -- onesix CDN sizes it
                <img src={s.groot} alt="" className="relative h-full max-h-[54vh] w-auto object-contain drop-shadow-[0_2.5vh_2.5vh_rgba(0,0,0,.6)]" />
              )}
              {s.prijs && (
                <div className="absolute bottom-[10%] right-[2%] rotate-[-4deg] rounded-[1.4vh] bg-[#dfb57a] px-[1.6vw] py-[1.2vh] text-center text-[#0f0d08] shadow-[0_1vh_2.5vh_rgba(0,0,0,.45)]">
                  <p className="text-[1.9vh] font-semibold uppercase tracking-[.14em]">Voor maar</p>
                  <p className="font-[family-name:var(--font-kop)] text-[6.5vh] leading-none tabular-nums">{s.prijs}</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex min-h-0 flex-col">
        {straks.length > 0 && (
          <div className="grid shrink-0 grid-cols-2 gap-[1.5vw] pb-[2vh]">
            {straks.map((v) => (
              <motion.div key={v.key} layout className="flex flex-col items-center text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease: UIT }}>
                {v.klein && (
                  // eslint-disable-next-line @next/next/no-img-element -- onesix CDN sizes it
                  <img src={v.klein} alt="" className="h-[13vh] w-auto object-contain drop-shadow-[0_1vh_1vh_rgba(0,0,0,.5)]" />
                )}
                <p className="mt-[.5vh] line-clamp-1 text-[1.8vh] uppercase tracking-[.08em] text-[#f6eedc]/70">{v.naam}</p>
              </motion.div>
            ))}
          </div>
        )}
        <h2 className="border-t border-[#f6eedc]/15 pt-[2vh] font-[family-name:var(--font-kop)] text-[5vh] uppercase leading-none text-[#dfb57a]">{titel}</h2>
        <ul className="mt-[1.5vh] min-h-0" style={{ fontSize: `${lijstFont}vh` }}>
          {slides.map((v, i) => (
            <li key={v.key} className={`relative flex items-baseline gap-[.6em] px-[.6em] leading-[1.45] transition-colors duration-500 ${i === nu ? "text-[#0f0d08]" : "text-[#f6eedc]/80"}`}>
              {i === nu && <motion.span layoutId="nu" className="absolute inset-0 -z-0 rounded-[.4em] bg-[#dfb57a]" transition={{ duration: 0.6, ease: UIT }} />}
              <span className="relative truncate">{v.naam}</span>
              <span aria-hidden className={`relative mb-[.25em] flex-1 border-b border-dotted ${i === nu ? "border-[#0f0d08]/30" : "border-[#f6eedc]/20"}`} />
              <span className="relative font-semibold tabular-nums">{v.prijs}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
