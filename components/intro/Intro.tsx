import "@/components/intro/intro.css";

import {
  CassetteShell,
  REEL_HUB,
  REEL_PACK,
  ReelHub,
  TAPE_WINDOW,
  TapeWindowGlass,
} from "@/components/cassette/CassetteShell";

/*
 * The scene in its own units (viewBox 0 -8 200 124; intro.css works out where the tape's window lands
 * on screen from the same numbers). The deck stands at the bottom; the room above it is where the tape
 * comes in from.
 */
const WELL = { x: 30, y: 40, width: 88, height: 60 };
// The tape at 80 % sits in the well with an even margin
const TAPE = { x: 34, y: 44.4, width: 80, height: 51.2 };
const METERS = [126, 151] as const;
const KEYS = [
  { x: 126, icon: "M129 83 L125.6 85 L129 87 Z M132.4 83 L129 85 L132.4 87 Z" },
  { x: 138, icon: "M141.4 82.6 L146.4 85 L141.4 87.4 Z", play: true },
  { x: 150, icon: "M153 83 L156.4 85 L153 87 Z M156.4 83 L159.8 85 L156.4 87 Z" },
  { x: 162, icon: "M165 83 H169 V87 H165 Z" },
] as const;

/** The deck's VU meter: a cream face, its scale arc and a needle that swings once the tape plays */
function Meter({ x, late }: { x: number; late: boolean }) {
  return (
    <g>
      <rect x={x} y="40" width="21" height="16" rx="1" className="fill-paper" />
      <path
        d={`M${x + 3} 50 Q${x + 10.5} 42 ${x + 18} 50`}
        fill="none"
        strokeWidth="0.6"
        className="stroke-ink/50"
      />
      <path
        d={`M${x + 15.5} 46.6 Q${x + 17} 48 ${x + 18} 50`}
        fill="none"
        strokeWidth="1"
        className="stroke-cassette-terracotta"
      />
      <rect
        x={x + 10.2}
        y="44"
        width="0.6"
        height="10"
        className={`intro-needle fill-ink ${late ? "intro-needle-late" : ""}`}
      />
      <circle cx={x + 10.5} cy="54" r="1.2" className="fill-ink" />
    </g>
  );
}

/** The tape: the site's own cassette (CassetteShell), petrol, with a scribble for a label and its reels */
function Tape() {
  return (
    <CassetteShell color="petrol" {...TAPE}>
      {/* The label's coloured strip and a pen scribble where the title would go: the intro has no
          words (v10 second round, user: "yabancı biri anlamaz, yazı olmasın") */}
      <rect x="7" y="5" width="86" height="2.6" className="fill-cassette-mustard" />
      <path
        d="M14 14 c3 -4 5 4 8 0 s5 -4 8 0 s4 3 7 -1 s5 -3 8 1 s4 2 6 -1 s4 -2 6 1"
        fill="none"
        strokeWidth="1"
        strokeLinecap="round"
        className="stroke-ink"
      />
      <svg viewBox="0 0 100 24" {...TAPE_WINDOW}>
        <TapeWindowGlass />
        {/* An unplayed tape: all of it on the left reel */}
        {[
          { cx: 30, r: REEL_PACK },
          { cx: 70, r: REEL_HUB + 0.8 },
        ].map(({ cx, r }) => (
          <g key={cx} transform={`translate(${cx} 12)`}>
            <circle r={r} className="fill-tape" />
            <g className="intro-hub">
              <ReelHub />
            </g>
          </g>
        ))}
      </svg>
    </CassetteShell>
  );
}

/** "Click or press a key to skip", drawn: a pointer and the skip-forward sign (the intro has no words) */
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
 * The once-per-session opening (SPEC §8, D10). v11 (user 2026-12-08: the old night room was dark, small
 * and hard to follow, and the site appeared out of nowhere after it): one deck on the hero's own morning
 * paper. The site's cassette slides in and drops into the well, the door shuts, play goes down, the
 * reels turn and the needles swing; then the tape's window opens out over the whole screen and the page
 * is underneath it, as if you went in through the tape. About 3 s; any click, tap or key ends it.
 * Decor: hidden from assistive tech, nothing in it can take focus.
 */
export function Intro() {
  return (
    <div
      aria-hidden="true"
      className="intro fixed inset-0 z-(--z-cursor) items-center justify-center bg-time-morning"
    >
      <svg viewBox="0 -8 200 124" focusable="false" className="intro-scene">
        {/* A soft shadow on the desk, so the deck stands on something */}
        <ellipse cx="100" cy="112" rx="88" ry="3" className="fill-ink/10" />
        <rect x="30" y="106" width="12" height="5" rx="1" className="fill-ink" />
        <rect x="158" y="106" width="12" height="5" rx="1" className="fill-ink" />
        <rect x="20" y="30" width="160" height="78" rx="4" className="fill-ink" />
        <rect x="20" y="30" width="160" height="5" rx="2" className="fill-paper/10" />
        <rect {...WELL} rx="2" className="fill-time-night" />

        <g className="intro-tape-drop">
          <g className="intro-tape-slide">
            <Tape />
          </g>
        </g>

        {/* The well's smoked door: it lies folded open until the tape is in, then swings shut */}
        <g className="intro-door">
          <rect {...WELL} rx="2" strokeWidth="0.8" className="fill-paper/10 stroke-paper/40" />
          <path d="M40 98 L58 42 H66 L48 98 Z" className="fill-paper/10" />
        </g>

        {METERS.map((x, index) => (
          <Meter key={x} x={x} late={index === 1} />
        ))}
        {/* The speaker grille under the meters */}
        {[62, 65, 68, 71, 74].map((y) => (
          <path key={y} d={`M126 ${y} H160`} strokeWidth="1" className="stroke-paper/15" />
        ))}
        {/* The play light: off, then lit once with a soft glow around it */}
        <circle cx="167" cy="68" r="2" className="fill-paper/20" />
        <g className="intro-light">
          <circle cx="167" cy="68" r="4" className="fill-cassette-mustard/40" />
          <circle cx="167" cy="68" r="2" className="fill-cassette-mustard" />
        </g>

        {KEYS.map((key) => (
          <g key={key.x} className={"play" in key ? "intro-play" : undefined}>
            <rect x={key.x} y="80" width="10" height="10" rx="1" className="fill-paper/85" />
            <path d={key.icon} className="fill-ink" />
          </g>
        ))}
      </svg>
      <div className="absolute inset-x-0 bottom-12 flex justify-center">
        <SkipHint />
      </div>
    </div>
  );
}
