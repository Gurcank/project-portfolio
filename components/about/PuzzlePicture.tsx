import { PixelLayer } from "@/components/pixel/PixelSprite";
import {
  deskPalette,
  deskWindowFrame,
  deskWindowView,
  officeChair,
  pothos,
  pothosVines,
  seatedArms,
  seatedBody,
} from "@/components/pixel/sprites/desk";

// The cork board's four notes, in the hero's paper colours
const NOTES = [
  { x: 27, y: -3, className: "fill-cassette-mustard" },
  { x: 40, y: -2, className: "fill-cassette-rose" },
  { x: 27, y: 9, className: "fill-sky-day" },
  { x: 40, y: 10, className: "fill-cassette-olive" },
] as const;

// Claude Code's lines on the screen, as bars of text: [x, y, width, colour]
const LINES = [
  [62, 13, 14, "fill-cassette-rose"],
  [62, 17, 10, "fill-paper"],
  [62, 20, 26, "fill-paper"],
  [62, 23, 18, "fill-paper"],
  [62, 27, 16, "fill-cassette-rose"],
] as const;

/**
 * The picture the tool pieces make together (v10, user: "görseli daha uyumlu bir şeyle değiştir",
 * decision: "Pixel çalışma masam"): the hero's desk, the same sprites on the same grid (DeskScene), in
 * flat SVG: Gürcan on his chair, typing into Claude Code, the cork board, the window, the pothos. Drawn
 * in the room's own pixel units and scaled to cover the finished puzzle, so each piece shows its part.
 */
export function PuzzlePicture({ width, height }: { width: number; height: number }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="-30 1 142 62"
      preserveAspectRatio="xMidYMid slice"
      shapeRendering="crispEdges"
    >
      <rect className="pic-wall" x="-40" y="-20" width="200" height="112" />
      <rect className="pic-floor" x="-40" y="92" width="200" height="12" />
      <rect className="pic-baseboard" x="-40" y="89" width="200" height="3" />

      <g transform="translate(-26 8)">
        <PixelLayer grid={deskWindowView} palette={deskPalette} />
        <PixelLayer grid={deskWindowFrame} palette={deskPalette} />
      </g>

      <rect className="fill-tape" x="24" y="-6" width="32" height="30" />
      <rect className="pic-cork" x="25.5" y="-4.5" width="29" height="27" />
      {NOTES.map((note) => (
        <rect
          key={note.x + note.y}
          className={note.className}
          x={note.x}
          y={note.y}
          width="11"
          height="10"
        />
      ))}

      {/* The desk: top, leg, drawer pedestal */}
      <rect className="pic-desk-top" x="26" y="45" width="82" height="2.5" />
      <rect className="fill-tape" x="26" y="47.5" width="82" height="1.5" />
      <rect className="pic-desk-dark" x="28" y="49" width="3" height="47" />
      <rect className="pic-desk-dark" x="84" y="49" width="20" height="47" />
      <rect className="fill-tape" x="85" y="50" width="18" height="22" />
      <rect className="fill-tape" x="85" y="73" width="18" height="22" />

      <g transform="translate(46 21)">
        <PixelLayer grid={pothos} palette={deskPalette} />
        <PixelLayer grid={pothosVines} palette={deskPalette} />
      </g>

      {/* The monitor with Claude Code open */}
      <rect className="fill-ink" x="58" y="9" width="48" height="31" />
      <rect className="fill-cassette-midnight" x="59" y="10" width="46" height="27" />
      <rect className="pic-terminal" x="60" y="11" width="34" height="19" />
      {LINES.map(([x, y, w, className]) => (
        <rect key={y} className={className} x={x} y={y} width={w} height="1.5" />
      ))}
      <rect className="fill-ink" x="80" y="40" width="4" height="4" />
      <rect className="fill-ink" x="75" y="44" width="14" height="1.5" />

      <rect className="fill-ink" x="30" y="44.5" width="16" height="1.5" />

      <g transform="translate(3 31)">
        <PixelLayer grid={officeChair} palette={deskPalette} />
      </g>
      <g transform="translate(2 6)">
        <PixelLayer grid={seatedBody} palette={deskPalette} />
        <PixelLayer grid={seatedArms[0]!} palette={deskPalette} />
      </g>
    </svg>
  );
}
