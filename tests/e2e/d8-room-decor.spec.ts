import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Browser, type Page } from "./fixtures";

// ROADMAP → S13 · D8 acceptance tests

const MARKER = "decor-spine-text"; // a string only the decor chunk contains

/** Every JS file the page fetched, with its body and transfer size, after decor had time to load. */
async function scripts(browser: Browser, width: number) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const files: Promise<{ body: string; bytes: number }>[] = [];
  page.on("response", (response) => {
    if (!response.url().endsWith(".js")) return;
    files.push(
      response
        .body()
        .then((buffer) => ({
          body: buffer.toString(),
          bytes: Number(response.headers()["content-length"] ?? buffer.length),
        }))
        .catch(() => ({ body: "", bytes: 0 })),
    );
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(3500);
  const result = await Promise.all(files);
  await page.close();
  return result;
}

async function decorLoaded(page: Page) {
  await page.goto("/");
  await expect(page.locator("[data-decor-slot] .decor-item").first()).toBeAttached({
    timeout: 8000,
  });
}

test.describe("decor is wide-screen only", () => {
  test("375 and 768: no decor code at all; 1280: it loads and stays under 300 KB", async ({
    browser,
  }) => {
    const wide = await scripts(browser, 1280);
    const decor = wide.filter((file) => file.body.includes(MARKER));
    expect(decor.length).toBeGreaterThan(0); // positive control: the marker is findable
    expect(decor.reduce((sum, file) => sum + file.bytes, 0)).toBeLessThan(300 * 1024);

    for (const width of [375, 768]) {
      const files = await scripts(browser, width);
      expect(
        files.some((file) => file.body.includes(MARKER)),
        `width ${width}`,
      ).toBe(false);
    }
  });

  test("below xl the gutter slots don't display; the room's shelves start at lg", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await page.goto("/");
    for (const slot of await page.locator('[data-decor-slot$="-right"]').all()) {
      await expect(slot).toBeHidden();
    }
    await expect(page.locator('[data-decor-slot="work-shelf"]')).toBeVisible();
    await page.setViewportSize({ width: 768, height: 900 });
    await expect(page.locator('[data-decor-slot="work-shelf"]')).toBeHidden();
  });
});

test.describe("in the gutters, never on the content", () => {
  for (const width of [1280, 1440]) {
    test(`${width}px: no decor piece overlaps text or images`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await decorLoaded(page);
      const hits = await page.evaluate(() => {
        const decor = [...document.querySelectorAll("[data-decor-slot] .decor-item")];
        const content = [
          ...document.querySelectorAll(
            "main h2, main h3, main p, main a, main li, main button, main img",
          ),
          // checkVisibility: the closed credits keep a box but are not drawn (content-visibility)
        ].filter((el) => !el.closest("[data-decor-slot]") && el.checkVisibility());
        const found: string[] = [];
        for (const d of decor) {
          const a = d.getBoundingClientRect();
          for (const c of content) {
            const b = c.getBoundingClientRect();
            if (
              a.left < b.right - 1 &&
              a.right > b.left + 1 &&
              a.top < b.bottom - 1 &&
              a.bottom > b.top + 1
            )
              found.push(`${c.tagName}: ${(c.textContent ?? "").slice(0, 30)}`);
          }
        }
        return found;
      });
      expect(hits).toEqual([]);
      // Nothing past the screen edge either
      const past = await page.evaluate(
        () =>
          // The Kuşadası → İstanbul panorama is twice the screen wide on purpose, clipped by its frame
          [...document.querySelectorAll("[data-decor-slot] *")].filter((el) => {
            if (el.closest(".kusadasi")) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0 && (r.left < -1 || r.right > innerWidth + 1);
          }).length,
      );
      expect(past).toBe(0);
    });
  }

  test("every piece is placed: 14 tapes and the books on shelves, 7 sleeves, 7 polaroids, 3 paintings", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await decorLoaded(page);
    const slot = (name: string) => page.locator(`[data-decor-slot="${name}"] .decor-item`);
    await expect(slot("work-shelf").filter({ has: page.locator("[lang=en]") })).toHaveCount(0);
    await expect(page.locator("[data-decor-slot$='-shelf'] [lang=en].decor-item")).toHaveCount(14);
    // Turntable, the CD player (v4: moved here when the TV took its job) and seven sleeves
    // v6: one shelf holds the records (turntable, CD player, 7 sleeves) and the music/mind/fantasy set
    await expect(page.locator('[data-decor-slot="about-shelf"] .room-sprite')).toHaveCount(20);
    await expect(page.locator(".room-painting")).toHaveCount(3);
    // v8: the places are polaroids on the shelves (3 + 4); the gutters keep the compass and globe
    await expect(page.locator("[data-decor-slot$='-shelf'] .polaroid")).toHaveCount(7);
    await expect(page.locator("[data-decor-slot$='-right'] .decor-item")).toHaveCount(2);
  });
});

test("decor is hidden from assistive tech and has no serious axe findings", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await decorLoaded(page);
  for (const slot of await page.locator("[data-decor-slot]").all()) {
    await expect(slot).toHaveAttribute("aria-hidden", "true");
  }
  const results = await new AxeBuilder({ page }).analyze();
  expect(
    results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

test("pause motion: hovering decor no longer moves it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await decorLoaded(page);
  await page.getByRole("button", { name: "Hareketi durdur" }).click();
  await page.evaluate(() =>
    document.getElementById("work")!.scrollIntoView({ behavior: "instant" }),
  );
  const tape = page.locator('[data-decor-slot="work-shelf"] .decor-item').first();
  await tape.hover();
  expect(await tape.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});
