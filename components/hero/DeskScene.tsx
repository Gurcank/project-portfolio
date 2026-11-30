"use client";

import "@/components/hero/desk.css";
import { useState } from "react";

import { PixelCanvas } from "@/components/pixel/canvas";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { gridSize, pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import { plantBase, plantLeaves, plantPalette } from "@/components/pixel/sprites/plant";
import {
  deskChair,
  morningWindow,
  roomPalette,
  rug,
  windowPalette,
} from "@/components/pixel/sprites/room";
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
 * are gone). v9 (user: the desk "floats in the air"): a corner of the room, with a floor, a baseboard, a
 * desk on a leg and a drawer pedestal, a chair beside it on a rug, shadows on the floor. On the wall, hung
 * above the desk and partly behind the monitor as they would be: the cork board with four notes, and the
 * morning window on its sill, higher up. On the desk: the plant, the monitor with Claude Code open and
 * the Vercel notification in its corner, the keyboard and the mouse. The "Claude" cursor drifts to the
 * screen and taps it, once.
 *
 * The scene's box stays 384 × 384, the room the hero leaves beside its text. The floor, the rug and the
 * chair reach past it, left into the empty space under the intro lines and down into the hero's bottom
 * padding, and the window up beside the name; none of them over any text (desk.css has the measures).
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
      {/* The room: where the wall meets the floor, the rug, the shadows the furniture casts */}
      <span className="desk-baseboard" />
      <span className="desk-floor" />
      <span className="desk-rug">
        <Sprite grid={rug} palette={roomPalette} />
      </span>
      <span className="desk-shadow desk-shadow-desk" />
      <span className="desk-shadow desk-shadow-chair" />

      {/* The wall: the cork board on the left, the window on its sill on the right */}
      <div className="desk-board absolute top-0 left-2 grid w-36 grid-cols-2 gap-2 p-2">
        {desk.board.map((note, index) => (
          <p
            key={note}
            className={`desk-postit p-2 font-hand text-small leading-tight ${NOTE_SKINS[index % NOTE_SKINS.length]}`}
          >
            {note}
          </p>
        ))}
      </div>
      <div className="desk-window absolute right-0">
        <Sprite grid={morningWindow} palette={windowPalette} />
      </div>

      {/* The desk: a wooden top with depth, a leg on the left, a drawer pedestal on the right */}
      <div className="desk-frame">
        <span className="desk-top" />
        <span className="desk-leg" />
        <span className="desk-pedestal">
          <span className="desk-drawer" />
          <span className="desk-drawer" />
        </span>
      </div>

      {/* The chair, pulled out beside the desk */}
      <div className="desk-chair">
        <Sprite grid={deskChair} palette={roomPalette} />
      </div>

      <div className="desk-plant">
        <Sprite grid={deskPlant} palette={plantPalette} />
      </div>

      {/*
        The monitor (v8, user: "bilgisayarı daha gerçekçi yap"): a thin graphite bezel with a chin and a
        power light, glass that catches the window's light, a neck and a foot, a cable to the desk. On
        screen, a wallpaper with Claude Code open in a terminal window, the deploy notification in the
        corner. Its foot stands at the back of the desk top.
      */}
      <div className="desk-stand">
        <div className="desk-monitor">
          {/* Three presses and it types one more line (the easter egg) */}
          <div
            lang="en"
            onClick={() => setClicks((count) => count + 1)}
            className="desk-screen relative p-2 pb-12 font-mono text-label text-ink-night"
          >
            <div className="desk-terminal flex flex-col gap-1">
              <div className="desk-titlebar flex items-center gap-1 px-2 py-1">
                <span className="desk-light bg-cassette-rose" />
                <span className="desk-light bg-cassette-mustard" />
                <span className="desk-light bg-cassette-olive" />
                <span className="ml-2 text-cassette-rose">✻ Claude Code</span>
              </div>
              <div className="flex flex-col gap-1 px-2 pb-2">
                {desk.terminal.map((line) => (
                  <span key={line}>{line}</span>
                ))}
                {hired && <span className="desk-egg text-cassette-mustard">{desk.egg}</span>}
                <span className="desk-caret" />
              </div>
            </div>
            {hired && (
              <span className="desk-confetti">
                {Array.from({ length: 14 }, (_, index) => (
                  <span key={index} style={{ ["--i" as string]: index }} />
                ))}
              </span>
            )}
            <div className="desk-notification absolute right-2 bottom-2 flex flex-col gap-1 rounded-sm bg-cassette-midnight px-2 py-1 text-on-cassette-midnight">
              <span>
                <span className="text-cassette-mustard">● </span>
                <span className="font-bold">{source}</span>
              </span>
              <span>{message}</span>
            </div>
          </div>
          <div className="desk-chin">
            <span className="desk-power" />
          </div>
        </div>
        <span className="desk-neck" />
        <span className="desk-foot" />
        <span className="desk-cable" />
        <Sticker
          grid={peace}
          palette={peacePalette}
          className="absolute -top-4 -left-4 w-8 -rotate-6"
        />
        <Sticker
          grid={yinYang}
          palette={yinYangPalette}
          className="absolute -right-3 bottom-12 w-6 rotate-12"
        />
      </div>

      {/* The keyboard and the mouse, at the front of the desk top */}
      <div className="desk-keys flex items-end gap-2">
        <span className="desk-keyboard block h-3 w-40" />
        <span className="desk-mouse" />
      </div>

      <div className="desk-cursor absolute flex items-start gap-1">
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
