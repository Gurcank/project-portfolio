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
 * v10 third round: from lg the notes stand in the margin beside the story (about.css). There a note can
 * land on the one before it when their sentences are close, so each is pushed down (--push, in CSS
 * pixels) until it clears the previous note by a small gap.
 *
 * v10 fourth round (user: "metindeki atıf edilen kısmı gösteren oklar"): each note points at its own
 * phrase of the story (.note-target, matched by data-note), which the pen underlines. In the margin the
 * arrow leaves the note, runs left along the empty band between the target's line and the line above
 * (never across a word), and hooks down onto the phrase's end. In the text (phones, tablets) it rises
 * from beside the note to just under the phrase, which is the line right above the note.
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

/** The phrase a note is about; null if it is missing, and the note then draws no arrow. */
const targetOf = (note: HTMLElement) =>
  document.querySelector<HTMLElement>(`.note-target[data-note="${note.dataset.note}"]`);

/** Margin mode: from the note, over to the story's edge, along the band above the target's line, down. */
function marginRoute(
  start: Point,
  target: HTMLElement,
  storyRight: number,
  toLocal: (x: number, y: number) => Point,
  random: () => number,
): Point[] {
  const line =
    [...target.getClientRects()].find((rect) => rect.width > 1) ?? target.getBoundingClientRect();
  const leading = parseFloat(getComputedStyle(target).lineHeight) || line.height * 1.6;
  // The middle of the empty band above the target's line, and the phrase's end
  const band = line.top - (leading - line.height) / 2;
  const edge = toLocal(storyRight + 10, band);
  const end = toLocal(line.right - Math.min(14, line.width / 3), line.top + 1);
  const run = toLocal(line.right + 6, band);
  const phase = random() * Math.PI * 2;
  const toEdge = Array.from({ length: 11 }, (_, step) =>
    cubic(start, { x: start.x - 6, y: start.y }, { x: edge.x + 14, y: edge.y }, edge, step / 10),
  );
  // Along the band the hand barely wavers: the band is only a few pixels high
  const along = Array.from({ length: 12 }, (_, step) => {
    const t = (step + 1) / 12;
    return {
      x: edge.x + (run.x - edge.x) * t,
      y: edge.y + (run.y - edge.y) * t + Math.sin(t * Math.PI * 2 + phase) * 0.5,
    };
  });
  // The hook ends going straight down, so the head points onto the phrase, not along the line
  const hook = Array.from({ length: 8 }, (_, step) => {
    const t = (step + 1) / 8;
    const corner = { x: end.x, y: run.y };
    const u = 1 - t;
    return {
      x: u * u * run.x + 2 * u * t * corner.x + t * t * end.x,
      y: u * u * run.y + 2 * u * t * corner.y + t * t * end.y,
    };
  });
  return [...toEdge, ...along, ...hook];
}

/**
 * Text mode, when a line of the story stands between the note and its phrase (the note follows the end of
 * the sentence): up the gutter left of the story, then right along the band under the phrase's line, and
 * a short hook up onto it. It never crosses the line in between.
 */
function detourRoute(
  start: Point,
  line: DOMRect,
  leading: number,
  storyLeft: number,
  toLocal: (x: number, y: number) => Point,
): Point[] {
  const band = line.bottom + (leading - line.height) / 2;
  const gutter = toLocal(storyLeft - 4, band);
  const end = toLocal(line.left + Math.min(16, line.width / 3), line.bottom - 1);
  const run = toLocal(line.left + Math.min(16, line.width / 3) - 14, band);
  const rise = Array.from({ length: 12 }, (_, step) =>
    cubic(start, { x: gutter.x, y: start.y }, { x: gutter.x, y: gutter.y + 18 }, gutter, step / 11),
  );
  const along = Array.from({ length: 6 }, (_, step) => {
    const t = (step + 1) / 6;
    return { x: gutter.x + (run.x - gutter.x) * t, y: gutter.y + (run.y - gutter.y) * t };
  });
  const hook = Array.from({ length: 8 }, (_, step) => {
    const t = (step + 1) / 8;
    const u = 1 - t;
    const corner = { x: end.x, y: run.y };
    return {
      x: u * u * run.x + 2 * u * t * corner.x + t * t * end.x,
      y: u * u * run.y + 2 * u * t * corner.y + t * t * end.y,
    };
  });
  return [...rise, ...along, ...hook];
}

