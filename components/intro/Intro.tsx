import "@/components/intro/intro.css";

import type { CSSProperties, ReactNode } from "react";

import { PixelCanvas } from "@/components/pixel/canvas";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { gridSize, pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import { avatarPalette, avatarPortrait } from "@/components/pixel/sprites/avatar";
import { lamp, morningWindow, roomPalette, windowPalette } from "@/components/pixel/sprites/room";
import type { SiteCopy } from "@/lib/content";

/*
 * The intro's own drawings: a tape deck and the cassette that goes into it. They live here, not in
 * sprites/, because nothing else on the page uses them. Positions below are in intro pixels
 * (intro.css: --intro-pixel), the same unit the sprites are drawn in, so everything lines up.
 */
const deckPalette: PixelPalette = { ...roomPalette, g: pixelFill.accentNight };
/* The lamp's wooden stem is drawn for paper; on the night curtain it would vanish, leaving a floating
   shade, so here it is metal grey */
const lampPalette: PixelPalette = { ...roomPalette, w: pixelFill.inkMuted };

/** 68 × 36: a midnight body, a cassette well on the left, a counter window and keys on the right. */
const deck: PixelGrid = new PixelCanvas(68, 36)
  .rect(0, 0, 68, 34, "b")
  .rect(0, 0, 68, 1, "m")
  .rect(2, 2, 50, 30, "m")
  .rect(3, 3, 48, 28, "k")
  .rect(54, 4, 11, 6, "k")
  .rect(54, 20, 2, 1, "y")
  .rect(60, 21, 2, 1, "m")
  // Rewind, fast-forward, record. Play is drawn on its own so it can be pressed
  .rect(54, 24, 2, 5, "l")
  .rect(57, 24, 2, 5, "l")
  .rect(63, 24, 2, 5, "t")
  .rect(4, 34, 6, 2, "k")
  .rect(58, 34, 6, 2, "k")
  .grid();

const playKey: PixelGrid = ["ll", "ll", "ll", "ll", "ll"];
const playLight: PixelGrid = ["gg"];

/** 44 × 26: a petrol shell, a paper label with a terracotta band, a tape window, the head opening. */
const cassette: PixelGrid = (() => {
  const canvas = new PixelCanvas(44, 26)
    .rect(1, 0, 42, 26, "p")
    .rect(0, 1, 44, 24, "p")
    .rect(4, 2, 36, 1, "t")
    .rect(4, 3, 36, 10, "o")
    .rect(12, 15, 20, 5, "k")
    .rect(18, 16, 8, 3, "w")
    .rect(10, 21, 24, 1, "b")
    .rect(9, 22, 26, 4, "b")
    .set(13, 23, "k")
    .set(30, 23, "k");
  for (const [x, y] of [
    [2, 2],
    [41, 2],
    [2, 23],
    [41, 23],
  ] as const)
    canvas.set(x, y, "k");
  return canvas.grid();
})();

/** A reel hub with one gap in its ring: turned in quarter steps, the gap is what shows it spinning. */
const reelHub: PixelGrid = [".ooo.", "o...o", "o....", "o...o", ".ooo."];

function At({
  x,
  y,
  className = "",
  children,
}: {
  x: number;
  y: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span className={`intro-at ${className}`} style={{ "--x": x, "--y": y } as CSSProperties}>
      {children}
    </span>
  );
}

function Sprite({
  grid,
  palette,
  x,
  y,
  className = "",
}: {
  grid: PixelGrid;
  palette: PixelPalette;
  /** Omit to leave the sprite in the flow, where it gives its group (an `At`) its size */
  x?: number;
  y?: number;
  className?: string;
}) {
  const placed = x !== undefined && y !== undefined;
  return (
    <span
      className={`${placed ? "intro-at" : "relative"} intro-sprite ${className}`}
      style={{ "--x": x, "--y": y, "--cols": gridSize(grid).width } as CSSProperties}
    >
      <PixelSprite grid={grid} palette={palette} className="block w-full" />
    </span>
  );
}

/**
 * The once-per-session opening (SPEC §8, D10; v9: longer and told as one scene). The same room as the
 * hero, dark: dawn comes up in the window, the lamp clicks on and lights the desk, the avatar sits down,
 * and a cassette drops into the deck. Play goes down, the reels turn, the counter rolls, and "A map.
 * A documentary. A handbook." are written one by one on the cassette's label. "Each one a product." is
 * stamped on the sheet, and the sheet crumples like paper with the page underneath.
 * Decorative and short, so it is hidden from assistive tech and holds nothing focusable. Skipping is
 * handled by the pre-paint script (lib/intro-preference.ts), so this component ships no JavaScript.
 */
export function Intro({ copy }: { copy: SiteCopy["hero"]["intro"] }) {
  return (
    <div
      aria-hidden="true"
      className="intro fixed inset-0 z-(--z-cursor) flex-col items-center justify-center gap-8 bg-time-night text-ink-night"
    >
      <div className="intro-scene">
        <At x={4} y={6}>
          <Sprite grid={morningWindow} palette={windowPalette} />
          {/* Night over the glass, lifting as the sun comes up */}
          <span className="intro-night absolute inset-0 bg-time-night" />
        </At>

        <span className="intro-lamp-light intro-at bg-cassette-mustard" />

        {/* Everything the lamp lights: dim until it clicks on */}
        <div className="intro-lit absolute inset-0">
          <Sprite
            grid={avatarPortrait}
            palette={avatarPalette}
            x={12}
            y={34}
            className="intro-sitter"
          />
          <Sprite grid={lamp} palette={lampPalette} x={124} y={42} />

          <At x={54} y={22}>
            <Sprite grid={deck} palette={deckPalette} />
            <Sprite grid={playKey} palette={deckPalette} x={60} y={24} className="intro-play" />
            <Sprite
              grid={playLight}
              palette={deckPalette}
              x={60}
              y={21}
              className="intro-play-light"
            />
            <At
              x={54}
              y={4}
              className="intro-counter flex items-center justify-center font-mono text-label text-ink-night"
            >
              <span>00</span>
              {/* One digit tall window over a 0–9 strip */}
              <span className="intro-counter-window inline-block">
                <span className="intro-digit flex flex-col">
                  {Array.from({ length: 10 }, (_, digit) => (
                    <span key={digit}>{digit}</span>
                  ))}
                </span>
              </span>
            </At>

            <At x={5} y={4} className="intro-cassette">
              <Sprite grid={cassette} palette={roomPalette} />
              <Sprite grid={reelHub} palette={roomPalette} x={13} y={15} className="intro-reel" />
              <Sprite grid={reelHub} palette={roomPalette} x={26} y={15} className="intro-reel" />
              <At
                x={4}
                y={3}
                className="intro-label grid place-items-center font-hand text-h3 leading-none text-ink"
              >
                {copy.words.map((word) => (
                  <span key={word} className="intro-word">
                    {word}
                  </span>
                ))}
              </At>
            </At>
          </At>

          <span className="intro-desk" />
        </div>

        <span className="intro-stamp rounded-sm border-4 border-accent-night px-4 py-1 font-display text-h2 leading-none font-black text-accent-night uppercase font-stretch-condensed">
          {copy.closing}
        </span>
      </div>

      <p className="font-mono text-label tracking-wide text-ink-muted-night uppercase">
        {copy.skip}
      </p>
    </div>
  );
}
