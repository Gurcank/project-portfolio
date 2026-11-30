/*
 * GitHub activity for About (v3, R6; v5b: kept current; v8: the repository list is gone, user: "son
 * güncellenen depolar kısmını kaldır"). The contributions calendar is the page github.com draws a
 * profile's graph from. No token: public data about the site owner's own account. The home page
 * regenerates at most once a week (ISR, app/(tr)/page.tsx), so the grid stays current without a deploy.
 * If GitHub can't be reached it returns null and simply doesn't appear; a build never fails on it.
 */

export type ContributionDay = {
  /** ISO date, as GitHub writes it */
  date: string;
  count: number;
  /** GitHub's shade, 0–4 */
  level: number;
};

export type Contributions = {
  /** v9: the last 30 days, oldest first (user: "son 30 günü göstersin, gün gün") */
  days: ContributionDay[];
  /** Contributions in those 30 days */
  total: number;
};

const DAYS_SHOWN = 30;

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

/**
 * Pure parser, unit-tested. Each day is a cell with its date, an id and a shade; its count is in the
 * tooltip that points at that id ("3 contributions on …", "No contributions on …"). Keeps the latest
 * 30 days.
 */
export function parseContributions(html: string): Contributions | null {
  const attribute = (tag: string, name: string) =>
    new RegExp(`\\s${name}="([^"]*)"`).exec(tag)?.[1];
  const counts = new Map<string, number>();
  for (const [, id, amount] of html.matchAll(
    /<tool-tip[^>]*\sfor="(contribution-day-component-\d+-\d+)"[^>]*>\s*(No|[\d,]+)\s+contributions?/g,
  )) {
    if (id && amount) counts.set(id, amount === "No" ? 0 : Number(amount.replace(/,/g, "")));
  }
  const days: ContributionDay[] = [];
  // Every table cell; the calendar days are the ones with a date and a day id
  for (const [tag] of html.matchAll(/<td\s[^>]*>/g)) {
    const date = attribute(tag, "data-date");
    const id = attribute(tag, "id");
    const level = Number(attribute(tag, "data-level"));
    if (!date || !id?.startsWith("contribution-day-component") || !Number.isFinite(level)) continue;
    days.push({ date, level, count: counts.get(id) ?? 0 });
  }
  if (!days.length || counts.size === 0) return null;
  const latest = days.sort((a, b) => a.date.localeCompare(b.date)).slice(-DAYS_SHOWN);
  return { days: latest, total: latest.reduce((sum, day) => sum + day.count, 0) };
}
