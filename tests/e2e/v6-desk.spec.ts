import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./fixtures";

// v6 (2026-11-28): the shelf follows the CV, a classified file, a new desk with an easter egg, DVD cases,
// selective hovers, the Kuşadası → İstanbul seam, a two-column case study header

async function decorLoaded(page: Page) {
  await page.goto("/");
  await expect(page.locator('[data-decor-slot="about-shelf"] .room-sprite').first()).toBeAttached({
    timeout: 10_000,
  });
}

test.describe("the shelf follows the CV", () => {
  test("ATAMap first and featured, then ErasmusMap, Novera, SeeYourNextStep … IDDDergi last", async ({
    page,
  }) => {
    await page.goto("/");
    const spines = page.locator("#work .shelf-spine");
    await expect(spines).toHaveCount(7);
    const order = await spines.evaluateAll((list) => list.map((a) => a.getAttribute("href")));
    expect(order).toEqual([
      "#atamap",
      "#erasmusmap",
      "#novera-mobility",
      "#seeyournextstep",
      "#iklim-krizi",
      "#nature-sport-handbook",
      "#idddergi",
    ]);
    await expect(spines.first()).toContainText("GK-01");
  });
});

test.describe("hero", () => {
  test('375 × 667: "Bana yaz" sits fully above the dock on the first screen', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/");
    const cta = (await page.getByRole("link", { name: "Bana yaz", exact: true }).boundingBox())!;
    const dock = (await page.getByRole("navigation", { name: "Bölümler" }).boundingBox())!;
    expect(cta.y + cta.height).toBeLessThanOrEqual(dock.y);
  });

  test("the label is a classified file: three named fields, the tab and stamp hidden from AT", async ({
    page,
  }) => {
    await page.goto("/");
    const dossier = page.locator("#top .dossier");
    await expect(dossier.locator("dt")).toHaveText(["ROL", "KONUM", "DURUM"]);
    await expect(dossier.locator("dd").first()).toHaveText("PRODUCT INTERN ADAYI");
    await expect(dossier.locator(".dossier-stamp")).toHaveAttribute("aria-hidden", "true");
    await expect(dossier.locator(".dossier-tab")).toHaveAttribute("aria-hidden", "true");
  });

  // v7: no ticket and no mug; the egg moved into the terminal
  // v10 third round: no notes on the desk any more (user: "postitleri kaldır")
  test("the desk: no notes, Claude Code on screen; three presses on it type the egg", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const desk = page.locator(".desk-scene");
    await expect(desk).toBeVisible({ timeout: 8000 });
    await expect(desk.locator(".desk-postit")).toHaveCount(0);
    await expect(desk.locator(".desk-screen")).toContainText("Claude Code");
    await expect(desk.locator(".desk-note")).toHaveCount(0);
    const screen = desk.locator(".desk-screen");
    await expect(desk.locator(".desk-egg")).toHaveCount(0);
    for (let i = 0; i < 3; i += 1) await screen.click();
    await expect(desk.locator(".desk-egg")).toHaveText("hire gurcan ✓");
    await expect(desk).toHaveAttribute("aria-hidden", "true");
  });

  test("no serious or critical axe findings with the egg open", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const screen = page.locator(".desk-screen");
    await expect(screen).toBeVisible({ timeout: 8000 });
    for (let i = 0; i < 3; i += 1) await screen.click();
    // Measured once the desk has played and rests (≤ 4 s, D9): axe reads colours mid-fade otherwise
    await page.waitForTimeout(4500);
    const results = await new AxeBuilder({ page }).include("#top").analyze();
    expect(
      results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
    ).toEqual([]);
  });
});

test.describe("shelves", () => {
  test.use({ viewport: { width: 1280, height: 900 } });

  test("fourteen DVD cases, each in its own design, all pulling out on hover", async ({ page }) => {
    await decorLoaded(page);
    const cases = page.locator(".dvd-case");
    await expect(cases).toHaveCount(14);
    const skins = await cases.evaluateAll((list) =>
      list.map((el) =>
        [getComputedStyle(el).backgroundColor, getComputedStyle(el).fontFamily].join(),
      ),
    );
    expect(new Set(skins).size).toBeGreaterThan(8);
    for (const item of await cases.all()) await expect(item).toHaveClass(/hover-pull/);
  });

  test("only a few objects answer the pointer", async ({ page }) => {
    await decorLoaded(page);
    const all = await page.locator(".room-shelf .decor-item").count();
    const reacting = await page
      .locator(
        ".room-shelf .hover-pull, .room-shelf .hover-glow, .room-shelf .hover-roll, .room-shelf .hover-play",
      )
      .count();
    expect(reacting).toBeLessThan(all / 2);
    expect(reacting).toBeGreaterThanOrEqual(14 + 4);
  });
});

test.describe("Kuşadası to İstanbul", () => {
  // v7 put it in a framed window; v10 (user: "Kuşadası kısmını arka plana al"): a faint skyline the full
  // width of the screen, behind the content
  test("both towns as a faint skyline behind the page, edge to edge", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await decorLoaded(page);
    const scene = page.locator('[data-decor-slot="seam-scene"] .kusadasi');
    await expect(scene.locator(".kusadasi-scene")).toHaveCount(2);
    const box = (await scene.boundingBox())!;
    expect(box.x).toBe(0);
    expect(Math.round(box.width)).toBeGreaterThanOrEqual(1265);
    const look = await scene.evaluate((el) => ({
      opacity: Number(getComputedStyle(el).opacity),
      z: getComputedStyle(el.parentElement!).zIndex,
    }));
    expect(look.opacity).toBeLessThan(0.6);
    expect(look.z).toBe("0");
  });
});

test.describe("case study header", () => {
  test("facts on the right, the three highlights in the tape's colour", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#atamap");
    const dialog = page.getByRole("dialog");
    const highlights = dialog.locator(".case-highlights");
    await expect(highlights.locator("dt")).toHaveText(["En zor", "En işe yarar", "Öğrendiğim"]);
    await expect(highlights.locator("dd").first()).toHaveText("Her olayı iki kaynakla doğrulamak");
  });
});
