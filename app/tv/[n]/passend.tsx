"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

// The list's columns, with the text as large as fits: starts from the server's estimate (tvLayout), then
// grows in small steps while nothing spills into an extra column or past the bottom, and shrinks if it already does.
export function Passend({ kolommen, fontVh, children }: { kolommen: number; fontVh: number; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const past = (f: number) => {
      el.style.fontSize = `${f}vh`;
      return el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1;
    };
    document.fonts.ready.then(() => {
      let f = fontVh;
      while (f > 1.2 && !past(f)) f -= 0.05;
      while (f < 4.5 && past(f + 0.05)) f += 0.05;
      past(f);
    });
  }, [fontVh]);
  return (
    <main ref={ref} className="min-h-0 flex-1 overflow-hidden pt-[2.5vh]" style={{ columnCount: kolommen, columnGap: "3vw", columnFill: "auto", fontSize: `${fontVh}vh` }}>
      {children}
    </main>
  );
}
