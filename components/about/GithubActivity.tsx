import { getContributions } from "@/lib/github";
import { fillTemplate } from "@/lib/hash-route";

type GithubActivityProps = {
  profileUrl: string;
  copy: { heading: string; summary: string };
  locale: "tr" | "en";
  /** The section's h3 style, so every heading in About matches */
  headingClass: string;
};

// 1 January 2024 was a Monday: the calendar's columns run Monday to Sunday, as Turkish and British
// calendars do
const MONDAY = Date.UTC(2024, 0, 1);
const DAY_MS = 86_400_000;

/**
 * The last 30 days on GitHub (v3 year grid; v9 30 squares; v10, user 2026-12-07: "github kısmını arka
 * plana al"): a month calendar pinned to the wall beside the story, out of the reading path. Two rings
 * hold it, the months it spans are written across the top by hand, and each day is a square with its
 * date, shaded in pine by GitHub's level. Drawn at build time and refreshed weekly with the page. The
 * squares are a picture of the sentence above them, so they are hidden from assistive tech and the
 * sentence carries the number. With no data (GitHub unreachable at build), nothing is rendered at all.
 */
export async function GithubActivity({
  profileUrl,
  copy,
  locale,
  headingClass,
}: GithubActivityProps) {
  const data = await getContributions(profileUrl);
  const [first, last] = [data?.days[0], data?.days.at(-1)];
  if (!data || !first || !last) return null;

  const language = locale === "tr" ? "tr-TR" : "en-GB";
  const month = new Intl.DateTimeFormat(language, { month: "long", timeZone: "UTC" });
  const weekday = new Intl.DateTimeFormat(language, { weekday: "narrow", timeZone: "UTC" });
  const [from, to] = [new Date(first.date), new Date(last.date)];
  const months =
    from.getUTCMonth() === to.getUTCMonth()
      ? month.format(from)
      : `${month.format(from)} – ${month.format(to)}`;
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    weekday.format(new Date(MONDAY + index * DAY_MS)),
  );
  // Empty squares before the first day, so it lands under its own weekday
  const lead = (from.getUTCDay() + 6) % 7;

  return (
    <div className="github-calendar">
      <span aria-hidden="true" className="github-rings" />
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
      <p className="mt-1 font-mono text-label tracking-wide text-ink-muted">
        {fillTemplate(copy.summary, { count: String(data.total) })}
      </p>
      <div aria-hidden="true" className="mt-4">
        <p className="github-month font-hand text-body font-bold">{months}</p>
        <div className="github-days mt-2 grid grid-cols-7 gap-1">
          {weekdays.map((name, index) => (
            <span key={index} className="github-weekday font-mono text-label text-ink-muted">
              {name}
            </span>
          ))}
          {Array.from({ length: lead }, (_, index) => (
            <span key={`lead-${index}`} />
          ))}
          {data.days.map((day) => (
            <span key={day.date} className="github-day font-mono" data-level={day.level}>
              {new Date(day.date).getUTCDate()}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
