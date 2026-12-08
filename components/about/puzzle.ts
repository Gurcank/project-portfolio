/*
 * The tool jigsaw's rules (v8 shapes; v9, user: "gerçekten oynanabilir bir puzzle"): pure functions, so
 * they are unit-tested apart from the drawing (ToolPuzzle.tsx). A piece is placed by its top-left
 * corner, the knob margin included. Pieces that have been fitted together form a group and move as one;
 * a group brought near its frame slot, or a piece near a neighbour it belongs next to, clicks into place.
 */
export type Point = { x: number; y: number };
// -1 a socket cut into the piece, 0 a flat border edge, 1 a knob sticking out
export type Side = -1 | 0 | 1;
export type Sides = { top: Side; right: Side; bottom: Side; left: Side };

export const COLUMNS = 3;
// The knob (v10, a real jigsaw's mushroom shape): its neck half-width, its head half-width (wider than
// the neck, so the piece locks), and how far it reaches out. KNOB is the margin around a piece's body
// that its knobs reach into: the head's top lies at about 0.93 × REACH ≈ 12.1, inside 14; tools.css
// insets the face by the same 3.5 spacing steps
export const NECK = 5;
export const HEAD = 9;
export const REACH = 13;
export const KNOB = 14;
// v10 fourth round: taller (was 56), so a tile holds its logo and, under it, the tool's name clear of
// the sockets cut into its top and bottom edges
export const PIECE_HEIGHT = 72;
export const PIECE_WIDTH = { min: 96, max: 128 };
// How close a piece must come to where it fits next to a neighbour before it snaps in
export const SNAP = 16;
// One arrow-key press moves a piece this far
export const STEP = 8;

/** The pieces' width for a mat: three across with room for the knobs, within the readable range. */
export const pieceWidthFor = (matWidth: number) =>
  Math.round(
    Math.min(PIECE_WIDTH.max, Math.max(PIECE_WIDTH.min, (matWidth - 2 * KNOB - STEP) / COLUMNS)),
  );

export const cellOf = (index: number) => ({
  column: index % COLUMNS,
  row: Math.floor(index / COLUMNS),
});

/**
 * Which way each edge goes, like a real jigsaw: neighbours always meet knob to socket, the outer border
 * is flat. Knobs alternate in a checkerboard so no two pieces have the same outline.
 */
