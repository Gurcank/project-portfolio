import "@/components/intro/intro.css";

import type { CSSProperties, ReactNode } from "react";

import { PixelCanvas } from "@/components/pixel/canvas";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { gridSize, pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import { avatarPalette, avatarPortrait } from "@/components/pixel/sprites/avatar";
import { lamp, morningWindow, roomPalette, windowPalette } from "@/components/pixel/sprites/room";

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

/*
 * Three lines of handwriting with no letters in them (v10, user 2026-12-08: "yabancı biri anlamaz, yazı
 * olmasın"): a visitor from anywhere reads "something is being written on the label", in no language.
 * Joined loops and humps on one baseline, a word's worth each; the last is two short words.
 */
const SCRIBBLES = [
  "M5 7 C6 3 7 2 7.4 5 C7.6 7.6 8.6 7.4 9.4 5.6 C10 4.4 11 4.6 11 6 C11 7.4 12.4 7.2 13.2 5.8 C13.8 3 15 1.6 15.4 3.6 C15.6 5.4 14.6 7.6 16.2 7 C17.2 6.6 17.8 5 18.8 5.2 C19.8 5.4 19 7.4 20.4 7.2 C21.6 7 22 5.4 23.2 5.6 C24.4 5.8 24 7.6 25.6 7 C27 6.4 28.6 6.2 30.4 6.8",
  "M3 6.6 C4.4 6.2 4.8 4.4 5.8 4.6 C6.8 4.8 6 7.2 7.4 7 C8.6 6.8 9 2.6 10 2.4 C11 2.2 10.4 6 9.8 7 C10.8 5.2 12 4.8 12.4 5.8 C12.8 6.8 12 7.6 13.6 7 C14.6 6.6 15.2 5 16.4 5.2 C17.4 5.4 16.6 7.6 18 7.2 C19 6.8 19.4 5.4 20.4 5.4 C21.4 5.4 21 7 22 7 C23.4 7 23.6 2.8 24.6 2.8 C25.4 2.8 24.8 6 24.4 7 C25.6 5.6 26.6 5.2 27.2 6 C27.8 6.8 28.4 7.2 29.6 6.6 C30.8 6 31.6 5.6 33 6.2",
  "M4 6.8 C5 5 6.2 3 7 3.6 C7.8 4.2 6.2 6.6 7.2 7 C8.2 7.4 9 5.4 9.8 5.6 C10.6 5.8 10.2 7.2 11.4 6.8 C12 6.6 12.4 6.2 13 6.4 M16 7 C16.8 4.6 18 2.2 18.6 3 C19.2 3.8 17.4 6.6 18.6 7 C19.6 7.4 20.2 5.2 21.2 5.4 C22.2 5.6 21.2 7.4 22.6 7.2 C23.8 7 24.2 3 25.2 3 C26 3 25.2 6.2 25 7 C26 5.6 27 5.2 27.6 6 C28.2 6.8 29 7.2 30.2 6.6 C31 6.2 31.4 5.8 32.4 6.2",
] as const;

/** The stamp: a round rubber stamp with a star, the same "done" in every language. */
function StampMark() {
  return (
    <svg viewBox="0 0 48 48" focusable="false" className="block size-full">
      <circle cx="24" cy="24" r="21" className="intro-stamp-ring" />
      <circle cx="24" cy="24" r="16.5" className="intro-stamp-ring intro-stamp-ring-inner" />
      <path
        className="intro-stamp-star"
        d="M24 12.5 L27.2 20.4 L35.6 20.9 L29.1 26.3 L31.2 34.5 L24 30 L16.8 34.5 L18.9 26.3 L12.4 20.9 L20.8 20.4 Z"
      />
    </svg>
  );
}

/** "Click anywhere to skip", without words: a pointer clicking, with a fast-forward mark beside it. */
function SkipHint() {
  return (
    <svg viewBox="0 0 40 20" focusable="false" className="intro-skip block w-16">
      <path
        className="intro-skip-fill"
        d="M4 3 L4 16 L7.2 13 L9.4 18 L11.4 17.1 L9.3 12.2 L13.6 12 Z"
      />
      <path className="intro-skip-ray" d="M2 1 L0.6 -0.4 M7 0.6 L7 -1.2 M11.4 2.2 L12.8 0.8" />
      <path className="intro-skip-fill" d="M20 5 L26 10 L20 15 Z M26 5 L32 10 L26 15 Z" />
      <rect className="intro-skip-fill" x="32.6" y="5" width="2" height="10" />
    </svg>
  );
}

/**
 * The once-per-session opening (SPEC §8, D10; v9: longer and told as one scene). The same room as the
 * hero, dark: dawn comes up in the window, the lamp clicks on and lights the desk, the avatar sits down,
 * and a cassette drops into the deck. Play goes down, the reels turn, the counter rolls, and three
 * lines of handwriting pass one by one on the cassette's label. A star is stamped on the sheet, and the
 * sheet crumples like paper with the page underneath. No words anywhere (v10): the page under it opens in
 * Turkish, and the opening shouldn't ask a visitor to read it.
 * Decorative and short, so it is hidden from assistive tech and holds nothing focusable. Skipping is
 * handled by the pre-paint script (lib/intro-preference.ts), so this component ships no JavaScript.
 */
export function Intro() {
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
              <At x={4} y={3} className="intro-label grid place-items-center">
                {SCRIBBLES.map((path) => (
                  <svg
                    key={path}
                    viewBox="0 0 36 10"
                    focusable="false"
                    className="intro-word size-full"
                  >
                    <path pathLength={1} d={path} />
                  </svg>
                ))}
              </At>
            </At>
          </At>

          <span className="intro-desk" />
        </div>

        <span className="intro-stamp">
          <StampMark />
        </span>
      </div>

      <SkipHint />
    </div>
  );
}
