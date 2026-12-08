import type { ReactNode } from "react";

// The tools in the order the content lists them (content/site: tools.items), one per cell, three a row
type ToolName =
  "Jira" | "Figma" | "Miro" | "React" | "Next.js" | "TypeScript" | "Supabase" | "Vercel" | "Claude";

// Each object is drawn in its own 58 × 38 box, in picture pixels, from the box's top left, then shown a
// little smaller so it sits under the name tag rather than behind it
const OBJECT = { width: 58, height: 38 } as const;
const OBJECT_SCALE = 0.86;

/** Jira: a kanban sheet, three columns of cards moving left to right. */
function Kanban() {
  return (
    <>
      <rect className="pic-paper" x="2" y="2" width="54" height="34" rx="1.5" />
      {[19, 37].map((x) => (
        <rect key={x} className="pic-rule" x={x} y="5" width="0.75" height="28" />
      ))}
      {[
        [5, 6, "fill-cassette-midnight"],
        [5, 14, "fill-cassette-midnight"],
        [5, 22, "fill-sky-day"],
        [23, 6, "fill-cassette-petrol"],
        [23, 14, "fill-sky-day"],
        [41, 6, "fill-cassette-olive"],
      ].map(([x, y, tone]) => (
        <rect key={`${x}-${y}`} className={String(tone)} x={x} y={y} width="11" height="6" rx="1" />
      ))}
    </>
  );
}

/** Figma: an open sketchbook with three shapes on it and a pen lying across. */
function Sketchbook() {
  return (
    <>
      <rect className="pic-paper" x="1" y="3" width="56" height="32" rx="1.5" />
      <rect className="pic-rule" x="28.6" y="3" width="0.8" height="32" />
      <circle className="fill-cassette-rose" cx="12" cy="14" r="5" />
      <rect className="fill-cassette-olive" x="17" y="20" width="8" height="8" />
      <path className="fill-cassette-mustard" d="M35 26 L41 14 L47 26 Z" />
      <path className="pic-pen" d="M8 34 L52 6" />
      <path className="pic-pen-tip" d="M52 6 L55 4" />
    </>
  );
}

/** Miro: a small whiteboard with sticky notes and an arrow drawn between them. */
function Whiteboard() {
  return (
    <>
      <rect className="pic-frame" x="1" y="1" width="56" height="36" rx="1.5" />
      <rect className="pic-board" x="3" y="3" width="52" height="32" rx="1" />
      {[
        [7, 7],
        [17, 9],
        [36, 6],
        [42, 20],
      ].map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          className="fill-cassette-mustard"
          x={x}
          y={y}
          width="8"
          height="8"
        />
      ))}
      <path className="pic-marker" d="M17 24 C24 30 32 28 39 24" />
      <path className="pic-marker" d="M36 21 L39 24 L35 26" />
    </>
  );
}

/** React: a round desk lamp from above, its shade drawn as the atom: three orbits round a bright core. */
function AtomLamp() {
  return (
    <>
      <circle className="pic-glow" cx="29" cy="19" r="18" />
      <circle className="pic-shade" cx="29" cy="19" r="11" />
      {[0, 60, 120].map((angle) => (
        <ellipse
          key={angle}
          className="pic-orbit"
          cx="29"
          cy="19"
          rx="10"
          ry="3.6"
          transform={`rotate(${angle} 29 19)`}
        />
      ))}
      <circle className="fill-cassette-petrol" cx="29" cy="19" r="2" />
    </>
  );
}

/** Next.js: a tablet lying flat, its black screen showing the round N mark. */
function Tablet() {
  return (
    <>
      <rect className="fill-ink" x="6" y="1" width="46" height="36" rx="3" />
      <rect className="pic-screen" x="9" y="4" width="40" height="30" rx="1" />
      <circle className="pic-mark-ring" cx="29" cy="19" r="8" />
      <path className="pic-mark-stroke" d="M25.5 23.5 V14.5 L32.5 24 M32.5 14.5 V20" />
    </>
  );
}

/** TypeScript: a blue handbook lying on the desk, TS on its cover, the page edges showing. */
function Handbook() {
  return (
    <>
      <rect className="pic-paper" x="14" y="3" width="36" height="34" rx="1" />
      <rect className="fill-cassette-midnight" x="10" y="1" width="36" height="34" rx="1.5" />
      <rect className="pic-spine" x="10" y="1" width="3" height="34" />
      <path
        className="pic-mark-stroke"
        d="M26 22 H34 M30 22 V32 M44 22.5 H39.5 C37 22.5 37 27 39.5 27 H40.5 C43 27 43 31.5 40.5 31.5 H36.5"
      />
    </>
  );
}

