/*
 * GitHub activity for About (v3, R6; v5b: kept current; v8: the repository list is gone, user: "son
 * güncellenen depolar kısmını kaldır"). The contributions calendar is the page github.com draws a
 * profile's graph from. No token: public data about the site owner's own account. The home page
 * regenerates at most once a week (ISR, app/(tr)/page.tsx), so the grid stays current without a deploy.
 * If GitHub can't be reached it returns null and simply doesn't appear; a build never fails on it.
 */

export type Contributions = {
  total: number;
  /** weeks[week][weekday] = level 0–4, oldest week first */
  weeks: number[][];
};

const TIMEOUT_MS = 8000;
/** How long a fetched answer is reused: the page's own regeneration interval (a week) */
export const GITHUB_REVALIDATE = 604_800;

export async function getContributions(profileUrl: string): Promise<Contributions | null> {
  const user = new URL(profileUrl).pathname.split("/").filter(Boolean)[0];
  if (!user) return null;
  try {
    const response = await fetch(`https://github.com/users/${user}/contributions`, {
      next: { revalidate: GITHUB_REVALIDATE },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const html = await response.text();
    return parseContributions(html);
  } catch {
    return null;
  }
}

/** Pure parser, unit-tested: day cells carry "contribution-day-component-{weekday}-{week}" and a level. */
export function parseContributions(html: string): Contributions | null {
  const weeks: number[][] = [];
  const cell = /id="contribution-day-component-(\d+)-(\d+)"[^>]*?data-level="(\d)"/g;
  for (const match of html.matchAll(cell)) {
    const [, weekday, week, level] = match.map(Number) as [number, number, number, number];
    (weeks[week] ??= [])[weekday] = level;
  }
  const total = Number(
    /([\d,]+)\s+contributions?\s+in the last year/.exec(html)?.[1]?.replace(/,/g, ""),
  );
  if (!weeks.length || !Number.isFinite(total)) return null;
  return { total, weeks: Array.from(weeks, (days) => days ?? []) };
}
