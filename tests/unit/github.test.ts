import { describe, expect, it } from "vitest";

import { parseContributions, pickRecentRepos } from "@/lib/github";

// The shape of GitHub's public calendar markup, trimmed to what the parser reads
const page = `
  <h2 id="js-contribution-activity-description">
    1,204
    contributions
      in the last year
  </h2>
  <td data-date="2025-11-23" id="contribution-day-component-0-0" data-level="0"></td>
  <td data-date="2025-11-24" id="contribution-day-component-1-0" data-level="2"></td>
  <td data-date="2025-11-30" id="contribution-day-component-0-1" data-level="4"></td>
`;

describe("parseContributions", () => {
  it("reads the yearly total and every day's level by week and weekday", () => {
    expect(parseContributions(page)).toEqual({ total: 1204, weeks: [[0, 2], [4]] });
  });

  it("returns null when the page doesn't look like the calendar", () => {
    expect(parseContributions("<html>rate limited</html>")).toBeNull();
    expect(parseContributions(page.replace(/contributions\s+in the last year/, ""))).toBeNull();
  });
});

describe("pickRecentRepos (v5b)", () => {
  const repo = (
    name: string,
    pushed: string,
    extra: Partial<{ fork: boolean; archived: boolean }> = {},
  ) => ({
    name,
    html_url: `https://github.com/u/${name}`,
    description: null,
    language: "TypeScript",
    pushed_at: pushed,
    fork: false,
    archived: false,
    ...extra,
  });

  it("keeps own, live repositories, newest push first, up to the count", () => {
    const picked = pickRecentRepos(
      [
        repo("old", "2026-01-01T00:00:00Z"),
        repo("fork", "2026-11-01T00:00:00Z", { fork: true }),
        repo("new", "2026-11-20T00:00:00Z"),
        repo("archived", "2026-11-25T00:00:00Z", { archived: true }),
        repo("mid", "2026-06-01T00:00:00Z"),
      ],
      2,
    );
    expect(picked.map((r) => r.name)).toEqual(["new", "mid"]);
    expect(picked[0]).toMatchObject({ url: "https://github.com/u/new", language: "TypeScript" });
  });
});
