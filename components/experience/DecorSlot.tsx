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
  | "principles-painting"
  | "colophon-painting"
  | "contact-painting";

type ShelfName = "work-shelf" | "principles-shelf" | "about-shelf";

/**
 * A wooden shelf plank, one per section (v6; v5 had two); its objects arrive after idle and stand on it.
 */
export function RoomShelf({ name, className = "" }: { name: ShelfName; className?: string }) {
  return (
    <div
      data-decor-slot={name}
      aria-hidden="true"
      className={`room-shelf pointer-events-none ${className}`}
    />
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
