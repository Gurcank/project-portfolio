/*
 * Cross-file content rules a single schema can't see (ARCHITECTURE §3). velite.config.ts calls them in
 * prepare; throwing stops the build, so the live site stays on the previous version.
 */
import { findTarget, parseStory, storyChipSlugs } from "./story";

/**
 * Chips point at tapes, and each margin note at a phrase of the story: a broken one fails the build
 * (ROADMAP D4 acceptance). v10 fourth round: notes are bound to a phrase (target), not a chip.
 */
export function checkAboutLinks(
  copies: { locale: string; about: { story: string; notes: { target: string }[] } }[],
  projectList: { slug: string; respectful: boolean }[],
) {
  const problems: string[] = [];
  const known = new Set(projectList.map((p) => p.slug));
  const respectful = new Set(projectList.filter((p) => p.respectful).map((p) => p.slug));
  for (const { locale, about } of copies) {
    const chips = storyChipSlugs(about.story);
    for (const slug of chips) {
      if (!known.has(slug)) problems.push(`site/${locale}.yaml: chip #${slug} is not a tape`);
    }
    const segments = parseStory(about.story);
    for (const { target } of about.notes) {
      const found = findTarget(segments, target);
      if (!found) {
        problems.push(`site/${locale}.yaml: note target "${target}" is not in the story's text`);
        continue;
      }
      // SPEC §6: no margin notes on ATAMap, not even on the words that lead into its chip
      const next = segments[found.segment + 1];
      if (next?.kind === "chip" && respectful.has(next.slug)) {
        problems.push(`site/${locale}.yaml: no margin note on ${next.slug}`);
      }
    }
  }
  if (problems.length > 0) throw new Error(`content/site:\n  ${problems.join("\n  ")}`);
}

export function checkPrinciples(list: { order: number; project: string }[]) {
  const orders = list.map((principle) => principle.order);
  // v3: the user's own list (nine as of 2026-11-28). Bounded so the section stays one scannable list
  if (list.length < 3 || list.length > 9)
    throw new Error(`content/principles.yaml: expected 3–9, found ${list.length}`);
  if (new Set(orders).size !== orders.length) {
    throw new Error("content/principles.yaml: duplicate order");
  }
}

/**
 * SPEC §14.5: every image and font the site shows is credited. A portrait without a matching photo
 * credit, a font without an entry, or a kind of credit with no group label in either language fails.
 */
export function checkCredits({
  credits,
  site,
  portraitSource,
  fonts,
}: {
  credits: { kind: string; name: string; source: string }[];
  site: { locale: string; credits: { groups: Partial<Record<string, string>> } }[];
  portraitSource?: string;
  fonts: string[];
}) {
  const problems: string[] = [];
  if (portraitSource && !credits.some((c) => c.kind === "photo" && c.source === portraitSource)) {
    problems.push(`credits.yaml: no photo credit for the portrait (${portraitSource})`);
  }
  for (const font of fonts) {
    if (!credits.some((c) => c.kind === "font" && c.name === font)) {
      problems.push(`credits.yaml: font "${font}" has no credit`);
    }
  }
  for (const kind of new Set(credits.map((c) => c.kind))) {
    for (const { locale, credits: copy } of site) {
      if (!copy.groups[kind])
        problems.push(`site/${locale}.yaml: no label for credit group "${kind}"`);
    }
  }
  if (problems.length > 0) throw new Error(`content/credits:\n  ${problems.join("\n  ")}`);
}
