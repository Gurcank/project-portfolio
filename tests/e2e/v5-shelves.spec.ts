import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./fixtures";

// v5 (2026-11-28): principles as cassette labels (v5b), bigger themed shelves, Kuşadası, project loops

async function scrollToId(page: Page, id: string) {
  await page.evaluate(
    (id) => document.getElementById(id)!.scrollIntoView({ block: "start", behavior: "instant" }),
    id,
  );
}

/** Decor arrives after idle, on wide screens only */
async function decorLoaded(page: Page) {
  await page.goto("/");
  await expect(page.locator('[data-decor-slot="about-shelf"] .room-sprite').first()).toBeAttached({
    timeout: 10_000,
  });
}

test.describe("principles as cassette labels (v5b)", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("nine labels, every word in the page, each with its tape's spine", async ({ page }) => {
    await page.goto("/");
    const labels = page.locator("#principles .principle-label");
    await expect(labels).toHaveCount(9);
    await expect(labels.first()).toContainText("Bir şey yapmaya başlamadan önce");
    // v10: the code lives on cassette labels only; the spine is the tape's colour
    await expect(labels.first().locator(".principle-spine")).toHaveText("");
    await expect(labels.first().locator(".principle-spine")).toHaveAttribute("aria-hidden", "true");
  });

  test("they pile up as you scroll: each sticks a step below the one before", async ({ page }) => {
    await page.goto("/");
    const labels = page.locator("#principles .principle-label");
    await page.evaluate(() => {
      const list = document.querySelector("#principles .principle-stack")!;
      window.scrollTo({
        top: list.getBoundingClientRect().bottom + scrollY - 700,
        behavior: "instant",
      });
    });
    const tops = await labels.evaluateAll((list) =>
      list.slice(0, 4).map((li) => Math.round(li.getBoundingClientRect().top)),
    );
    for (let i = 1; i < tops.length; i += 1) expect(tops[i]! - tops[i - 1]!).toBe(12);
  });

  test("a label's chip opens its case study", async ({ page }) => {
    await page.goto("/");
    await page
      .locator("#principles .principle-label")
      .filter({ hasText: "Güven ürünün kendisi olduğunda" })
      .getByRole("link", { name: /ATAMap/ })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("no serious or critical axe findings in the labels", async ({ page }) => {
    await page.goto("/");
    await scrollToId(page, "principles");
    const results = await new AxeBuilder({ page }).include(".principle-stack").analyze();
    expect(
      results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
    ).toEqual([]);
  });
});

test.describe("the collection", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("v6: one shelf per section, everything from both planks on it", async ({ page }) => {
    await decorLoaded(page);
    await expect(page.locator(".room-unit")).toHaveCount(0);
    for (const [name, least] of [
      ["work-shelf", 12],
      ["principles-shelf", 14],
      ["about-shelf", 18],
    ] as const) {
      expect(
        await page
          .locator(
            `[data-decor-slot="${name}"] .room-sprite, [data-decor-slot="${name}"] .dvd-case`,
          )
          .count(),
        name,
      ).toBeGreaterThanOrEqual(least);
    }
    // The yin-yang moved from the seam to the trail shelf (kept, not thrown away)
    await expect(page.locator(".day-seam > svg")).toHaveCount(0);
  });

  test("the music box's notes rise, and stop when motion is paused", async ({ page }) => {
    await decorLoaded(page);
    const running = () =>
      page
        .locator(".music-note")
        .evaluateAll((notes) => notes.reduce((sum, note) => sum + note.getAnimations().length, 0));
    await expect.poll(running).toBe(3);
    await page.getByRole("button", { name: "Hareketi durdur" }).click();
    await expect.poll(running).toBe(0);
  });

  test("decor is hidden from assistive tech and stays inside the screen at 1024", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 900 });
    await decorLoaded(page);
    for (const unit of await page.locator(".room-unit").all())
      await expect(unit).toHaveAttribute("aria-hidden", "true");
    const past = await page.locator(".room-unit .room-sprite").evaluateAll(
      (items) =>
        items.filter((item) => {
          const r = item.getBoundingClientRect();
          return r.right > innerWidth + 1 || r.left < -1;
        }).length,
    );
    expect(past).toBe(0);
  });
});

test.describe("Kuşadası at sunset", () => {
  test("the seam holds the scene on wide screens, and nothing on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await decorLoaded(page);
    const scene = page.locator('[data-decor-slot="seam-scene"] .kusadasi');
    await expect(scene).toBeAttached();
    await expect(scene.locator(".kusadasi-sun")).toHaveCount(1);
    await expect(scene.locator(".kusadasi-gull")).toHaveCount(2);

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await page.waitForTimeout(3000);
    await expect(page.locator(".kusadasi")).toHaveCount(0);
  });

  test("reduced motion: the gulls stay still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1280, height: 900 });
    await decorLoaded(page);
    const gulls = await page
      .locator(".kusadasi-gull")
      .evaluateAll((list) => list.reduce((sum, gull) => sum + gull.getAnimations().length, 0));
    expect(gulls).toBe(0);
  });
});

test.describe("project loops", () => {
  test("a case study offers a silent loop that waits for the reader, with a caption", async ({
    page,
  }) => {
    const videos: string[] = [];
    page.on("request", (request) => request.url().endsWith(".webm") && videos.push(request.url()));
    await page.goto("/#erasmusmap");
    const video = page.getByRole("dialog").locator("video");
    await expect(video).toHaveAttribute("preload", "none");
    await expect(video).not.toHaveAttribute("autoplay", /.*/);
    expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.controls)).toBe(true);
    const caption = await video.getAttribute("aria-describedby");
    await expect(page.locator(`[id="${caption}"]`)).not.toBeEmpty();
    // Nothing downloaded until play
    expect(videos).toEqual([]);
    const response = await page.request.get(
      await video
        .locator("source")
        .getAttribute("src")
        .then((src) => src!),
    );
    expect(response.ok()).toBe(true);
  });
});
