"use client";

import "@/components/hero/desk.css";
import { useState, type CSSProperties } from "react";

import { PixelSprite } from "@/components/pixel/PixelSprite";
import { gridSize, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import {
  deskPalette,
  deskWindowFrame,
  deskWindowView,
  officeChair,
  pothos,
  pothosVines,
  seatedArms,
  seatedBody,
  windowCloud,
} from "@/components/pixel/sprites/desk";
import { roomPalette, rug } from "@/components/pixel/sprites/room";
import { peace, peacePalette, yinYang, yinYangPalette } from "@/components/pixel/sprites/symbols";
import type { SiteCopy } from "@/lib/content";

/** Where a piece stands on the scene's grid, in room pixels from its top left (desk.css .desk-at). */
function at(x: number, y: number): CSSProperties {
  return { ["--x" as string]: x, ["--y" as string]: y };
}

/** A sprite at the room's pixel size (room.css). */
function Sprite({
  grid,
  palette = deskPalette,
  className = "",
}: {
  grid: PixelGrid;
  palette?: PixelPalette;
  className?: string;
}) {
  return (
    <span
      className={`room-sprite block ${className}`}
      style={{ ["--cols" as string]: gridSize(grid).width }}
    >
      <PixelSprite grid={grid} palette={palette} className="w-full" />
    </span>
  );
}

/** A sticker stuck on the furniture (v10: off the monitor, user: "pc üzerindeki stickerları kaldır"). */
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
 * The hero's work desk (INS-04 + INS-23, SPEC §8; v6 cork board, window, Claude Code; v9 a room with a
 * floor). v10 (user 2026-12-07: "pc ve diğerleri birbirine orantılı olsun, ben masabaşında olayım, Claude
 * Code'da çalışıyor olayım, stickerları başka yerlere koy, bitkiyi güncelle, küçük hareketler olsun"):
 * the whole room is laid out on one grid, the room pixel, so the desk, the chair, the monitor, the plant
 * and Gürcan himself compare at their real sizes (desk.css has the measures). He sits on the chair at the
 * desk's left end, typing; the monitor shows Claude Code thinking, the deploy toast in its corner. The
 * stickers moved to the drawer and the board, the plant is a pothos spilling over the desk's edge.
 *
 * Small motions keep going (typing, the caret, the thinking star, the vines, a cloud): the footer's
 * "pause motion" and reduced motion stop all of them on a still frame. The terminal's lines arrive once.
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
    <div aria-hidden="true" className="desk-scene relative" data-hired={hired}>
      {/* The room: where the wall meets the floor, the rug, the shadows the furniture casts */}
      <span className="desk-baseboard" />
      <span className="desk-floor" />
      <span className="desk-at desk-rug" style={at(-14, 93)}>
        <Sprite grid={rug} palette={roomPalette} />
      </span>
      <span className="desk-shadow desk-shadow-desk" />
      <span className="desk-shadow desk-shadow-chair" />

      {/* The wall: the cork board over the plant, the window higher up behind the monitor */}
      <div className="desk-at desk-window" style={at(72, -18)}>
        <Sprite grid={deskWindowView} />
        <span className="desk-cloud">
          <Sprite grid={windowCloud} />
        </span>
        <Sprite grid={deskWindowFrame} className="desk-window-frame" />
      </div>
      <div className="desk-at desk-board grid w-32 grid-cols-2 gap-2 p-1" style={at(24, -10)}>
        {desk.board.map((note, index) => (
          <p
            key={note}
            className={`desk-postit p-1 font-hand text-label leading-tight ${NOTE_SKINS[index % NOTE_SKINS.length]}`}
          >
            {note}
          </p>
        ))}
        <Sticker
          grid={yinYang}
          palette={yinYangPalette}
          className="absolute -top-3 -left-3 w-6 -rotate-12"
        />
      </div>

      {/* The desk: a wooden top with depth, a leg on the left, a drawer pedestal on the right */}
      <div className="desk-frame">
        <span className="desk-top" />
        <span className="desk-leg" />
        <span className="desk-pedestal">
          <span className="desk-drawer">
            <Sticker
              grid={peace}
              palette={peacePalette}
              className="absolute top-1 left-2 w-6 -rotate-6"
            />
          </span>
          <span className="desk-drawer" />
        </span>
      </div>

      {/* The plant between the keyboard and the monitor, its vines over the desk's front */}
      <div className="desk-at desk-plant" style={at(46, 21)}>
        <Sprite grid={pothos} />
        <Sprite grid={pothosVines} className="desk-vines" />
      </div>

      {/*
        The monitor (v8, user: "bilgisayarı daha gerçekçi yap"): a thin graphite bezel with a chin and a
        power light, glass that catches the window's light, a neck and a foot, a cable to the desk. On
        screen, a wallpaper with Claude Code open in a terminal window, the deploy toast in the corner.
      */}
      <div className="desk-stand">
        <div className="desk-monitor">
          {/* Three presses and it types one more line (the easter egg) */}
          <div
            lang="en"
            onClick={() => setClicks((count) => count + 1)}
            className="desk-screen relative flex flex-col gap-1 p-1 font-mono text-ink-night"
          >
            <div className="desk-terminal flex flex-col">
              <div className="desk-titlebar flex items-center gap-1 px-1">
                <span className="desk-light bg-cassette-rose" />
                <span className="desk-light bg-cassette-mustard" />
                <span className="desk-light bg-cassette-olive" />
                <span className="ml-1 text-cassette-rose">✻ Claude Code</span>
              </div>
              <div className="desk-lines flex flex-col px-1 pb-1">
                {desk.terminal.map((line, index) => (
                  <span key={line} className="desk-line" style={{ ["--i" as string]: index }}>
                    {line}
                  </span>
                ))}
                {hired ? (
                  <span className="desk-egg text-cassette-mustard">{desk.egg}</span>
                ) : (
                  <span
                    className="desk-line desk-thinking text-cassette-rose"
                    style={{ ["--i" as string]: desk.terminal.length }}
                  >
                    <span className="desk-star">✻</span> {desk.thinking}
                  </span>
                )}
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
            <div className="desk-notification flex flex-col self-end rounded-sm bg-cassette-midnight px-1 text-on-cassette-midnight">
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
      </div>

      {/* The keyboard and the mouse, at the front of the desk top, under his hands */}
      <span className="desk-keyboard" />
      <span className="desk-mouse" />

      {/* The chair, then Gürcan on it: the body, and two frames of his typing arm */}
      <div className="desk-at desk-chair" style={at(3, 31)}>
        <Sprite grid={officeChair} />
      </div>
      <div className="desk-at desk-person" style={at(2, 6)}>
        <Sprite grid={seatedBody} />
        <Sprite grid={seatedArms[0]!} className="desk-arm desk-arm-down" />
        <Sprite grid={seatedArms[1]!} className="desk-arm desk-arm-up" />
      </div>
    </div>
  );
}
