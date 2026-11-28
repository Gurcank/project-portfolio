import { getContributions, getRecentRepos } from "@/lib/github";
import { fillTemplate } from "@/lib/hash-route";

type GithubActivityProps = {
  profileUrl: string;
  copy: { heading: string; summary: string; recent: string; updated: string };
  locale: "tr" | "en";
  /** The section's h3 style, so every heading in About matches */
  headingClass: string;
};

// One pixel per day; the four levels step up in pine green (v4), the empty days are the line colour
const LEVEL_OPACITY = [1, 0.35, 0.55, 0.8, 1];

/**
 * The last year on GitHub (v3, R6) as a pixel grid: 53 weeks × 7 days, drawn at build time. The grid is
 * a picture of the sentence beside it, so it is hidden from assistive tech and the sentence carries the
 * number. With no data (GitHub unreachable at build), nothing is rendered at all.
 */
export async function GithubActivity({
  profileUrl,
  copy,
  headingClass,
  locale,
}: GithubActivityProps) {
  const [data, repos] = await Promise.all([
    getContributions(profileUrl),
    getRecentRepos(profileUrl),
  ]);
  if (!data) return null;
  const date = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Istanbul",
  });
  const cells = data.weeks.flatMap((days, week) =>
    days.map((level, day) => ({ week, day, level })),
  );
  const empty = cells.filter((cell) => cell.level === 0);
  const active = cells.filter((cell) => cell.level > 0);
  const path = (list: typeof cells) =>
    list.map(({ week, day }) => `M${week * 2} ${day * 2}h1.6v1.6h-1.6z`).join("");

  return (
    <>
      <h3 className={headingClass}>
        <a
          href={profileUrl}
          lang="en"
          rel="noopener noreferrer"
          className="underline-offset-4 hover:underline"
        >
          {copy.heading}
          <span aria-hidden="true"> ↗</span>
        </a>
      </h3>
      <p className="mt-2 font-mono text-label tracking-wide text-ink-muted">
        {fillTemplate(copy.summary, { count: String(data.total) })}
      </p>
      <svg
        viewBox={`0 0 ${data.weeks.length * 2} 14`}
        aria-hidden="true"
        focusable="false"
        shapeRendering="crispEdges"
        className="mt-4 w-full max-w-prose"
      >
        <path d={path(empty)} className="fill-line" />
        {[1, 2, 3, 4].map((level) => (
          <path
            key={level}
            d={path(active.filter((cell) => cell.level === level))}
            className="fill-pine"
            fillOpacity={LEVEL_OPACITY[level]}
          />
        ))}
      </svg>
      {/* v5b: what I pushed most recently, straight from GitHub, refreshed weekly with the page */}
      {repos && repos.length > 0 && (
        <>
          <h4 className="mt-8 font-mono text-label tracking-wide text-ink-muted uppercase">
            {copy.recent}
          </h4>
          <ul className="mt-3 flex flex-col">
            {repos.map((repo) => (
              <li key={repo.name} className="flex flex-col gap-1 border-t border-line py-3">
                <a
                  href={repo.url}
                  lang="en"
                  rel="noopener noreferrer"
                  className="font-bold underline-offset-4 hover:underline"
                >
                  {repo.name}
                  <span aria-hidden="true"> ↗</span>
                </a>
                {repo.description && <span className="text-small">{repo.description}</span>}
                <span className="font-mono text-label tracking-wide text-ink-muted">
                  {[
                    repo.language,
                    fillTemplate(copy.updated, { date: date.format(new Date(repo.pushedAt)) }),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
