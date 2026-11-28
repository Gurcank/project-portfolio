"use client";

import "@/components/about/tools.css";
import { useMotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";

import { toolSlug } from "@/components/about/tool-slug";

type ToolBricksProps = {
  heading: string;
  items: string[];
  /** The reset button: "Toparla" / "Tidy up" */
  tidyLabel: string;
};

// One keyboard press moves a brick by one stud
const STEP = 16;

function Brick({
  name,
  index,
  plate,
  tidy,
}: {
  name: string;
  index: number;
  plate: RefObject<HTMLUListElement | null>;
  tidy: number;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const slug = toolSlug(name);

  // "Tidy up" bumps `tidy`: every brick snaps back to its place in the wall (a no-op on mount). A snap,
  // not a slide: Motion's animate() would pull its whole animation engine into the first load (+18 KB)
  useEffect(() => {
    x.set(0);
    y.set(0);
  }, [tidy, x, y]);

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
    x.set(x.get() + move[0]);
    y.set(y.get() + move[1]);
  }

  return (
    <m.li
      lang="en"
      data-tool={slug}
      data-brick={index % 5}
      className="tool-brick"
      style={{ x, y }}
      drag
      dragConstraints={plate}
      dragElastic={0.1}
      dragMomentum={false}
      whileDrag={{ scale: 1.06, zIndex: 1 }}
      // Focusable so a keyboard can pick a brick up too: arrow keys move it a stud at a time
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <span
        aria-hidden="true"
        className="tool-logo size-6 shrink-0"
        style={{ ["--logo" as string]: `url(/tools/${slug}.svg)` }}
      />
      {name}
    </m.li>
  );
}

/*
 * The tools I work with as LEGO bricks (v5b, user: "lego parçaları olarak yap ve hareket ettirebileyim").
 * They start as a neat wall on a green baseplate; drag one anywhere on the plate (mouse or touch), or
 * focus it and use the arrow keys. "Tidy up" puts every brick back. The name is the information; the
 * logo sits on the brick unchanged, hidden from assistive tech. Server-rendered as a plain list.
 */
export function ToolBricks({ heading, items, tidyLabel }: ToolBricksProps) {
  const plate = useRef<HTMLUListElement>(null);
  const [tidy, setTidy] = useState(0);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-h3 font-bold font-stretch-semi-condensed">{heading}</h3>
        <button
          type="button"
          onClick={() => setTidy((value) => value + 1)}
          className="inline-flex min-h-10 items-center rounded-sm border border-ink px-3 font-mono text-label tracking-wide uppercase hover:bg-ink hover:text-paper"
        >
          {tidyLabel}
        </button>
      </div>
      <ul ref={plate} className="tool-plate mt-6">
        {items.map((name, index) => (
          <Brick key={name} name={name} index={index} plate={plate} tidy={tidy} />
        ))}
      </ul>
    </div>
  );
}
