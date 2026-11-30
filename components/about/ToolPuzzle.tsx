"use client";

import "@/components/about/tools.css";
import { motionValue, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";

import {
  cellOf,
  isSolved,
  KNOB,
  moveGroup,
  outline,
  PIECE_HEIGHT,
  PIECE_WIDTH,
  pieceWidthFor,
  shuffled,
  sidesOf,
  solved,
  solvedLayout,
  STEP,
  type Point,
  type Puzzle,
} from "@/components/about/puzzle";
import { toolSlug } from "@/components/about/tool-slug";
import { CutoutLead } from "@/components/craft/Cutout";

type ToolPuzzleProps = {
  heading: string;
  items: string[];
  /** Puts the puzzle together: "Toparla" / "Tidy up" */
  tidyLabel: string;
  /** Scatters it again: "Karıştır" / "Shuffle" */
  shuffleLabel: string;
  /** One handwritten line under the heading: "Sürükle, birbirine tak." */
  hint: string;
};

type Offset = { x: MotionValue<number>; y: MotionValue<number> };

/**
 * The picture the nine pieces make together (v9): the sea from the Kuşadası window at noon, drawn in
 * flat pixel-art shapes in the site's colours. Unitless SVG, so each piece shows its own part of it.
 */
function Picture({ width, height }: { width: number; height: number }) {
  const horizon = height * 0.58;
  const step = width / 24;
  const hills = Array.from({ length: 25 }, (_, i) => {
    const rise =
      [3, 4, 5, 5, 6, 7, 6, 5, 4, 4, 3, 3, 2, 3, 4, 5, 6, 6, 5, 4, 3, 3, 2, 2, 2][i] ?? 2;
    return `${(i * step).toFixed(1)},${(horizon - rise * (height / 40)).toFixed(1)}`;
  });
  return (
    <g shapeRendering="crispEdges">
      <rect className="pic-sky" width={width} height={horizon} />
      <circle className="pic-sun" cx={width * 0.78} cy={height * 0.24} r={height * 0.1} />
      <polygon
        className="pic-hill"
        points={`0,${horizon} ${hills.join(" ")} ${width},${horizon}`}
      />
      <rect className="pic-sea" y={horizon} width={width} height={height - horizon} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect
          key={i}
          className="pic-wave"
          x={((i * 37) % 90) * (width / 100)}
          y={horizon + (i + 1) * ((height - horizon) / 8)}
          width={width * 0.12}
          height={height / 60}
        />
      ))}
      <rect className="pic-sand" y={height * 0.9} width={width} height={height * 0.1} />
    </g>
  );
}

function Piece({
  name,
  index,
  count,
  width,
  at,
  offset,
  mat,
  onDrag,
  onDrop,
  onStep,
}: {
  name: string;
  index: number;
  count: number;
  width: number;
  at: Point;
  offset: Offset;
  mat: RefObject<HTMLUListElement | null>;
  onDrag: (index: number) => void;
  onDrop: (index: number) => void;
  onStep: (index: number, by: Point) => void;
}) {
  const clip = useId();
  const slug = toolSlug(name);
  const { column, row } = cellOf(index);
  const box = { width: width + 2 * KNOB, height: PIECE_HEIGHT + 2 * KNOB };
  const shape = outline(width, sidesOf(index, count));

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
    onStep(index, { x: move[0], y: move[1] });
  }

  return (
    <m.li
      lang="en"
      data-tool={slug}
      data-brick={index % 5}
      className="tool-piece"
      style={{ x: offset.x, y: offset.y, left: at.x, top: at.y, ...box }}
      drag
      dragConstraints={mat}
      dragElastic={0}
      dragMomentum={false}
      whileDrag={{ zIndex: 3 }}
      onDrag={() => onDrag(index)}
      onDragEnd={() => onDrop(index)}
      // Focusable so a keyboard can play too: arrow keys move the piece (and its group)
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <svg
        aria-hidden="true"
        className="tool-piece-shape"
        viewBox={`0 0 ${box.width} ${box.height}`}
      >
        <defs>
          <clipPath id={clip}>
            <path d={shape} />
          </clipPath>
        </defs>
        {/* Its part of the picture: the whole scene, shifted so this piece's cell shows through */}
        <g clipPath={`url(#${clip})`}>
          <g transform={`translate(${KNOB - column * width} ${KNOB - row * PIECE_HEIGHT})`}>
            <Picture width={3 * width} height={3 * PIECE_HEIGHT} />
          </g>
        </g>
        <path className="tool-piece-edge" d={shape} />
      </svg>
      <span className="tool-piece-face">
        <span className="tool-piece-tag">
          <span
            aria-hidden="true"
            className="tool-logo size-4 shrink-0"
            style={{ ["--logo" as string]: `url(/tools/${slug}.svg)` }}
          />
          {name}
        </span>
      </span>
    </m.li>
  );
}