/** Where a note in the text begins, less its top margin: the bottom of the line before it. */
const lineTop = (note: HTMLElement) =>
  note.getBoundingClientRect().top - (parseFloat(getComputedStyle(note).marginTop) || 0);

/** Text mode: from beside the note's first letter up to just under the phrase's last line. */
function textRoute(
  start: Point,
  target: HTMLElement,
  noteTop: number,
  storyLeft: number,
  toLocal: (x: number, y: number) => Point,
  random: () => number,
): Point[] {
  // A space that wraps leaves an empty box at the next line's start: only boxes with words count
  const rects = [...target.getClientRects()].filter((rect) => rect.width > 1);
  const line = rects[rects.length - 1] ?? target.getBoundingClientRect();
  const leading = parseFloat(getComputedStyle(target).lineHeight) || line.height * 1.6;
  // noteTop is where the note's line would start: more than one line below the phrase means a line
  // of the story stands between them
  if (noteTop - line.bottom > leading) {
    return detourRoute(start, line, leading, storyLeft, toLocal);
  }
  const under = toLocal(line.left + line.width / 2, line.bottom);
  const end = { x: under.x, y: under.y + GAP };
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  // The pen rises first, beside the note's first letter, then sweeps over the note's top towards the
  // phrase and comes up under it: it never crosses the note's own words. A hand never draws a straight
  // line, so the sweep sags a little, more on longer arrows
  const side = dx >= 0 ? 1 : -1;
  const sag = Math.min(10, Math.abs(dx) * 0.04) * (0.7 + random() * 0.6);
  const c1 = { x: start.x - side * (3 + random() * 4), y: start.y + dy * 0.85 };
  const c2 = { x: end.x - dx * 0.32, y: end.y + Math.min(14, Math.abs(dy) * 0.45) + sag };
  const phase = random() * Math.PI * 2;
  const wobble = 0.8 + random() * 0.9;
  return Array.from({ length: SAMPLES + 1 }, (_, step) => {
    const t = step / SAMPLES;
    const point = cubic(start, c1, c2, end, t);
    // The hand wavers a little in the middle of the stroke, never at its ends
    const shake = Math.sin(t * Math.PI * 3 + phase) * Math.sin(Math.PI * t) * wobble;
    return { x: point.x + shake * 0.6, y: point.y + shake };
  });
}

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

  const target = targetOf(note);
  const story = note.parentElement?.getBoundingClientRect();
  if (!target || !story) return;
  const random = seeded(index + 1);
  // From left of the note's first letter, near its baseline (layout coordinates: the svg's own)
  const start = { x: text.offsetLeft - GAP * 1.6, y: text.offsetTop + 17 };
  const inMargin = beside(note);
  const body = inMargin
    ? marginRoute(start, target, story.right, toLocal, random)
    : textRoute(start, target, lineTop(note), story.left, toLocal, random);
  const end = body[body.length - 1]!;
  // In the margin the head sits in the narrow band above the line: smaller wings
  const scale = inMargin ? 0.9 : 1;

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
    wing(0.5 + random() * 0.12, WING[0] * scale, scale),
    wing(-0.42 - random() * 0.1, WING[1] * scale, -0.8 * scale),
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
          const note = entry.target as HTMLElement;
          note.dataset.written = "true";
          // The pen underlines the phrase as it draws the arrow (about.css)
          const target = targetOf(note);
          if (target) target.dataset.written = "true";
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