export function sidesOf(index: number, count: number): Sides {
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

/**
 * One edge of the outline, drawn clockwise from `from` along `dir` for `length`, with its knob: a
 * narrow neck that flares into a round head, three cubic curves, the way a jigsaw's die cuts it. A knob
 * bulges outward, a socket the same shape inward.
 */
export function edge(from: Point, dir: Point, length: number, side: Side) {
  const to = { x: from.x + dir.x * length, y: from.y + dir.y * length };
  if (side === 0) return `L ${to.x} ${to.y}`;
  // Clockwise travel on screen (y down): "outward" is to the left of the direction of travel
  const out = { x: dir.y * side, y: -dir.x * side };
  // A point `u` along the edge and `v` out from it
  const at = (u: number, v: number) => {
    const x = from.x + dir.x * u + out.x * v;
    const y = from.y + dir.y * u + out.y * v;
    return `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;
  };
  const mid = length / 2;
  const [n, h, r] = [NECK, HEAD, REACH];
  return [
    `L ${at(mid - n, 0)}`,
    `C ${at(mid - n, 0.4 * r)}, ${at(mid - h, 0.42 * r)}, ${at(mid - h, 0.7 * r)}`,
    `C ${at(mid - h, 1.02 * r)}, ${at(mid + h, 1.02 * r)}, ${at(mid + h, 0.7 * r)}`,
    `C ${at(mid + h, 0.42 * r)}, ${at(mid + n, 0.4 * r)}, ${at(mid + n, 0)}`,
    `L ${to.x} ${to.y}`,
  ].join(" ");
}

export function outline(width: number, sides: Sides) {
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
export function solvedLayout(count: number, width: number, mat: { width: number; height: number }) {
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
export const SCATTER = [4, 8, 0, 6, 2, 7, 1, 5, 3, 10, 11, 9];
export const JITTER: [number, number][] = [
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

export function scatteredLayout(
  count: number,
  width: number,
  mat: { width: number; height: number },
) {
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

export type Puzzle = { positions: Point[]; groups: number[] };
type Mat = { width: number; height: number };

const near = (a: Point, b: Point) => Math.abs(a.x - b.x) <= SNAP && Math.abs(a.y - b.y) <= SNAP;
const shift = (p: Point, by: Point) => ({ x: p.x + by.x, y: p.y + by.y });

/** A fresh shuffle: every piece on its own, spread over the mat. */
export function shuffled(count: number, width: number, mat: Mat): Puzzle {
  return {
    positions: scatteredLayout(count, width, mat),
    groups: Array.from({ length: count }, (_, index) => index),
  };
}

/** The finished puzzle in its frame: one group. */
export function solved(count: number, width: number, mat: Mat): Puzzle {
  return { positions: solvedLayout(count, width, mat), groups: Array(count).fill(0) };
}

/** Finished wherever it lies: every piece fitted into one group. */
export const isSolved = (puzzle: Puzzle) =>
  puzzle.groups.length > 0 && puzzle.groups.every((group) => group === puzzle.groups[0]);

/**
 * Moves the group of piece `index` by `by` (kept inside the mat), then lets it click in: first into its
 * frame slot if any member is close to its own, then onto any neighbouring piece it now sits close to,
 * joining that piece's group. Returns a new puzzle; the input is not changed.
 */
export function moveGroup(
  puzzle: Puzzle,
  index: number,
  by: Point,
  width: number,
  mat: Mat,
): Puzzle {
  const group = puzzle.groups[index];
  const members = puzzle.groups.flatMap((g, i) => (g === group ? [i] : []));
  const box = { width: width + 2 * KNOB, height: PIECE_HEIGHT + 2 * KNOB };

  // Keep the whole group on the mat
  const xs = members.map((i) => puzzle.positions[i]?.x ?? 0);
  const ys = members.map((i) => puzzle.positions[i]?.y ?? 0);
  const delta = {
    x: Math.min(Math.max(by.x, -Math.min(...xs)), mat.width - box.width - Math.max(...xs)),
    y: Math.min(Math.max(by.y, -Math.min(...ys)), mat.height - box.height - Math.max(...ys)),
  };
  let positions = puzzle.positions.map((p, i) => (members.includes(i) ? shift(p, delta) : p));
  let groups = [...puzzle.groups];

  // Into the frame
  const slots = solvedLayout(positions.length, width, mat);
  for (const i of members) {
    const at = positions[i];
    const slot = slots[i];
    if (at && slot && near(at, slot)) {
      const fix = { x: slot.x - at.x, y: slot.y - at.y };
      positions = positions.map((p, j) => (members.includes(j) ? shift(p, fix) : p));
      break;
    }
  }

  // Onto a neighbour
  for (const i of members) {
    const { column, row } = cellOf(i);
    const at = positions[i];
    if (!at) continue;
    for (const [j, there] of positions.entries()) {
      if (groups[j] === groups[i]) continue;
      const cell = cellOf(j);
      if (Math.abs(cell.column - column) + Math.abs(cell.row - row) !== 1) continue;
      const fit = {
        x: there.x + (column - cell.column) * width,
        y: there.y + (row - cell.row) * PIECE_HEIGHT,
      };
      if (!near(at, fit)) continue;
      const fix = { x: fit.x - at.x, y: fit.y - at.y };
      const joined = groups[j];
      const mine = groups[i];
      positions = positions.map((p, k) => (groups[k] === mine ? shift(p, fix) : p));
      groups = groups.map((g) => (g === mine ? (joined ?? g) : g));
    }
  }
  return { positions, groups };
}