/*
 * The tools I work with as a real jigsaw (v8 shapes; v9, user: "gerçekten oynanabilir bir puzzle").
 * Nine pieces of one picture start scattered on a mat around a faint frame. A piece brought next to a
 * neighbour it belongs with clicks in and the two move together from then on; a group brought near its
 * place in the frame settles into it. "Shuffle" scatters them again, "Tidy up" finishes it. Drag with a
 * mouse or a finger, or focus a piece and use the arrow keys. The tool's name is the information; the
 * picture and the outline are decoration. Without script it is a plain list of tiles on the same mat.
 */
export function ToolPuzzle({ heading, items, tidyLabel, shuffleLabel, hint }: ToolPuzzleProps) {
  const mat = useRef<HTMLUListElement>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const [puzzle, setPuzzle] = useState<Puzzle | null>(null);
  // One drag offset per piece, so every piece of a group follows the one under the finger
  const [offsets] = useState<Offset[]>(() =>
    items.map(() => ({ x: motionValue(0), y: motionValue(0) })),
  );
  const width = size ? pieceWidthFor(size.width) : PIECE_WIDTH.max;
  const count = items.length;

  // The mat's size decides the pieces' width; a new width shuffles again (a resize, not a reset). The
  // observer also fires once on start, which lays the pieces out the first time
  useEffect(() => {
    const element = mat.current;
    if (!element) return;
    let measured = 0;
    const observer = new ResizeObserver(() => {
      const next = { width: element.clientWidth, height: element.clientHeight };
      if (next.width === measured) return;
      measured = next.width;
      setSize(next);
      setPuzzle(shuffled(count, pieceWidthFor(next.width), next));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [count]);

  const sameGroup = (index: number) =>
    puzzle ? puzzle.groups.flatMap((g, i) => (g === puzzle.groups[index] ? [i] : [])) : [index];

  function onDrag(index: number) {
    const lead = offsets[index];
    if (!lead) return;
    for (const i of sameGroup(index)) {
      if (i === index) continue;
      offsets[i]?.x.set(lead.x.get());
      offsets[i]?.y.set(lead.y.get());
    }
  }

  function settle(index: number, by: Point) {
    if (!size || !puzzle) return;
    for (const offset of offsets) {
      offset.x.set(0);
      offset.y.set(0);
    }
    setPuzzle(moveGroup(puzzle, index, by, width, size));
  }

  function onDrop(index: number) {
    const lead = offsets[index];
    if (lead) settle(index, { x: lead.x.get(), y: lead.y.get() });
  }

  const ready = size !== null && puzzle !== null && puzzle.positions.length === count;
  const frame = size ? solvedLayout(count, width, size)[0] : undefined;

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-h3 font-bold font-stretch-semi-condensed">{heading}</h3>
          <p className="mt-1 font-hand text-body text-ink-muted">{hint}</p>
        </div>
        {/* v9: collage labels like every button on the site */}
        <div className="flex gap-3">
          <span className="collage-tape">
            <button
              type="button"
              onClick={() => size && setPuzzle(shuffled(count, width, size))}
              className="collage-btn font-mono text-label tracking-wide"
              data-paper="sky"
            >
              <CutoutLead text={shuffleLabel} />
            </button>
          </span>
          <span className="collage-tape">
            <button
              type="button"
              onClick={() => size && setPuzzle(solved(count, width, size))}
              className="collage-btn font-mono text-label tracking-wide"
            >
              <CutoutLead text={tidyLabel} />
            </button>
          </span>
        </div>
      </div>
      <ul
        ref={mat}
        className="tool-mat mt-6"
        data-ready={ready}
        data-solved={puzzle !== null && ready && isSolved(puzzle)}
      >
        {/* Where the finished puzzle goes: a faint pencil outline on the mat */}
        {ready && frame && (
          <li
            aria-hidden="true"
            className="tool-frame"
            style={{
              left: frame.x + KNOB,
              top: frame.y + KNOB,
              width: 3 * width,
              height: Math.ceil(count / 3) * PIECE_HEIGHT,
            }}
          />
        )}
        {items.map((name, index) => {
          const at = puzzle?.positions[index];
          const offset = offsets[index];
          return ready && at && offset ? (
            <Piece
              key={name}
              name={name}
              index={index}
              count={count}
              width={width}
              at={at}
              offset={offset}
              mat={mat}
              onDrag={onDrag}
              onDrop={onDrop}
              onStep={settle}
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
