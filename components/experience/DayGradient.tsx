"use client";

import { useEffect } from "react";

type Time = "morning" | "noon" | "afternoon" | "sunset" | "dusk" | "night";

// v4→v5 (user: "gün döngüsü çok smooth olsun"): smootherstep, 6t⁵ − 15t⁴ + 10t³, at nine points. Its
// first and second derivatives are zero at both ends, so a blend leaves one ground and reaches the next
// without a visible start or stop, and nine stops keep the straight pieces between them too short to see
const CURVE = Array.from({ length: 9 }, (_, i) => i / 8).map(
  (t) => [t, t * t * t * (t * (t * 6 - 15) + 10)] as const,
);

const ground = (time: Time) => `var(--color-time-${time})`;

/** Nine stops easing from one time's ground to the next between two page offsets (px). */
function ease(from: Time, to: Time, start: number, end: number): string[] {
  return CURVE.map(([t, mix]) => {
    const colour =
      mix === 0
        ? ground(from)
        : mix === 1
          ? ground(to)
          : `color-mix(in oklab, ${ground(to)} ${(mix * 100).toFixed(1)}%, ${ground(from)})`;
    return `${colour} ${Math.round(start + (end - start) * t)}px`;
  });
}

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

/**
 * The day as one long gradient behind the whole page (v3; replaces the per-section bands of V1, which
 * read as sharp edges). v5: no flat stretches any more. Light-to-light hours blend from the middle of one
 * section to the middle of the next, so the page is always on its way to the next hour. Sunset to dusk is
 * where the text turns light, so that one blend stays in the text-free seam between About's last line
 * and Colophon's first, which v5 makes tall (the Kuşadası sunset scene lives there).
 *
 * Positions come from the real section boxes and are recomputed when the page resizes. Without script
 * the sections keep their own bands (globals.css), so the day still reads.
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
      const at = (section: NonNullable<typeof hero>, share: number) =>
        section.top + section.height * share;
      const stops = [
        // The first stop sits at the very top of the page
        `${ground("morning")} 0%`,
        ...ease("morning", "noon", at(hero, 0.5), at(work, 0.5)),
        ...ease("noon", "afternoon", at(work, 0.5), at(principles, 0.5)),
        ...ease("afternoon", "sunset", at(principles, 0.5), at(about, 0.5)),
        ...ease("sunset", "dusk", about.contentBottom, colophon.contentTop),
        ...ease("dusk", "night", at(contact, 0.5), at(footer, 0.5)),
      ];
      document.body.style.backgroundImage = `linear-gradient(in oklab to bottom, ${stops.join(", ")})`;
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
