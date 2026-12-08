import { toolSlug } from "@/components/about/tool-slug";

// Each tool's tile: its colour from the site's palette, near the brand's own where one is close, and the
// logo's colour that reads on it. Unknown names get the last skin, so a new tool still has a tile
const TILES: Record<string, { tile: string; logo: string }> = {
  Jira: { tile: "fill-cassette-midnight", logo: "text-on-cassette-midnight" },
  Figma: { tile: "fill-cassette-rose", logo: "text-on-cassette-rose" },
  Miro: { tile: "fill-cassette-mustard", logo: "text-on-cassette-mustard" },
  React: { tile: "fill-cassette-petrol", logo: "text-on-cassette-petrol" },
  "Next.js": { tile: "fill-ink", logo: "text-paper" },
  TypeScript: { tile: "fill-cassette-terracotta", logo: "text-on-cassette-terracotta" },
  Supabase: { tile: "fill-pine", logo: "text-paper" },
  Vercel: { tile: "fill-cassette-burgundy", logo: "text-on-cassette-burgundy" },
  Claude: { tile: "fill-cassette-olive", logo: "text-on-cassette-olive" },
};
const FALLBACK = { tile: "fill-cassette-petrol", logo: "text-on-cassette-petrol" };

// The logo's size, as a share of the cell's shorter side, and where logo and name sit in the cell
// (fourth round: the names are in the picture): both between the sockets cut into the top and bottom
// edges (puzzle.ts REACH), the logo above the middle, the name below it
const LOGO = 0.3;
const LOGO_AT = { x: 0.5, y: 0.38 } as const;
const NAME_AT = 0.7;

/**
 * The picture the tool pieces make together. v10 third round (user 2026-12-08: "araçlar kısmındaki
 * puzzle görselini hâlâ beğenmedim"; decision: a big logo mosaic): a poster of nine tiles, each a tool
 * in its own colour with its logo large on it, so every piece is that tool at a glance. What only
 * closes when the pieces meet: a paper frame round the whole poster, the paper gutters between the
 * tiles, and three faint rings centred on the middle tile that run across all nine.
 *
 * Drawn in real pixels from the puzzle's own sizes (the cells change width with the screen). The logos
 * are the same one-colour Simple Icons files as elsewhere, drawn as CSS masks inside a foreignObject, so
 * they take the tile's text colour; no SVG ids, because every piece draws the picture. Fourth round
 * (user: "araçların adı puzzle'ların içerisinde yer alsın"): each tile has its tool's name under the
 * logo, printed in the same colour; the pieces carry no tags.
 */
export function PuzzlePicture({
  width,
  height,
  tools,
}: {
  width: number;
  height: number;
  tools: readonly string[];
}) {
  const cell = { width: width / 3, height: height / 3 };
  const logo = Math.min(cell.width, cell.height) * LOGO;
  const centre = { x: width / 2, y: height / 2 };
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {/* The paper under it all shows as the frame and the gutters */}
      <rect className="pic-paper" x="-20" y="-20" width={width + 40} height={height + 40} />
      {tools.map((name, index) => {
        const skin = TILES[name] ?? FALLBACK;
        const x = (index % 3) * cell.width;
        const y = Math.floor(index / 3) * cell.height;
        return (
          <g key={name}>
            <rect
              className={skin.tile}
              x={x + 3}
              y={y + 3}
              width={cell.width - 6}
              height={cell.height - 6}
              rx="3"
            />
            <foreignObject
              x={x + cell.width * LOGO_AT.x - logo / 2}
              y={y + cell.height * LOGO_AT.y - logo / 2}
              width={logo}
              height={logo}
            >
              <span
                className={`tool-logo pic-logo ${skin.logo}`}
                style={{ ["--logo" as string]: `url(/tools/${toolSlug(name)}.svg)` }}
              />
            </foreignObject>
            <text
              x={x + cell.width / 2}
              y={y + cell.height * NAME_AT}
              textAnchor="middle"
              dominantBaseline="middle"
              className={`pic-name font-mono text-label font-bold ${skin.logo}`}
            >
              {name}
            </text>
          </g>
        );
      })}
      {[0.22, 0.4, 0.58].map((share) => (
        <circle
          key={share}
          className="pic-ring"
          cx={centre.x}
          cy={centre.y}
          r={Math.max(width, height) * share}
        />
      ))}
      {/* The frame: a paper border and a thin inner rule, with a corner mark at each corner */}
      <rect className="pic-frame" x="4" y="4" width={width - 8} height={height - 8} rx="4" />
      {[
        [10, 10, 1, 1],
        [width - 10, 10, -1, 1],
        [10, height - 10, 1, -1],
        [width - 10, height - 10, -1, -1],
      ].map(([x, y, dx, dy]) => (
        <path
          key={`${x}-${y}`}
          className="pic-corner"
          d={`M${x} ${y! + dy! * 10} V${y} H${x! + dx! * 10}`}
        />
      ))}
    </svg>
  );
}
