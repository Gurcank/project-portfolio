import type { ReactNode, SVGProps } from "react";

import { cassetteFill } from "@/components/cassette/cassette-colors";
import type { Project } from "@/lib/content";

// Screws at the four corners and one on the bottom edge, in viewBox units
const SCREWS = [
  [4.2, 4.2],
  [95.8, 4.2],
  [4.2, 59.8],
  [95.8, 59.8],
  [50, 53.5],
] as const;

/** Radii of a reel in the window's viewBox units: a full tape pack and the bare hub it winds on */
export const REEL_PACK = 9;
export const REEL_HUB = 4.5;

/**
 * Where the window sits on the shell, in the shell's 100 × 64 units (cassette.css .cassette-window says
 * the same in percentages): over the lower half of the label, as on a real tape.
 */
export const TAPE_WINDOW = { x: 17, y: 19.2, width: 66, height: 15.84 } as const;

type CassetteShellProps = Pick<SVGProps<SVGSVGElement>, "x" | "y" | "width" | "height"> & {
  color: Project["color"];
  className?: string;
  /** Drawn on the paper label, over the shell (the catalog code, a scribble) */
  children?: ReactNode;
};

/**
 * The drawing every tape on the site shares (V2b, SPEC §8): a shell in the project's colour with a
 * little sheen, five screws, a paper label and the head opening along the bottom. 100 × 64, the real
 * tape's proportions. No script, so the intro can draw the same tape in the first paint's HTML (v11).
 * Nested inside another SVG it takes x / y / width / height like any viewport.
 */
export function CassetteShell({ color, className, children, ...viewport }: CassetteShellProps) {
  return (
    <svg viewBox="0 0 100 64" focusable="false" className={className} {...viewport}>
      <rect width="100" height="64" rx="3" className={cassetteFill[color]} />
      {/* Plastic catches the light on its upper half */}
      <rect width="100" height="28" rx="3" className="fill-paper/10" />
      <rect
        x="1.2"
        y="1.2"
        width="97.6"
        height="61.6"
        rx="2.2"
        fill="none"
        strokeWidth="0.6"
        className="stroke-ink/25"
      />
      <rect x="7" y="5" width="86" height="35" rx="1.5" className="fill-paper" />
      {children}
      {/* The head opening: where the tape meets the deck's head */}
      <path d="M22 64 L26 49 H74 L78 64 Z" className="fill-ink/20" />
      {[33, 41.5, 58.5, 67].map((x) => (
        <rect key={x} x={x - 1.6} y="58" width="3.2" height="4" rx="0.6" className="fill-ink/60" />
      ))}
      {SCREWS.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="1.5" className="fill-ink/30" />
          <path
            d={`M${cx - 0.9} ${cy}H${cx + 0.9}`}
            strokeWidth="0.4"
            className="stroke-paper/70"
          />
        </g>
      ))}
    </svg>
  );
}

/** The smoked window behind the reels and the brown tape passing along its bottom (window viewBox 100 × 24) */
export function TapeWindowGlass() {
  return (
    <>
      <rect x="18" y="2" width="64" height="20" rx="10" className="fill-tape-window" />
      <rect x="30" y="18.6" width="40" height="1.2" className="fill-tape" />
    </>
  );
}

/** A reel's hub, centred on 0 0: the paper disc, its six teeth as on a real hub, and the spindle hole */
export function ReelHub() {
  return (
    <>
      <circle r={REEL_HUB} strokeWidth="0.8" className="fill-paper stroke-ink" />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <rect
          key={angle}
          x="-0.6"
          y={-REEL_HUB}
          width="1.2"
          height="1.8"
          transform={`rotate(${angle})`}
          className="fill-ink"
        />
      ))}
      <circle r="1.2" className="fill-ink" />
    </>
  );
}
