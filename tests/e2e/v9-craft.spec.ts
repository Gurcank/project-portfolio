import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./fixtures";

// v9 "El işi" (2026-11-30): collage buttons, a bracelet, the J-card tracklist, the cinema, the string
// round "next tape", pen notes aimed at their chip, sticker skills, the playable puzzle, GitHub's last
// 30 days, education tickets and the blank GK-08 tape

const dialog = (page: Page) => page.getByRole("dialog");
const blocking = async (page: Page, selector: string) =>
  (await new AxeBuilder({ page }).include(selector).analyze()).violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );

test.describe("case study", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#erasmusmap");
    await expect(dialog(page)).toBeVisible();
  });

  test("live site and source open in a new tab, and say so to screen readers", async ({ page }) => {
    for (const kind of ["live", "source"]) {
      const link = dialog(page).locator(`.case-link[data-link="${kind}"]`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
      await expect(link.locator(".sr-only")).toHaveText("(yeni sekmede açılır)");
    }
  });

  test("the tracklist is a J-card: ruled paper, side boxes, titles in pen", async ({ page }) => {
    const card = dialog(page).locator("nav.jcard");
    await expect(card).toBeVisible();
    await expect(card.locator(".jcard-side-letter")).toHaveText(["A", "B"]);
    await expect(card.locator(".jcard-title").first()).toHaveCSS("font-family", /Kalam/i);
  });

  test("the loop plays in a cinema: valance, two curtains, a stage", async ({ page }) => {
    const cinema = dialog(page).locator(".cinema");
    await expect(cinema.locator(".cinema-valance")).toHaveCount(1);
    await expect(cinema.locator(".cinema-curtain")).toHaveCount(2);
    await expect(cinema.locator(".cinema-stage")).toHaveCount(1);
  });

  // v10 replaced the string with a cord and a hover that slides it on (tested in v10-ui)
  test("'next tape' has its cord; 'Rafa dön' is a bracelet", async ({ page }) => {
    const next = dialog(page).locator("a.case-next");
    await expect(next.locator(".case-next-cord")).toHaveCount(1);
    const back = dialog(page).getByRole("button", { name: "Rafa dön" });
    await expect(back.locator(".bead:not(.bead-spacer)")).toHaveCount(7);
  });

  test("no serious or critical axe findings in the dialog", async ({ page }) => {
    expect(await blocking(page, "[role=dialog]")).toEqual([]);
  });
});

test.describe("about", () => {
  test.beforeEach(async ({ page }) => page.setViewportSize({ width: 1280, height: 900 }));

  // v10 third round: in the text (below lg) the arrow ends under the note's line above; fourth round: under
  // its phrase. Beside the story, see v10-ui
  test("notes are written in pen and their arrow ends under their phrase", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    const note = page.locator("#about .margin-note").first();
    await expect(note).toHaveCSS("font-family", /Kalam/i);
    await note.scrollIntoViewIfNeeded();
    const line = await page.locator('#about .note-target[data-note="0"]').evaluate((el) =>
      [...el.getClientRects()]
        .filter((rect) => rect.width > 1)
        .at(-1)!
        .toJSON(),
    );
    // The stroke's last point, in page coordinates
    await expect
      .poll(() =>
        note
          .locator(".margin-note-arrow path")
          .first()
          .evaluate((path) => {
            const p = path as SVGPathElement;
            const end = p.getPointAtLength(p.getTotalLength());
            const box = p.ownerSVGElement!.getBoundingClientRect();
            return { x: box.left + end.x, y: box.top + end.y };
          }),
      )
      .toEqual(
        expect.objectContaining({
          x: expect.closeTo(line.left + line.width / 2, -1),
        }),
      );
  });

  test("a skill sticker peels off, moves and goes back with Enter", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const sticker = page.locator("#about .skill-patch").first();
    await sticker.scrollIntoViewIfNeeded();
    const start = (await sticker.boundingBox())!;
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(start.x + start.width / 2 + 80, start.y + start.height / 2 + 40, {
      steps: 8,
    });
    await page.mouse.up();
    await expect.poll(async () => (await sticker.boundingBox())!.x - start.x).toBeGreaterThan(40);
    await sticker.focus();
    await page.keyboard.press("Enter");
    await expect.poll(async () => Math.round((await sticker.boundingBox())!.x - start.x)).toBe(0);
  });

  test("the puzzle: a picture on its pieces, a frame, shuffle and tidy up", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const mat = page.locator("#about .tool-mat");
    await expect(mat).toHaveAttribute("data-ready", "true");
    await expect(mat.locator(".tool-frame")).toHaveCount(1);
    // v10 third round: every piece draws the whole poster, frame included
    await expect(mat.locator("li.tool-piece .pic-frame")).toHaveCount(9);
    await page.getByRole("button", { name: "Toparla" }).click();
    await expect(mat).toHaveAttribute("data-solved", "true");
    await page.getByRole("button", { name: "Karıştır" }).click();
    await expect(mat).toHaveAttribute("data-solved", "false");
  });

  test("dragging one of two joined pieces carries the other", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const pieces = page.locator("#about .tool-mat > li.tool-piece");
    await expect(page.locator("#about .tool-mat")).toHaveAttribute("data-ready", "true");
    await pieces.first().scrollIntoViewIfNeeded();
    const drag = async (index: number, dx: number, dy: number) => {
      const box = (await pieces.nth(index).boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + dx, box.y + box.height / 2 + dy, { steps: 10 });
      await page.mouse.up();
    };
    const a = (await pieces.nth(0).boundingBox())!;
    const b = (await pieces.nth(1).boundingBox())!;
    const body = a.width - 2 * 14;
    await drag(1, a.x + body - b.x + 5, a.y - b.y - 4);
    const joined = (await pieces.nth(1).boundingBox())!;
    expect(Math.round(joined.x - (a.x + body))).toBe(0);
    // Now drag the first: the second follows by the same amount
    await drag(0, 0, 30);
    const [a2, b2] = [(await pieces.nth(0).boundingBox())!, (await pieces.nth(1).boundingBox())!];
    expect(Math.round(b2.y - joined.y)).toBe(Math.round(a2.y - a.y));
  });

  // v10 fourth round: the GK-08 tape gave way to a reverse job posting (v10-ui); the roadmap stays
  test("goals: a three-stop roadmap; education: two tickets", async ({ page }) => {
    await page.goto("/");
    const about = page.locator("#about");
    await expect(about.locator(".roadmap-stop")).toHaveCount(3);
    await expect(about.locator(".ticket")).toHaveCount(2);
    await expect(about.locator(".ticket dt")).toContainText(["NEREDE", "NE", "NE ZAMAN"]);
  });

  test("About has no serious or critical axe findings", async ({ page }) => {
    await page.goto("/");
    await page.locator("#about").scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    expect(await blocking(page, "#about")).toEqual([]);
  });
});

test.describe("contact", () => {
  test("three collage labels; the copy button still copies", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/");
    const contact = page.locator("#contact");
    await expect(contact.locator(".collage-btn")).toHaveCount(3);
    await contact.getByRole("button", { name: "E-postayı kopyala" }).click();
    await expect(contact.getByRole("button", { name: "Kopyalandı" })).toBeVisible();
    expect(await blocking(page, "#contact")).toEqual([]);
  });
});
