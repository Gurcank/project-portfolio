"use client";

import "@/components/hero/desk.css";
import { useState } from "react";

import { PixelCanvas } from "@/components/pixel/canvas";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { gridSize, pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import { plantBase, plantLeaves, plantPalette } from "@/components/pixel/sprites/plant";
import { morningWindow, windowPalette } from "@/components/pixel/sprites/room";
import { peace, peacePalette, yinYang, yinYangPalette } from "@/components/pixel/sprites/symbols";
import type { SiteCopy } from "@/lib/content";

const ARROW = [
  "k.......",
  "kk......",
  "kwk.....",
  "kwwk....",
  "kwwwk...",
  "kwwwwk..",
  "kwwkkk..",
  "kkk.....",
];

// The plant from the room, half grown, on the corner of the desk
const deskPlant = [plantBase, ...plantLeaves.slice(0, 3)]
  .reduce((canvas, layer) => canvas.stamp(layer, 0, 0), new PixelCanvas(16, 24))
  .grid();

/** A sprite at the room's pixel size (room.css). */
function Sprite({ grid, palette }: { grid: PixelGrid; palette: PixelPalette }) {
  return (
    <span className="room-sprite block" style={{ ["--cols" as string]: gridSize(grid).width }}>
      <PixelSprite grid={grid} palette={palette} className="w-full" />
    </span>
  );
}

/**
 * A sticker on the monitor's frame (v3; v7: it stays put, no peel on hover, user: "bilgisayardaki hover
 * efektini kaldır"). Decor.
 */
function Sticker({
  grid,
  palette,
  className,
}: {
  grid: PixelGrid;
  palette: PixelPalette;
  className: string;
}) {
  return (
    <span className={`desk-sticker block ${className}`}>
      <PixelSprite grid={grid} palette={palette} className="w-full" />
    </span>
  );
}

// The cork board's notes, each its own paper colour, a little turned like hand-pinned notes
const NOTE_SKINS = [
  "bg-cassette-mustard text-on-cassette-mustard -rotate-3",
  "bg-cassette-rose text-on-cassette-rose rotate-2",
  "bg-sky-day text-ink rotate-1",
  "bg-cassette-olive text-on-cassette-olive -rotate-2",
] as const;

// Presses on the terminal before it types its line (the easter egg)
const CLICKS_TO_HIRE = 3;

/**
 * The hero's work desk (INS-04 + INS-23, SPEC §8; v6 user: "masam üzerinde bitki ve setupım, önümde
 * pencere, masaüstümde Claude Code açık, bir de mantar pano ve post-it'ler"; v7: the ticket and the mug
 * are gone). On the wall: a cork board with four notes, the morning window. On the desk: the plant, the
 * monitor with Claude Code open and the Vercel notification in its corner, the keyboard. The "Claude"
 * cursor drifts to the screen and taps it, once.
 *
 * Easter egg: press the terminal three times and it types one more line, "hire gurcan ✓", while a little
 * pixel confetti falls (not with reduced motion). Decor: hidden from assistive tech and never in the tab
 * order, never over the hero text, loaded only on desktop after the page has painted (HeroDeskLoader).
 */
export default function DeskScene({ desk }: { desk: SiteCopy["hero"]["desk"] }) {
  const [source = "", message = ""] = desk.notification.split(" · ");
  const [clicks, setClicks] = useState(0);
  const hired = clicks >= CLICKS_TO_HIRE;

  return (
    <div aria-hidden="true" className="desk-scene relative h-96 w-96" data-hired={hired}>
      {/* The wall: the cork board on the left, the window on the right */}
      <div className="desk-board absolute top-0 left-0 grid w-48 grid-cols-2 gap-2 p-3">
        {desk.board.map((note, index) => (
          <p
            key={note}
            className={`desk-postit p-2 font-hand text-small leading-tight ${NOTE_SKINS[index % NOTE_SKINS.length]}`}
          >
            {note}
          </p>
        ))}
      </div>
      <div className="desk-window absolute top-0 right-0">
        <Sprite grid={morningWindow} palette={windowPalette} />
      </div>

      {/* The desk: plant, monitor and keyboard, standing on the wooden top */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="flex items-end justify-between gap-3 px-2">
          <Sprite grid={deskPlant} palette={plantPalette} />

          <div className="flex flex-col items-center">
            {/* The monitor: Claude Code open in a terminal, the deploy notification in its corner */}
            <div className="relative">
              <div className="desk-monitor pixel-box bg-ink p-2">
                {/* Three presses and it types one more line (the easter egg) */}
                <div
                  lang="en"
                  onClick={() => setClicks((count) => count + 1)}
                  className="desk-screen relative flex w-48 flex-col gap-1 bg-time-night p-3 pb-16 font-mono text-label text-ink-night"
                >
                  <span className="text-cassette-rose">✻ Claude Code</span>
                  {desk.terminal.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                  {hired && <span className="desk-egg text-cassette-mustard">{desk.egg}</span>}
                  {hired && (
                    <span className="desk-confetti">
                      {Array.from({ length: 14 }, (_, index) => (
                        <span key={index} style={{ ["--i" as string]: index }} />
                      ))}
                    </span>
                  )}
                  <span className="desk-caret" />
                  <div className="desk-notification absolute right-2 bottom-2 flex flex-col gap-1 rounded-sm bg-cassette-midnight px-2 py-1 text-on-cassette-midnight">
                    <span>
                      <span className="text-cassette-mustard">● </span>
                      <span className="font-bold">{source}</span>
                    </span>
                    <span>{message}</span>
                  </div>
                </div>
              </div>
              <span className="desk-stand mx-auto block h-3 w-6 bg-ink" />
              <Sticker
                grid={peace}
                palette={peacePalette}
                className="absolute -top-4 -left-4 w-8 -rotate-6"
              />
              <Sticker
                grid={yinYang}
                palette={yinYangPalette}
                className="absolute -right-3 bottom-6 w-6 rotate-12"
              />
            </div>
            {/* The keyboard, in front of the monitor */}
            <span className="desk-keyboard mt-1 block h-3 w-40" />
          </div>
          {/* Balances the plant on the other side of the monitor */}
          <span className="w-16" />
        </div>
        {/* The desk top: the same wood as the room's shelves */}
        <div className="desk-top" />
      </div>

      <div className="desk-cursor absolute top-24 left-48 flex items-start gap-1">
        <PixelSprite
          grid={ARROW}
          palette={{ k: pixelFill.ink, w: pixelFill.paper }}
          className="desk-cursor-arrow w-4"
        />
        <span className="mt-3 bg-ink px-2 py-1 font-mono text-label text-paper">{desk.cursor}</span>
      </div>
    </div>
  );
}
