import { expect, test } from "./fixtures";

// v8 (2026-11-29): a more real monitor, notes under their sentence, no flag, the tool jigsaw, the patch
// board, no repository list, the case study's close pill, cassette-label links, framed media, the
// colophon's numbers, polaroids on the shelves, a tidier contact

test.describe("hero desk", () => {
  test("the monitor has a bezel with a power light, a terminal window and a foot", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const desk = page.locator(".desk-scene");
    await expect(desk).toBeVisible({ timeout: 8000 });
    for (const part of [".desk-chin .desk-power", ".desk-titlebar", ".desk-neck", ".desk-foot"]) {
      await expect(desk.locator(part)).toHaveCount(1);
    }
    await expect(desk.locator(".desk-mouse")).toHaveCount(1);
  });
});

test.describe("about", () => {
  test("skills hang on one patch board, each group under a woven label", async ({ page }) => {
    await page.goto("/");
    const board = page.locator("#about .patch-board");
    await expect(board).toHaveCount(1);
    await expect(board.locator("dt.patch-label")).toHaveCount(4);
  });

  test("GitHub keeps the year, the repository list is gone", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#about").getByText("Son güncellenen depolar")).toHaveCount(0);
  });

  test("a puzzle piece brought next to its neighbour clicks into place", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const mat = page.locator("#about .tool-mat");
    await expect(mat).toHaveAttribute("data-ready", "true");
    const pieces = mat.locator("> li.tool-piece");
    await pieces.first().scrollIntoViewIfNeeded();
    const first = (await pieces.nth(0).boundingBox())!;
    const second = (await pieces.nth(1).boundingBox())!;
    // Where piece 2 belongs: one body width to the right of piece 1 (boxes include the knob margin)
    const knob = 14;
    const body = first.width - 2 * knob;
    const target = { x: first.x + body, y: first.y };
    await page.mouse.move(second.x + second.width / 2, second.y + second.height / 2);
    await page.mouse.down();
    // Drop it a few pixels off: the snap finishes the job
    await page.mouse.move(target.x + second.width / 2 + 7, target.y + second.height / 2 - 6, {
      steps: 10,
    });
    await page.mouse.up();
    await expect
      .poll(async () => {
        const now = (await pieces.nth(1).boundingBox())!;
        return [Math.round(now.x - target.x), Math.round(now.y - target.y)];
      })
      .toEqual([0, 0]);
  });
});

test.describe("case study", () => {
  // v9: the pill became a collage scrap (cut-out letters, torn cross); the name is unchanged
  test("the close button is still named 'Kapat (Esc)' and closes the tape", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#erasmusmap");
    const close = page.getByRole("button", { name: "Kapat (Esc)" });
    await expect(close).toBeVisible();
    await expect(close.locator(".cutout-letter")).toHaveCount(5);
    await close.click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("links as cassette labels, the screenshot in a browser window, the loop in a cinema", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#erasmusmap");
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator('.case-link[data-link="live"]')).toHaveText(/Canlı site/i);
    await expect(dialog.locator('.case-link[data-link="source"]')).toHaveText(/Kaynak kod/i);
    await expect(dialog.locator(".browser-address")).toHaveText("erasmusmap.vercel.app");
    await expect(dialog.locator(".cinema video")).toHaveCount(1);
    await expect(dialog.locator(".cinema-ticket")).toContainText("8 saniye");
  });
});

test.describe("colophon and contact", () => {
  test("four numbers beside the colophon, as a definition list", async ({ page }) => {
    await page.goto("/");
    const stats = page.locator("#colophon .colophon-stats");
    await expect(stats.locator("dd")).toHaveText(["9", "29", "1", "212"]);
  });

  // v9: the shared style is now the collage label
  test("contact: the heading on its own row, three actions in one style", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const contact = page.locator("#contact");
    const heading = (await contact.getByRole("heading", { level: 2 }).boundingBox())!;
    const email = (await contact.locator("#contact-email").boundingBox())!;
    expect(email.y).toBeGreaterThan(heading.y + heading.height - 1);
    for (const name of ["E-postayı kopyala", "LinkedIn", "GitHub"]) {
      const action = contact.getByRole(name === "E-postayı kopyala" ? "button" : "link", { name });
      await expect(action).toHaveClass(/collage-btn/);
    }
  });
});
