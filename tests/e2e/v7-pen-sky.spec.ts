import { expect, test, type Page } from "./fixtures";

// v7 (2026-11-28): notes that write themselves, one hero CTA, the 24-hour sky, the journey window,
// the phone tape rail and the pull-down case study sheet

const note = (page: Page) => page.locator(".margin-note").first();

async function scrollToNote(page: Page) {
  const top = await note(page).evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  await page.evaluate((y) => window.scrollTo({ top: y - 300, behavior: "instant" }), top);
}

test.describe("margin notes write themselves", () => {
  test.beforeEach(async ({ page }) => page.setViewportSize({ width: 1280, height: 900 }));

  test("held back until seen, then the letters and the arrow appear, once", async ({ page }) => {
    await page.goto("/");
    await expect(note(page)).not.toHaveAttribute("data-written");
    const hidden = await note(page)
      .locator(".margin-note-text")
      .evaluate((el) => getComputedStyle(el).clipPath);
    expect(hidden).toContain("100%");

    await scrollToNote(page);
    await expect(note(page)).toHaveAttribute("data-written", "true");
    await expect(note(page).locator(".margin-note-text")).toHaveCSS("clip-path", /inset\(0px\)/, {
      timeout: 8000,
    });
    await expect(note(page).locator(".margin-note-arrow path").first()).toHaveCSS(
      "stroke-dashoffset",
      "0px",
      { timeout: 8000 },
    );
  });

  test("reduced motion: the notes are simply there", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const clip = await note(page)
      .locator(".margin-note-text")
      .evaluate((el) => getComputedStyle(el).clipPath);
    expect(clip).toBe("none");
  });
});

test.describe("the 24-hour sky", () => {
  test("all twenty-four hours paint the page, in order, as one gradient", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-day", "");
    const hours = await page.evaluate(() =>
      [...document.body.style.backgroundImage.matchAll(/--color-hour-(\d\d)/g)].map((m) => m[1]),
    );
    const day = Array.from({ length: 24 }, (_, i) => String((i + 6) % 24).padStart(2, "0"));
    expect(hours).toEqual(day);
    // The tokens exist at runtime (Tailwind drops unused theme variables; these live in :root)
    const noon = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--color-hour-12").trim(),
    );
    expect(noon).not.toBe("");
  });
});

test.describe("phones: the tape rail", () => {
  test("the cassettes scroll sideways and snap, one at a time", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const rail = page.locator("#work .shelf-list");
    await expect(rail).toHaveCSS("overflow-x", "auto");
    await expect(rail).toHaveCSS("scroll-snap-type", /x mandatory/);
    const first = await rail.locator(".shelf-item").first().boundingBox();
    expect(first!.width).toBeLessThan(375);
    await rail.evaluate((el) => el.scrollBy({ left: el.clientWidth, behavior: "instant" }));
    await expect.poll(() => rail.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  });

  test("wide screens keep the shelf, not a rail", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(page.locator("#work .shelf-list")).not.toHaveCSS("overflow-x", "auto");
  });
});

test.describe("phones: the case study sheet", () => {
  test("opens from the bottom with a handle; pulling the bar down closes it", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true,
    });
    await context.addInitScript(() => sessionStorage.setItem("intro", "seen"));
    const page = await context.newPage();
    await page.goto("/#atamap");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const panel = page.locator(".case-study-panel");
    await expect(panel.locator(".case-study-handle")).toBeVisible();
    // A strip of the page stays visible above the sheet
    expect((await panel.boundingBox())!.y).toBeGreaterThan(0);

    const bar = (await panel.locator(".case-study-bar").boundingBox())!;
    const x = bar.x + bar.width / 2;
    const y = bar.y + 8;
    const cdp = await context.newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: at === undefined ? [] : [{ x, y: at }],
      });
    await touch("touchStart", y);
    for (const step of [60, 140, 220, 320]) await touch("touchMove", y + step);
    await touch("touchEnd");
    await expect(dialog).toHaveCount(0);
    await context.close();
  });

  test("a short pull springs back and keeps it open", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true,
    });
    await context.addInitScript(() => sessionStorage.setItem("intro", "seen"));
    const page = await context.newPage();
    await page.goto("/#atamap");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const bar = (await page.locator(".case-study-bar").boundingBox())!;
    const x = bar.x + bar.width / 2;
    const y = bar.y + 8;
    const cdp = await context.newCDPSession(page);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x, y: y + 40 }],
    });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(dialog).toBeVisible();
    await expect(page.locator(".case-study-panel")).toHaveCSS("translate", /^(none|0px)$/);
    await context.close();
  });
});
