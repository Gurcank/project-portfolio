import "@/components/experience/room.css";

/*
 * An empty, invisible spot in a section's gutter where the room decor (D8) lands once it loads.
 * Server-rendered, so the position comes from the section's own layout; below xl it doesn't display.
 */
// Right gutters only (v3): the left gutter is the walker's trail (Mascot)
// v5b adds more spots so the place stamps can be scattered down the page, one per spot
export type DecorSlotName =
  | "hero-right"
  | "work-right"
  | "principles-top-right"
  | "principles-right"
  | "about-right"
  | "about-low-right"
  | "colophon-right"
  | "colophon-low-right"
  | "contact-right";

type DecorSlotProps = {
  name: DecorSlotName;
  side: "left" | "right";
  /** Where in the section the decor sits */
  at?: "top" | "middle" | "bottom";
};

export function DecorSlot({ name, side, at = "top" }: DecorSlotProps) {
  return (
    <div
      data-decor-slot={name}
      aria-hidden="true"
      className={`pointer-events-none absolute hidden w-(--gutter) justify-center xl:flex ${
        side === "left" ? "left-0" : "right-0"
      } ${at === "top" ? "top-32" : at === "middle" ? "top-1/2" : "bottom-32"}`}
    />
  );
}

/* ── The room (v3): shelves and frames inside the content, from lg ─────────── */

export type RoomSlotName =
  | "seam-scene"
  | "work-shelf"
  | "principles-shelf"
  | "about-shelf"
  | "work-shelf-top"
  | "principles-shelf-top"
  | "about-shelf-top"
  | "principles-painting"
  | "colophon-painting"
  | "contact-painting";

type ShelfName = "work-shelf" | "principles-shelf" | "about-shelf";

/**
 * A wall unit of two wooden planks (v5: bigger shelves, more on them); the objects arrive after idle and
 * stand on the planks. The lower plank keeps the v3 slot name, the upper one adds "-top".
 */
export function RoomShelf({ name, className = "" }: { name: ShelfName; className?: string }) {
  return (
    <div aria-hidden="true" className={`room-unit pointer-events-none ${className}`}>
      <div data-decor-slot={`${name}-top`} aria-hidden="true" className="room-shelf" />
      <div data-decor-slot={name} aria-hidden="true" className="room-shelf" />
    </div>
  );
}

/** Where a painting hangs. Positioned by the section, so it can never land on the text. */
export function RoomFrame({ name, className = "" }: { name: RoomSlotName; className?: string }) {
  return (
    <div
      data-decor-slot={name}
      aria-hidden="true"
      className={`room-frame pointer-events-none ${className}`}
    />
  );
}
