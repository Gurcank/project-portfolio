"use client";

import { useEffect } from "react";

/*
 * Margin notes write themselves (v7, as on the reference site the idea came from, INS-13): when a note
 * comes into view it is marked written once, and about.css plays the pen: the letters appear left to
 * right, then the arrow draws. Without script, with reduced motion or with motion paused, the notes are
 * simply there (about.css only hides them while script is running and motion is allowed).
 *
 * v9: the arrow is aimed at the note's own chip (the cassette name just before it), measured on the
 * page and redrawn when the story reflows. v10 (user 2026-12-07: "oklar düzgün değil, kötü duruyor,
 * ilhamdaki gibi gerçekçi olsun"): drawn the way a pen draws, not as a thin even line. The reference's
 * arrows are hand-drawn shapes; ours are built the same way in code (none of its paths are copied):
 *
 *   - the body is a filled shape around a slightly wavering centre line, thin where the pen lands,
 *     heaviest in the middle of the stroke and lighter again towards the tip, as pressure changes;
 *   - the head is one open V, its two wings unequal, each tapering from the tip;
 *   - it draws itself through a mask: a wide stroke along the same centre line uncovers the shape from
 *     the note to the chip, then the head's two wings (about.css);
 *   - points are mapped through the note's own rotation (getScreenCTM), so a tilted note still aims true.
 *
 * A note with no chip (the closing one) points back up at the sentence end.
 *
 * v10 third round: from lg the notes stand in the margin beside the story (about.css), their arrows
 * ending at the story's edge level with the chip, so they never cross the text. There a note can
 * land on the one before it when their sentences are close, so each is pushed down (--push, in CSS
 * pixels) until it clears the previous note by a small gap.
 */

type Point = { x: number; y: number };

// How far the pen stops short of the chip, and the head's wing lengths, in CSS pixels
const GAP = 7;
const WING = [10.5, 8.5] as const;
const SAMPLES = 28;

const fmt = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;

