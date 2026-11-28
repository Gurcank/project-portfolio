"use client";

import { useEffect } from "react";

// The 24 hours of the sky palette (tokens.css --color-hour-*), from first light to the hour before dawn
type Hour = `${"0" | "1" | "2"}${number}`;
const hour = (h: Hour) => `var(--color-hour-${h})`;

const box = (element: Element | null) => {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const top = rect.top + window.scrollY;
  const inner = element.firstElementChild ?? element;
  const style = getComputedStyle(inner);
  return {
    top,
    bottom: top + rect.height,
    height: rect.height,
    // Where the section's words start and end: its padding is the only text-free part
    contentTop: top + parseFloat(style.paddingTop),
    contentBottom: top + rect.height - parseFloat(style.paddingBottom),
  };
};

type Box = NonNullable<ReturnType<typeof box>>;

/** The hours a section holds, spread evenly over it (each hour at the middle of its share). */
function spread(section: Box, hours: Hour[]): [Hour, number][] {
  return hours.map((h, i) => [h, section.top + (section.height * (i + 0.5)) / hours.length]);
}

/**
 * The day as one long gradient behind the whole page (v3; v7, user: "24'e böl siteyi, bir günde hava
 * nasıl renk değiştiriyorsa arka plan o şekilde değişsin, geçişi anlamayalım"). Twenty-four hourly sky
 * colours, each section holding the hours it stands for: the hero is early morning, the work late morning
 * to noon, the principles the afternoon, About the golden hour down to sunset, Colophon and Contact the
 * blue hour into night, the footer the small hours. Each colour sits at the middle of its share and
 * blends into the next in OKLab, so there is no edge anywhere and no stretch of one flat colour.
 *
 * Two hours are pinned to the text: sunset (18) at About's last line and the blue hour (20) at Colophon's
 * first, so dark text never meets a dark sky and light text never a light one; 19 lies in the text-free
 * seam between them. Positions come from the real section boxes and follow resizes. Without script the
 * sections keep their own bands (globals.css), so the day still reads.
 */
export function DayGradient() {
  useEffect(() => {
    const root = document.documentElement;
    const paint = () => {
      const [hero, work, principles, about, colophon, contact] = [
        "top",
        "work",
        "principles",
        "about",
        "colophon",
        "contact",
      ].map((id) => box(document.getElementById(id)));
      const footer = box(document.querySelector("footer"));
      if (!hero || !work || !principles || !about || !colophon || !contact || !footer) return;
      const stops: [Hour, number][] = [
        ["06", 0],
        ...spread(hero, ["07", "08"]),
        ...spread(work, ["09", "10", "11", "12"]),
        ...spread(principles, ["13", "14", "15"]),
        ...spread({ ...about, height: about.contentBottom - about.top }, ["16", "17"]),
        ["18", about.contentBottom],
        ["19", (about.contentBottom + colophon.contentTop) / 2],
        ["20", colophon.contentTop],
        ["21", colophon.contentBottom],
        ...spread(contact, ["22", "23"]),
        ...spread(footer, ["00", "01", "02", "03", "04", "05"]),
      ];
      document.body.style.backgroundImage = `linear-gradient(in oklab to bottom, ${stops
        .map(([h, at]) => `${hour(h)} ${Math.round(at)}px`)
        .join(", ")})`;
      root.dataset.day = "";
    };
    paint();
    const observer = new ResizeObserver(paint);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      document.body.style.backgroundImage = "";
      delete root.dataset.day;
    };
  }, []);
  return null;
}
