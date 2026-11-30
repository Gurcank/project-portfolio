"use client";

import { useEffect } from "react";

/*
 * Margin notes write themselves (v7, as on the reference site the idea came from, INS-13): when a note
 * comes into view it is marked written once, and about.css plays the pen: the letters appear left to
 * right, then the arrow draws. Without script, with reduced motion or with motion paused, the notes are
 * simply there (about.css only hides them while script is running and motion is allowed).
 *
 * v9 (user: "oklar doğru yeri göstermiyor, çok yapay"): the arrow is aimed at the note's own chip (the
 * cassette name just before it), measured on the page and redrawn when the story reflows. One wobbly
 * pen curve from the start of the note up to just under the chip, and a two-stroke head that follows
 * the curve's last direction. A note with no chip (the closing one) points back up at the sentence end.
 */

// How far the pen stops short of the chip, and the head's stroke length, in CSS pixels
const GAP = 6;
const HEAD = 9;

function aim(note: HTMLElement) {
  const svg = note.querySelector<SVGSVGElement>(".margin-note-arrow");
  const [stroke, head] = svg ? [...svg.querySelectorAll("path")] : [];
  if (!svg || !stroke || !head) return;
  const origin = svg.getBoundingClientRect();
  // The chip is right before the note, or one step further when punctuation that followed it (a comma)
  // was kept with it
  let before = note.previousElementSibling;
  if (before && !before.matches("a[href^='#']") && (before.textContent?.trim().length ?? 0) <= 2) {
    before = before.previousElementSibling;
  }
  const chip = before?.matches("a[href^='#']") ? before.getBoundingClientRect() : null;
  const textStart = note.querySelector(".margin-note-text")?.getBoundingClientRect();
  if (!textStart) return;

  // From just left of the note's first letter, half a line down
  const start = { x: textStart.left - origin.left - GAP, y: textStart.top - origin.top + 10 };
  const end = chip
    ? { x: chip.left + chip.width / 2 - origin.left, y: chip.bottom - origin.top + GAP }
    : { x: start.x + 28, y: start.y - 36 };
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  // A hand never draws a straight line: bow the curve sideways, a little more for longer arrows
  const bow = Math.min(40, Math.hypot(dx, dy) * 0.3) * (dx >= 0 ? -1 : 1);
  const c1 = { x: start.x + dx * 0.2 + bow, y: start.y + dy * 0.1 };
  const c2 = { x: end.x - dx * 0.25 + bow * 0.4, y: end.y - dy * 0.35 };
  stroke.setAttribute(
    "d",
    `M${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
  );
  // The head: two short strokes back along the curve's final direction, opened about 30° each way
  const angle = Math.atan2(end.y - c2.y, end.x - c2.x);
  const wing = (turn: number) => ({
    x: end.x - HEAD * Math.cos(angle + turn),
    y: end.y - HEAD * Math.sin(angle + turn),
  });
  const [left, right] = [wing(0.5), wing(-0.45)];
  head.setAttribute(
    "d",
    `M${end.x.toFixed(1)} ${end.y.toFixed(1)} L ${left.x.toFixed(1)} ${left.y.toFixed(1)} M${end.x.toFixed(1)} ${end.y.toFixed(1)} L ${right.x.toFixed(1)} ${right.y.toFixed(1)}`,
  );
}

export function NoteWriter() {
  useEffect(() => {
    const notes = [...document.querySelectorAll<HTMLElement>(".margin-note")];
    if (!notes.length) return;
    const aimAll = () => notes.forEach(aim);
    aimAll();
    // The story reflows on resize and when the pen font arrives: aim again each time
    const story = notes[0]?.parentElement;
    const resize = new ResizeObserver(aimAll);
    if (story) resize.observe(story);
    void document.fonts?.ready.then(aimAll);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.written = "true";
          observer.unobserve(entry.target);
        }
      },
      // Written once the note is well inside the screen, not as it peeks in at the edge
      { rootMargin: "0% 0% -20% 0%", threshold: 0.6 },
    );
    notes.forEach((note) => observer.observe(note));
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, []);
  return null;
}
