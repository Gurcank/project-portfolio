import { describe, expect, it } from "vitest";

import { parseContributions } from "@/lib/github";

// The shape of GitHub's public calendar markup (checked against the live page, 2026-11-30), trimmed
const cell = (date: string, id: string, level: number) =>
  `<td tabindex="0" data-ix="1" style="width: 11px" data-date="${date}" id="contribution-day-component-${id}" data-level="${level}" role="gridcell" class="ContributionCalendar-day"></td>`;
const tip = (id: string, text: string) =>
  `<tool-tip id="tooltip-x" for="contribution-day-component-${id}" popover="manual" class="sr-only">${text}</tool-tip>`;

const page = [
  cell("2026-11-28", "6-51", 1),
  cell("2026-11-26", "4-51", 0),
  cell("2026-11-27", "5-51", 4),
  tip("6-51", "9 contributions on November 28th."),
  tip("4-51", "No contributions on November 26th."),
  tip("5-51", "1,042 contributions on November 27th."),
].join("\n");

describe("parseContributions (v9: day by day)", () => {
  it("reads each day's date, shade and count, oldest first, and totals them", () => {
    expect(parseContributions(page)).toEqual({
      days: [
        { date: "2026-11-26", level: 0, count: 0 },
        { date: "2026-11-27", level: 4, count: 1042 },
        { date: "2026-11-28", level: 1, count: 9 },
      ],
      total: 1051,
    });
  });

  it("keeps only the latest 30 days", () => {
    const many = Array.from({ length: 40 }, (_, i) => {
      const date = new Date(Date.UTC(2026, 9, 1 + i)).toISOString().slice(0, 10);
      return (
        cell(date, `${i % 7}-${Math.floor(i / 7)}`, 1) +
        tip(`${i % 7}-${Math.floor(i / 7)}`, "1 contribution on a day.")
      );
    }).join("\n");
    const result = parseContributions(many)!;
    expect(result.days).toHaveLength(30);
    expect(result.days[0]?.date).toBe("2026-10-11");
    expect(result.total).toBe(30);
  });

  it("returns null when the page doesn't look like the calendar", () => {
    expect(parseContributions("<html>rate limited</html>")).toBeNull();
  });
});