/** Supabase: a database drum, green, with the lightning bolt on its side. */
function Database() {
  return (
    <>
      <path className="fill-pine" d="M14 8 V30 C14 36 44 36 44 30 V8 Z" />
      <ellipse className="pic-db-top" cx="29" cy="8" rx="15" ry="5" />
      <path className="pic-db-band" d="M14 16 C14 21 44 21 44 16 M14 23 C14 28 44 28 44 23" />
      <path className="pic-bolt" d="M31 15 L24 25 H29 L27 33 L34 22 H29 Z" />
    </>
  );
}

/** Vercel: a black triangle paperweight, one face catching the light. */
function Paperweight() {
  return (
    <>
      <ellipse className="pic-shadow" cx="30" cy="34" rx="20" ry="3" />
      <path className="fill-ink" d="M29 4 L50 34 H8 Z" />
      <path className="pic-facet" d="M29 4 L29 34 H8 Z" />
    </>
  );
}

/** Claude: a terminal window open on a card, the orange burst on its prompt. */
function Terminal() {
  return (
    <>
      <rect className="pic-terminal" x="2" y="2" width="54" height="34" rx="2" />
      <rect className="pic-titlebar" x="2" y="2" width="54" height="5" rx="2" />
      <circle className="fill-cassette-rose" cx="6" cy="4.5" r="1" />
      <circle className="fill-cassette-mustard" cx="9.5" cy="4.5" r="1" />
      <circle className="fill-cassette-olive" cx="13" cy="4.5" r="1" />
      <path
        className="pic-burst"
        d="M12 18 V28 M7 23 H17 M8.5 19.5 L15.5 26.5 M15.5 19.5 L8.5 26.5"
      />
      {[
        [21, 13, 22],
        [21, 18, 30],
        [21, 23, 18],
        [21, 28, 26],
      ].map(([x, y, w]) => (
        <rect key={y} className="pic-line" x={x} y={y} width={w} height="1.6" />
      ))}
    </>
  );
}

const OBJECTS: Record<ToolName, () => ReactNode> = {
  Jira: Kanban,
  Figma: Sketchbook,
  Miro: Whiteboard,
  React: AtomLamp,
  "Next.js": Tablet,
  TypeScript: Handbook,
  Supabase: Database,
  Vercel: Paperweight,
  Claude: Terminal,
};

/**
 * The picture the tool pieces make together (v10, second round 2026-12-08, user: "her parça bir araç
 * görseli olsun, birleşince yeni bir görsel oluştursunlar"; decision: tools as objects). A work desk seen
 * from above: one wooden top with its grain and a felt mat across the middle, and on it one object for
 * each tool, in its cell, so every piece is that tool and together they are the desk I work at. Jira is
 * a kanban sheet, Figma a sketchbook, Miro a whiteboard, React the lamp, Next.js the tablet, TypeScript
 * a handbook, Supabase the database drum, Vercel the paperweight, Claude the terminal. A cable from the
 * tablet to the database runs over two pieces, as the mat does over five, so the picture only closes when
 * they meet.
 *
 * Drawn in real pixels from the puzzle's own sizes: the cells change width with the screen, the objects
 * keep their shape and stay in the lower right of their cell, clear of the name tag in the top left.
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
  const place = (index: number) => ({
    x: (index % 3) * cell.width + cell.width - OBJECT.width * OBJECT_SCALE - 4,
    y: Math.floor(index / 3) * cell.height + cell.height - OBJECT.height * OBJECT_SCALE - 2,
  });
  const tablet = place(4);
  const database = place(6);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <rect className="pic-desk" x="-20" y="-20" width={width + 40} height={height + 40} />
      {Array.from({ length: Math.ceil(height / 7) + 4 }, (_, row) => (
        <rect
          key={row}
          className="pic-grain"
          x="-20"
          y={row * 7 - 10 + (row % 3)}
          width={width + 40}
          height="0.75"
        />
      ))}
      <rect
        className="pic-mat"
        x={cell.width * 0.4}
        y={cell.height * 0.8}
        width={cell.width * 2.3}
        height={cell.height * 1.5}
        rx="6"
      />
      <path
        className="pic-cable"
        d={`M${tablet.x + 8} ${tablet.y + 34} C${tablet.x - 20} ${tablet.y + 60}, ${database.x + 60} ${database.y - 10}, ${database.x + 30} ${database.y + 6}`}
      />
      {tools.map((name, index) => {
        const Draw = OBJECTS[name as ToolName];
        if (!Draw) return null;
        const at = place(index);
        return (
          <g key={name} transform={`translate(${at.x} ${at.y}) scale(${OBJECT_SCALE})`}>
            <Draw />
          </g>
        );
      })}
    </svg>
  );
}
