import { describe, expect, it } from "vitest";

import {
  isSolved,
  KNOB,
  moveGroup,
  PIECE_HEIGHT,
  shuffled,
  solved,
  solvedLayout,
} from "@/components/about/puzzle";

// v9: the tool jigsaw's rules, apart from the drawing
const mat = { width: 460, height: 384 };
const width = 120;
const count = 9;

describe("tool puzzle", () => {
  it("a shuffle leaves every piece on its own, inside the mat", () => {
    const puzzle = shuffled(count, width, mat);
    expect(new Set(puzzle.groups).size).toBe(count);
    for (const p of puzzle.positions) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.x + width + 2 * KNOB).toBeLessThanOrEqual(mat.width);
      expect(p.y + PIECE_HEIGHT + 2 * KNOB).toBeLessThanOrEqual(mat.height);
    }
    expect(isSolved(puzzle)).toBe(false);
  });

  it("tidy up is one group in the frame, and that counts as solved", () => {
    const puzzle = solved(count, width, mat);
    expect(puzzle.positions).toEqual(solvedLayout(count, width, mat));
    expect(isSolved(puzzle)).toBe(true);
  });

  it("a piece dropped near its neighbour clicks onto it and they join one group", () => {
    const start = shuffled(count, width, mat);
    const anchor = start.positions[0]!;
    const piece = start.positions[1]!;
    // Aim piece 1 a few pixels off the spot right of piece 0
    const by = { x: anchor.x + width - piece.x + 7, y: anchor.y - piece.y - 5 };
    const next = moveGroup(start, 1, by, width, mat);
    expect(next.positions[1]).toEqual({ x: anchor.x + width, y: anchor.y });
    expect(next.groups[1]).toBe(next.groups[0]);
  });

  it("a joined group moves as one", () => {
    let puzzle = shuffled(count, width, mat);
    const a = puzzle.positions[0]!;
    const b = puzzle.positions[1]!;
    puzzle = moveGroup(puzzle, 1, { x: a.x + width - b.x, y: a.y - b.y }, width, mat);
    const before = [puzzle.positions[0]!, puzzle.positions[1]!];
    // Move the group by its first piece; small enough to stay on the mat and not click anywhere new
    const moved = moveGroup(puzzle, 0, { x: 0, y: 2 }, width, mat);
    const dy0 = moved.positions[0]!.y - before[0]!.y;
    const dy1 = moved.positions[1]!.y - before[1]!.y;
    expect(dy0).toBe(dy1);
  });

  it("a group near its place in the frame settles into it", () => {
    const start = shuffled(count, width, mat);
    const slot = solvedLayout(count, width, mat)[4]!;
    const at = start.positions[4]!;
    const next = moveGroup(start, 4, { x: slot.x - at.x + 9, y: slot.y - at.y + 9 }, width, mat);
    expect(next.positions[4]).toEqual(slot);
  });

  it("does not change the puzzle it was given", () => {
    const start = shuffled(count, width, mat);
    const copy = structuredClone(start);
    moveGroup(start, 2, { x: 30, y: 30 }, width, mat);
    expect(start).toEqual(copy);
  });
});
