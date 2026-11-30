import { getContributions } from "@/lib/github";
import { fillTemplate } from "@/lib/hash-route";

type GithubActivityProps = {
  profileUrl: string;
  copy: { heading: string; summary: string };
  locale: "tr" | "en";
  /** The section's h3 style, so every heading in About matches */
  headingClass: string;
};

// The four shades step up in pine green (v4); a quiet day is the line colour
const LEVEL_OPACITY = [1, 0.35, 0.55, 0.8, 1];

/**
 * The last 30 days on GitHub, day by day (v3 year grid; v9, user: "son 30 günü göstersin gün gün"):
 * one square per day with its date under the first and the last, drawn at build time and refreshed
 * weekly with the page. The squares are a picture of the sentence above them, so they are hidden from
 * assistive tech and the sentence carries the number. With no data (GitHub unreachable at build),
 * nothing is rendered at all.
 */
export async function GithubActivity({
  profileUrl,
  copy,
  locale,
  headingClass,
}: GithubActivityProps) {
  const data = await getContributions(profileUrl);
  if (!data) return null;
  const short = new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const [first, last] = [data.days[0], data.days.at(-1)];

  return (
    <>
      <h3 className={headingClass}>
        <a
          href={profileUrl}
          lang="en"
          target="_blank"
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
      <div aria-hidden="true" className="mt-4 max-w-prose">
        <ol className="github-days grid grid-cols-10 gap-1 md:grid-cols-15">
          {data.days.map((day) => (
            <li
              key={day.date}
              className={day.level === 0 ? "github-day bg-line" : "github-day bg-pine"}
              style={day.level > 0 ? { opacity: LEVEL_OPACITY[day.level] } : undefined}
            />
          ))}
        </ol>
        {first && last && (
          <p className="mt-2 flex justify-between font-mono text-label text-ink-muted">
            <span>{short.format(new Date(first.date))}</span>
            <span>{short.format(new Date(last.date))}</span>
          </p>
        )}
      </div>
    </>
  );
}
