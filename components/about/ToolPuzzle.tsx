"use client";

import "@/components/about/tools.css";
import { useMotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";

import { toolSlug } from "@/components/about/tool-slug";

type ToolPuzzleProps = {
  heading: string;
  items: string[];
  /** The button that puts the puzzle together: "Toparla" / "Tidy up" */
  tidyLabel: string;
  /** One handwritten line under the heading: "Sürükle, birbirine tak." */
  hint: string;
};

type Point = { x: number; y: number };
// -1 a socket cut into the piece, 0 a flat border edge, 1 a knob sticking out
type Side = -1 | 0 | 1;
type Sides = { top: Side; right: Side; bottom: Side; left: Side };

const COLUMNS = 3;
// The knob: its neck half-width and its head radius. KNOB is the margin around a piece's body that its
// knobs reach into (8 + √(8² − 6²) ≈ 13.3); tools.css insets the face by the same 3.5 spacing steps
const NECK = 6;
const HEAD = 8;
const KNOB = 14;
const PIECE_HEIGHT = 56;
const PIECE_WIDTH = { min: 96, max: 128 };
// How close a piece must come to where it fits next to a neighbour before it snaps in
const SNAP = 16;
// One arrow-key press moves a piece this far
const STEP = 8;

/** The pieces' width for a mat: three across with room for the knobs, within the readable range. */
const pieceWidthFor = (matWidth: number) =>
  Math.round(
    Math.min(PIECE_WIDTH.max, Math.max(PIECE_WIDTH.min, (matWidth - 2 * KNOB - STEP) / COLUMNS)),
  );

const cellOf = (index: number) => ({ column: index % COLUMNS, row: Math.floor(index / COLUMNS) });

/**
 * Which way each edge goes, like a real jigsaw: neighbours always meet knob to socket, the outer border
 * is flat. Knobs alternate in a checkerboard so no two pieces have the same outline.
 */
function sidesOf(index: number, count: number): Sides {
  const { column, row } = cellOf(index);
  const exists = (c: number, r: number) =>
    c >= 0 && c < COLUMNS && r >= 0 && r * COLUMNS + c < count;
  const rightOf = (c: number, r: number): Side =>
    exists(c + 1, r) ? ((c + r) % 2 === 0 ? 1 : -1) : 0;
  const bottomOf = (c: number, r: number): Side =>
    exists(c, r + 1) ? ((c + r) % 2 === 0 ? -1 : 1) : 0;
  return {
    top: exists(column, row - 1) ? (-bottomOf(column, row - 1) as Side) : 0,
    right: rightOf(column, row),
    bottom: bottomOf(column, row),
    left: exists(column - 1, row) ? (-rightOf(column - 1, row) as Side) : 0,
  };
}

/** One edge of the outline, drawn clockwise from `from` along `dir` for `length`, with its knob. */
function edge(from: Point, dir: Point, length: number, side: Side) {
  const to = { x: from.x + dir.x * length, y: from.y + dir.y * length };
  if (side === 0) return `L ${to.x} ${to.y}`;
  const mid = length / 2;
  const a = { x: from.x + dir.x * (mid - NECK), y: from.y + dir.y * (mid - NECK) };
  const b = { x: from.x + dir.x * (mid + NECK), y: from.y + dir.y * (mid + NECK) };
  // Clockwise, "outward" is to the left of travel: a clockwise arc bulges out, an anticlockwise one in
  const sweep = side === 1 ? 1 : 0;
  return `L ${a.x} ${a.y} A ${HEAD} ${HEAD} 0 1 ${sweep} ${b.x} ${b.y} L ${to.x} ${to.y}`;
}

function outline(width: number, sides: Sides) {
  const k = KNOB;
  return [
    `M ${k} ${k}`,
    edge({ x: k, y: k }, { x: 1, y: 0 }, width, sides.top),
    edge({ x: k + width, y: k }, { x: 0, y: 1 }, PIECE_HEIGHT, sides.right),
    edge({ x: k + width, y: k + PIECE_HEIGHT }, { x: -1, y: 0 }, width, sides.bottom),
    edge({ x: k, y: k + PIECE_HEIGHT }, { x: 0, y: -1 }, PIECE_HEIGHT, sides.left),
    "Z",
  ].join(" ");
}

/** The finished puzzle, centred on the mat: each piece's top-left (knob margin included). */
function solvedLayout(count: number, width: number, mat: { width: number; height: number }) {
  const rows = Math.ceil(count / COLUMNS);
  const origin = {
    x: (mat.width - COLUMNS * width) / 2 - KNOB,
    y: (mat.height - rows * PIECE_HEIGHT) / 2 - KNOB,
  };
  return Array.from({ length: count }, (_, index) => {
    const { column, row } = cellOf(index);
    return { x: origin.x + column * width, y: origin.y + row * PIECE_HEIGHT };
  });
}

// Where the pieces start: spread over the mat, each away from its right place and its neighbours
const SCATTER = [4, 8, 0, 6, 2, 7, 1, 5, 3, 10, 11, 9];
const JITTER: [number, number][] = [
  [6, -4],
  [-8, 6],
  [4, 8],
  [-6, -6],
  [8, 2],
  [-4, 4],
  [2, -8],
  [-8, -2],
  [6, 6],
];

function scatteredLayout(count: number, width: number, mat: { width: number; height: number }) {
  const rows = Math.ceil(count / COLUMNS);
  const cell = { width: mat.width / COLUMNS, height: mat.height / rows };
  const box = { width: width + 2 * KNOB, height: PIECE_HEIGHT + 2 * KNOB };
  const spots = SCATTER.filter((spot) => spot < count);
  return Array.from({ length: count }, (_, index) => {
    const { column, row } = cellOf(spots[index] ?? index);
    const [dx, dy] = JITTER[index % JITTER.length] ?? [0, 0];
    const x = column * cell.width + (cell.width - box.width) / 2 + dx;
    const y = row * cell.height + (cell.height - box.height) / 2 + dy;
    return {
      x: Math.min(Math.max(0, x), mat.width - box.width),
      y: Math.min(Math.max(0, y), mat.height - box.height),
    };
  });
}

/**
 * Snaps a piece into place next to any neighbour it has been brought close to: where it would sit in the
 * finished puzzle relative to that neighbour. Returns the position unchanged if none is close.
 */
function snap(index: number, at: Point, positions: Point[], width: number): Point {
  const { column, row } = cellOf(index);
  for (const [other, place] of positions.entries()) {
    if (other === index) continue;
    const there = cellOf(other);
    if (Math.abs(there.column - column) + Math.abs(there.row - row) !== 1) continue;
    const fit = {
      x: place.x + (column - there.column) * width,
      y: place.y + (row - there.row) * PIECE_HEIGHT,
    };
    if (Math.abs(fit.x - at.x) <= SNAP && Math.abs(fit.y - at.y) <= SNAP) return fit;
  }
  return at;
}

function Piece({
  name,
  index,
  count,
  width,
  at,
  mat,
  onMove,
}: {
  name: string;
  index: number;
  count: number;
  width: number;
  at: Point;
  mat: RefObject<HTMLUListElement | null>;
  onMove: (index: number, to: Point) => void;
}) {
  // The drag moves the piece by an offset; when it ends the offset becomes its new place
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const slug = toolSlug(name);
  const sides = sidesOf(index, count);

  function settle() {
    onMove(index, { x: at.x + x.get(), y: at.y + y.get() });
    x.set(0);
    y.set(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onMove(index, { x: at.x + move[0], y: at.y + move[1] });
  }

  return (
    <m.li
      lang="en"
      data-tool={slug}
      data-brick={index % 5}
      className="tool-piece"
      style={{
        x,
        y,
        left: at.x,
        top: at.y,
        width: width + 2 * KNOB,
        height: PIECE_HEIGHT + 2 * KNOB,
      }}
      drag
      dragConstraints={mat}
      dragElastic={0}
      dragMomentum={false}
      whileDrag={{ scale: 1.04, zIndex: 2 }}
      onDragEnd={settle}
      // Focusable so a keyboard can pick a piece up too: arrow keys move it, and it snaps in the same way
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <svg
        aria-hidden="true"
        className="tool-piece-shape"
        viewBox={`0 0 ${width + 2 * KNOB} ${PIECE_HEIGHT + 2 * KNOB}`}
      >
        <path d={outline(width, sides)} />
      </svg>
      <span className="tool-piece-face">
        <span
          aria-hidden="true"
          className="tool-logo size-5 shrink-0"
          style={{ ["--logo" as string]: `url(/tools/${slug}.svg)` }}
        />
        {name}
      </span>
    </m.li>
  );
}

/*
 * The tools I work with as a jigsaw (v8, user: "araçlar bir puzzle gibi olsun, birbirine geçirilebilsin";
 * it was LEGO in v5b). Nine pieces of one 3 × 3 puzzle start scattered on a mat; each has its own knobs
 * and sockets, and a piece brought close to a neighbour it belongs next to clicks into place. Drag with a
 * mouse or a finger, or focus a piece and use the arrow keys. "Tidy up" puts the whole puzzle together.
 * The name is the information; the logo and the outline are decoration. Without script (or before it
 * runs) it is a plain list of tiles on the same mat, so nothing moves when the puzzle takes over.
 */
export function ToolPuzzle({ heading, items, tidyLabel, hint }: ToolPuzzleProps) {
  const mat = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [positions, setPositions] = useState<Point[]>([]);

  const width = size ? pieceWidthFor(size.width) : PIECE_WIDTH.max;
  // Solved wherever it lies on the mat: every piece where it belongs relative to the first one
  const solution = size ? solvedLayout(items.length, width, size) : [];
  const [anchor, anchorFit] = [positions[0], solution[0]];
  const solved =
    anchor !== undefined &&
    anchorFit !== undefined &&
    positions.length === items.length &&
    positions.every((point, index) => {
      const fit = solution[index];
      return (
        fit !== undefined &&
        Math.abs(point.x - anchor.x - (fit.x - anchorFit.x)) < 1 &&
        Math.abs(point.y - anchor.y - (fit.y - anchorFit.y)) < 1
      );
    });

  // The mat's size decides the pieces' width; a new width scatters them again (a resize, not a reset).
  // The observer also fires once on start, which lays the pieces out the first time
  const count = items.length;
  useEffect(() => {
    const element = mat.current;
    if (!element) return;
    let measured = 0;
    const observer = new ResizeObserver(() => {
      const next = { width: element.clientWidth, height: element.clientHeight };
      if (next.width === measured) return;
      measured = next.width;
      setSize(next);
      setPositions(scatteredLayout(count, pieceWidthFor(next.width), next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [count]);

  function move(index: number, to: Point) {
    if (!size) return;
    const box = { width: width + 2 * KNOB, height: PIECE_HEIGHT + 2 * KNOB };
    const inside = {
      x: Math.min(Math.max(0, to.x), size.width - box.width),
      y: Math.min(Math.max(0, to.y), size.height - box.height),
    };
    setPositions((current) =>
      current.map((point, i) => (i === index ? snap(index, inside, current, width) : point)),
    );
  }

  const ready = size !== null && positions.length === items.length;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h3 className="font-display text-h3 font-bold font-stretch-semi-condensed">{heading}</h3>
          <p className="mt-1 font-hand text-body text-ink-muted">{hint}</p>
        </div>
        <button
          type="button"
          onClick={() => size && setPositions(solution)}
          className="inline-flex min-h-10 items-center rounded-sm border border-ink px-3 font-mono text-label tracking-wide uppercase hover:bg-ink hover:text-paper"
        >
          {tidyLabel}
        </button>
      </div>
      <ul ref={mat} className="tool-mat mt-6" data-ready={ready} data-solved={solved}>
        {items.map((name, index) => {
          const at = positions[index];
          return ready && at ? (
            <Piece
              key={name}
              name={name}
              index={index}
              count={items.length}
              width={width}
              at={at}
              mat={mat}
              onMove={move}
            />
          ) : (
            <li key={name} lang="en" data-brick={index % 5} className="tool-tile">
              <span
                aria-hidden="true"
                className="tool-logo size-5 shrink-0"
                style={{ ["--logo" as string]: `url(/tools/${toolSlug(name)}.svg)` }}
              />
              {name}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
