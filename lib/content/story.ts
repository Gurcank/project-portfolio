/*
 * The About story is plain text with project chips written as Markdown links to a tape's hash:
 * "…a map for Erasmus cities [ErasmusMap](#erasmusmap), …" (ARCHITECTURE §3). Parsed here so the
 * build (velite.config.ts) and the page read the same structure.
 */

export type StorySegment =
  { kind: "text"; text: string } | { kind: "chip"; label: string; slug: string };

const CHIP = /\[([^\]]+)\]\(#([a-z0-9-]+)\)/g;

export function parseStory(story: string): StorySegment[] {
  const segments: StorySegment[] = [];
  let cursor = 0;
  for (const match of story.matchAll(CHIP)) {
    const [whole, label = "", slug = ""] = match;
    if (match.index > cursor)
      segments.push({ kind: "text", text: story.slice(cursor, match.index) });
    segments.push({ kind: "chip", label, slug });
    cursor = match.index + whole.length;
  }
  if (cursor < story.length) segments.push({ kind: "text", text: story.slice(cursor) });
  return segments;
}

/** The story as a reader sees it: chip labels in place, link syntax gone (used for word budgets). */
export function storyPlainText(story: string): string {
  return parseStory(story)
    .map((segment) => (segment.kind === "chip" ? segment.label : segment.text))
    .join("");
}

/** Slugs the story links to, in order. */
export function storyChipSlugs(story: string): string[] {
  return parseStory(story).flatMap((segment) => (segment.kind === "chip" ? [segment.slug] : []));
}

/**
 * Link-like text the chip pattern didn't match ("[ErasmusMap](erasmusmap)", "[Label]") would render as
 * raw brackets on the page; the build treats it as a broken chip.
 */
export function hasMalformedChip(story: string): boolean {
  return /[[\]]/.test(story.replace(CHIP, ""));
}

/** A margin note bound to a phrase of the story (v10 fourth round). */
export type StoryNote = { target: string; text: string };

/** The story as the page lays it out: text and chips, each note's phrase, and each note in its place. */
export type StoryItem =
  | StorySegment
  | { kind: "target"; text: string; order: number }
  | { kind: "note"; text: string; order: number };

/** Where a phrase is: the first text segment holding it and where it starts there. */
export function findTarget(
  segments: StorySegment[],
  target: string,
): { segment: number; start: number } | null {
  for (const [index, segment] of segments.entries()) {
    if (segment.kind !== "text") continue;
    const start = segment.text.indexOf(target);
    if (start >= 0) return { segment: index, start };
  }
  return null;
}

const SENTENCE_END = /[.!?]/;
const TRAILING = /^[,.;:!?]+/;

/**
 * Where a note goes once its phrase is found: after the next chip if one comes before the sentence
 * ends (with the punctuation that follows the chip, so a comma never starts the next line on a phone),
 * otherwise after the sentence's last mark. Returned as a text segment and the characters to keep
 * before the note, or as a chip to follow when no text comes after it.
 */
function notePlace(
  segments: StorySegment[],
  at: { segment: number; start: number },
  length: number,
): { segment: number; offset: number } | { afterChip: number } {
  const own = segments[at.segment] as { kind: "text"; text: string };
  const rest = own.text.slice(at.start + length);
  const end = SENTENCE_END.exec(rest);
  if (end) return { segment: at.segment, offset: at.start + length + end.index + 1 };
  const next = segments[at.segment + 1];
  if (next?.kind !== "chip") return { segment: at.segment, offset: own.text.length };
  const after = segments[at.segment + 2];
  if (after?.kind !== "text") return { afterChip: at.segment + 1 };
  return { segment: at.segment + 2, offset: TRAILING.exec(after.text)?.[0].length ?? 0 };
}

/**
 * Lays the notes into the story: each note's phrase becomes its own piece (the arrow's target), and
 * the note follows the clause it is about (notePlace). Notes whose phrase isn't in the story are
 * dropped here; the build rejects them before that (checkAboutLinks).
 */
export function layoutStory(story: string, notes: readonly StoryNote[]): StoryItem[] {
  const segments = parseStory(story);
  // Per text segment: where targets start and end, and where notes go
  type Cut = { at: number; rank: number; item: StoryItem | "close"; order: number };
  const cuts = new Map<number, Cut[]>();
  const afterChip = new Map<number, StoryItem[]>();
  const add = (segment: number, cut: Cut) => cuts.set(segment, [...(cuts.get(segment) ?? []), cut]);

  notes.forEach((note, order) => {
    const found = findTarget(segments, note.target);
    if (!found) return;
    add(found.segment, {
      at: found.start,
      rank: 1,
      item: { kind: "target", text: note.target, order },
      order,
    });
    add(found.segment, { at: found.start + note.target.length, rank: 0, item: "close", order });
    const place = notePlace(segments, found, note.target.length);
    const item: StoryItem = { kind: "note", text: note.text, order };
    if ("afterChip" in place)
      afterChip.set(place.afterChip, [...(afterChip.get(place.afterChip) ?? []), item]);
    else add(place.segment, { at: place.offset, rank: 2, item, order });
  });

  const items: StoryItem[] = [];
  segments.forEach((segment, index) => {
    if (segment.kind === "chip") {
      items.push(segment, ...(afterChip.get(index) ?? []));
      return;
    }
    const list = (cuts.get(index) ?? []).sort(
      (a, b) => a.at - b.at || a.rank - b.rank || a.order - b.order,
    );
    let cursor = 0;
    let open: { text: string } | null = null;
    for (const cut of list) {
      if (cut.item === "close") {
        cursor = cut.at;
        open = null;
        continue;
      }
      if (cut.item.kind === "target") {
        if (cut.at > cursor) items.push({ kind: "text", text: segment.text.slice(cursor, cut.at) });
        items.push(cut.item);
        open = cut.item;
        cursor = cut.at;
        continue;
      }
      // A note: never inside its own phrase (notePlace puts it after the phrase)
      if (!open && cut.at > cursor) {
        items.push({ kind: "text", text: segment.text.slice(cursor, cut.at) });
        cursor = cut.at;
      }
      items.push(cut.item);
    }
    if (cursor < segment.text.length)
      items.push({ kind: "text", text: segment.text.slice(cursor) });
  });
  return items;
}
