import type { ReactNode } from "react";

// Velvet folds across one curtain, uneven the way real cloth hangs: [offset, tone]
const FOLDS = [
  [0, "deep"],
  [0.05, "mid"],
  [0.09, "lit"],
  [0.14, "mid"],
  [0.2, "deep"],
  [0.27, "mid"],
  [0.31, "lit"],
  [0.36, "mid"],
  [0.44, "deep"],
  [0.5, "mid"],
  [0.57, "lit"],
  [0.61, "mid"],
  [0.67, "deep"],
  [0.74, "mid"],
  [0.8, "lit"],
  [0.86, "mid"],
  [0.93, "deep"],
  [1, "mid"],
] as const;

// The valance: four swags hanging between the band's fixings, x of each swag's left end
const SWAGS = [0, 100, 200, 300] as const;

/** One velvet curtain, drawn for the left side; the right one is the same drawing mirrored inside its box. */
function Curtain({ id, side }: { id: string; side: "left" | "right" }) {
  // Wide at the top, drawn in to the tie-back two-thirds of the way down, then falling loose
  const shape = "M0 0 H100 C97 80 78 190 48 250 C60 300 70 355 76 400 H0 Z";
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 400"
      preserveAspectRatio="none"
      className={`cinema-curtain cinema-curtain-${side}`}
    >
      <defs>
        <linearGradient id={`${id}-folds`} x1="0" x2="1" y1="0" y2="0">
          {FOLDS.map(([offset, tone]) => (
            <stop key={offset} offset={offset} className={`velvet-${tone}`} />
          ))}
        </linearGradient>
        {/* Shadow under the valance and towards the floor, a little light through the middle */}
        <linearGradient id={`${id}-shade`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="velvet-shadow" stopOpacity="0.55" />
          <stop offset="0.25" className="velvet-shadow" stopOpacity="0" />
          <stop offset="0.75" className="velvet-shadow" stopOpacity="0" />
          <stop offset="1" className="velvet-shadow" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <g transform={side === "right" ? "matrix(-1 0 0 1 100 0)" : undefined}>
        <path d={shape} fill={`url(#${id}-folds)`} />
        <path d={shape} fill={`url(#${id}-shade)`} />
        {/* The gold tie-back: a cord around the gathered cloth, a knot and a tassel at the end */}
        <path className="cinema-cord" d="M0 236 C14 248 32 256 50 250" />
        <rect className="cinema-tassel" x="46" y="248" width="8" height="7" rx="2" />
        <path className="cinema-tassel" d="M47 255 H53 L57 278 H43 Z" />
        <path className="cinema-fringe" d="M43 277 H57" />
      </g>
    </svg>
  );
}

/** The valance across the top: a band with four swags, tails between them and a gold fringe. */
function Valance({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 400 64"
      preserveAspectRatio="none"
      className="cinema-valance"
    >
      <defs>
        <linearGradient id={`${id}-swag`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="velvet-deep" />
          <stop offset="0.45" className="velvet-lit" />
          <stop offset="1" className="velvet-deep" />
        </linearGradient>
      </defs>
      <rect className="cinema-band" width="400" height="12" />
      {SWAGS.map((x) => (
        <g key={x}>
          <path d={`M${x} 8 L${x + 100} 8 Q${x + 50} 72 ${x} 8 Z`} fill={`url(#${id}-swag)`} />
          {/* Folds running along the swag */}
          <path className="cinema-swag-fold" d={`M${x + 8} 12 Q${x + 50} 52 ${x + 92} 12`} />
          <path className="cinema-swag-fold" d={`M${x + 16} 12 Q${x + 50} 36 ${x + 84} 12`} />
          <path className="cinema-fringe" d={`M${x} 8 Q${x + 50} 72 ${x + 100} 8`} />
        </g>
      ))}
      {[0, 100, 200, 300, 400].map((x) => (
        <path
          key={x}
          className="cinema-tail"
          d={`M${x - 7} 6 H${x + 7} L${x + 4} 46 H${x - 4} Z`}
        />
      ))}
    </svg>
  );
}

type CinemaProps = {
  slug: string;
  /** The video, in its screen */
  children: ReactNode;
  /** The visible caption, on the ticket */
  caption: string;
};

/*
 * The loop plays in a small picture house (v8 theme; v9 curtains; v10, user 2026-12-07: "sinema daha
 * gerçekçi olsun"). A gilded proscenium frames a dark hall; a velvet valance hangs in swags with a gold
 * fringe; two curtains with uneven folds are drawn back to gold tie-backs with tassels; a projector's
 * beam rises from behind the seats to the screen; a row of seat backs sits in silhouette along the
 * bottom. The curtains open as the screen comes into view (scroll-linked, overlay.css), already open with
 * reduced or paused motion. All of it is decor; the video and its caption are the content.
 */
export function Cinema({ slug, children, caption }: CinemaProps) {
  const id = `${slug}-cinema`;
  return (
    <figure className="cinema flex flex-col items-center gap-4">
      <span aria-hidden="true" className="cinema-beam" />
      <div className="cinema-screen w-full">{children}</div>
      <figcaption id={`${slug}-video-caption`} className="cinema-ticket font-mono text-label">
        <span aria-hidden="true" className="cinema-ticket-stub">
          ▶
        </span>
        <span>{caption}</span>
      </figcaption>
      <Curtain id={`${id}-left`} side="left" />
      <Curtain id={`${id}-right`} side="right" />
      <Valance id={id} />
      <span aria-hidden="true" className="cinema-stage" />
      <span aria-hidden="true" className="cinema-seats" />
    </figure>
  );
}