/** A small repeatable random per note, so each arrow wavers its own way and the same way every load. */
function seeded(seed: number) {
  let value = seed * 9301 + 49297;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function cubic(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

/** A stroke of varying width around a centre line: one side forward, the other back, closed. */
function outline(points: Point[], width: (t: number) => number): string {
  const left: Point[] = [];
  const right: Point[] = [];
  points.forEach((point, index) => {
    const prev = points[Math.max(0, index - 1)]!;
    const next = points[Math.min(points.length - 1, index + 1)]!;
    const length = Math.hypot(next.x - prev.x, next.y - prev.y) || 1;
    const normal = { x: -(next.y - prev.y) / length, y: (next.x - prev.x) / length };
    const half = width(index / (points.length - 1)) / 2;
    left.push({ x: point.x + normal.x * half, y: point.y + normal.y * half });
    right.push({ x: point.x - normal.x * half, y: point.y - normal.y * half });
  });
  return `M${left.map(fmt).join(" L")} L${right.reverse().map(fmt).join(" L")} Z`;
}

const polyline = (points: Point[]) => `M${points.map(fmt).join(" L")}`;

// Pen pressure along the body: lands light, presses through the middle, eases off near the tip
const bodyWidth = (t: number) =>
  0.7 + 2.1 * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.7 + 0.5 * t;
// A wing is heaviest at the tip, where the pen turns, and thins out
const wingWidth = (t: number) => 2.1 - 1.6 * t;

function aim(note: HTMLElement, index: number) {
  const svg = note.querySelector<SVGSVGElement>(".margin-note-arrow");
  const text = note.querySelector<HTMLElement>(".margin-note-text");
  const matrix = svg?.getScreenCTM();
  if (!svg || !text || !matrix) return;
  const pens = svg.querySelectorAll<SVGPathElement>(".margin-note-pen");
  const shapes = svg.querySelectorAll<SVGPathElement>(".margin-note-ink");
  if (pens.length < 3 || shapes.length < 3) return;
  const toLocal = (x: number, y: number) => {
    const point = new DOMPoint(x, y).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y };
  };

  // The chip is right before the note, or one step further when punctuation that followed it (a comma)
  // was kept with it
  let before = note.previousElementSibling;
  if (before && !before.matches("a[href^='#']") && (before.textContent?.trim().length ?? 0) <= 2) {
    before = before.previousElementSibling;
  }
  const chip = before?.matches("a[href^='#']") ? before.getBoundingClientRect() : null;

  // From left of the note's first letter, near its baseline (layout coordinates: the svg's own)
  const start = { x: text.offsetLeft - GAP * 1.6, y: text.offsetTop + 17 };
  const story = note.parentElement?.getBoundingClientRect();
  // In the margin the arrow stops at the story's edge, level with the chip: it points at the line
  // without crossing the words between
  const end =
    chip && story && beside(note)
      ? toLocal(story.right + GAP, chip.top + chip.height / 2)
      : chip
        ? (() => {
            const under = toLocal(chip.left + chip.width / 2, chip.bottom);
            return { x: under.x, y: under.y + GAP };
          })()
        : beside(note)
          ? { x: start.x - 34, y: start.y - 14 }
          : { x: start.x + 30, y: start.y - 38 };
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const random = seeded(index + 1);
  // The pen rises first, beside the note's first letter, then sweeps over the note's top towards the
  // chip and comes up under it: it never crosses the note's own words. A hand never draws a straight
  // line, so the sweep sags a little, more on longer arrows
  const side = dx >= 0 ? 1 : -1;
  const sag = Math.min(10, Math.abs(dx) * 0.04) * (0.7 + random() * 0.6);
  const c1 = { x: start.x - side * (3 + random() * 4), y: start.y + dy * 0.85 };
  const c2 = { x: end.x - dx * 0.32, y: end.y + Math.min(14, Math.abs(dy) * 0.45) + sag };
  const phase = random() * Math.PI * 2;
  const wobble = 0.8 + random() * 0.9;
  const body = Array.from({ length: SAMPLES + 1 }, (_, step) => {
    const t = step / SAMPLES;
    const point = cubic(start, c1, c2, end, t);
    // The hand wavers a little in the middle of the stroke, never at its ends
    const shake = Math.sin(t * Math.PI * 3 + phase) * Math.sin(Math.PI * t) * wobble;
    return { x: point.x + shake * 0.6, y: point.y + shake };
  });

  // The head: one V, the wings at unequal angles and lengths, bending a little as a pen does
  const last = body[body.length - 3]!;
  const angle = Math.atan2(end.y - last.y, end.x - last.x);
  const wing = (turn: number, length: number, bend: number) => {
    const far = {
      x: end.x - length * Math.cos(angle + turn),
      y: end.y - length * Math.sin(angle + turn),
    };
    const mid = {
      x: (end.x + far.x) / 2 + Math.cos(angle + turn + Math.PI / 2) * bend,
      y: (end.y + far.y) / 2 + Math.sin(angle + turn + Math.PI / 2) * bend,
    };
    return Array.from({ length: 7 }, (_, step) => {
      const t = step / 6;
      const u = 1 - t;
      return {
        x: u * u * end.x + 2 * u * t * mid.x + t * t * far.x,
        y: u * u * end.y + 2 * u * t * mid.y + t * t * far.y,
      };
    });
  };
  const wings = [
    wing(0.5 + random() * 0.12, WING[0], 1),
    wing(-0.42 - random() * 0.1, WING[1], -0.8),
  ];

  // Shapes: what is inked. Pens: the centre lines the mask draws along (body, then each wing tip-out)
  shapes[0]!.setAttribute("d", outline(body, bodyWidth));
  pens[0]!.setAttribute("d", polyline(body));
  wings.forEach((points, side) => {
    shapes[side + 1]!.setAttribute("d", outline(points, wingWidth));
    pens[side + 1]!.setAttribute("d", polyline(points));
  });
}

// The gap left between two notes in the margin, in CSS pixels
const NOTE_GAP = 12;

/** Whether the note stands in the margin beside the story (lg, about.css) rather than in the text. */
const beside = (note: HTMLElement) => getComputedStyle(note).position === "absolute";

/** Pushes each note in the margin down until it clears the one before it. */
function stack(notes: HTMLElement[]) {
  notes.forEach((note) => note.style.removeProperty("--push"));
  let floor = -Infinity;
  for (const note of notes) {
    if (!beside(note)) continue;
    const box = note.getBoundingClientRect();
    const push = Math.max(0, floor + NOTE_GAP - box.top);
    if (push) note.style.setProperty("--push", String(Math.ceil(push)));
    floor = box.bottom + push;
  }
}

export function NoteWriter() {
  useEffect(() => {
    const notes = [...document.querySelectorAll<HTMLElement>(".margin-note")];
    if (!notes.length) return;
    const aimAll = () => {
      stack(notes);
      notes.forEach(aim);
    };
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
