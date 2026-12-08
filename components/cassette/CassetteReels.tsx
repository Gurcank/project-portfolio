"use client";

import {
  useMotionValue,
  useReducedMotionConfig,
  useTransform,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";

import { REEL_HUB, REEL_PACK, ReelHub, TapeWindowGlass } from "@/components/cassette/CassetteShell";

type CassetteReelsProps = {
  /** 0 → all tape on the left reel, 1 → all on the right. Omitted: an unplayed tape. */
  progress?: MotionValue<number>;
  /** The tape is playing in the deck: the hubs turn on their own, slowly (cassette.css) */
  spinning?: boolean;
  className?: string;
};

// Three turns over a whole case study: enough to read as turning, slow enough not to whirl
const TURNS_PER_READ = 3;

/** The tape area is conserved, so a reel holding `share` of it has radius √(hub² + share·(pack² − hub²)). */
function packScale(share: number): number {
  return Math.sqrt(REEL_HUB ** 2 + share * (REEL_PACK ** 2 - REEL_HUB ** 2)) / REEL_PACK;
}

/**
 * The window of a tape: two reels behind smoked plastic, the brown tape passing from the left one to the
 * right one as you read. Decorative (reading progress is already the scroll position), so hidden from
 * assistive tech. Under reduced motion the hubs stop turning; the tape amounts still follow the scroll,
 * because they show where you are rather than move on their own.
 */
export function CassetteReels({ progress, spinning = false, className }: CassetteReelsProps) {
  const unplayed = useMotionValue(0);
  const played = progress ?? unplayed;
  // Follows MotionConfig, so D7's "pause motion" (reducedMotion="always") stops the reels too
  const reduceMotion = useReducedMotionConfig();

  const leftScale = useTransform(played, (share) => packScale(1 - share));
  const rightScale = useTransform(played, (share) => packScale(share));
  const rotate = useTransform(played, (share) => (reduceMotion ? 0 : share * 360 * TURNS_PER_READ));

  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 0 100 24" focusable="false" className="block w-full">
        <TapeWindowGlass />
        {[
          { cx: 30, scale: leftScale },
          { cx: 70, scale: rightScale },
        ].map(({ cx, scale }) => (
          <g key={cx} transform={`translate(${cx} 12)`}>
            <m.circle r={REEL_PACK} className="cassette-pack fill-tape" style={{ scale }} />
            <g className={spinning ? "reel-spin" : undefined}>
              <m.g style={{ rotate }}>
                <ReelHub />
              </m.g>
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
