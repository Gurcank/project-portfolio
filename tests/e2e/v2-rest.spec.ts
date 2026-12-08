import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./fixtures";

// ROADMAP → v2 · V3 who am I, V5 scroll, V6 About, V7 cursor, V8 nature footer

async function scrollToId(page: Page, id: string) {
  await page.evaluate(
    (id) => document.getElementById(id)!.scrollIntoView({ block: "start", behavior: "instant" }),
    id,
  );
}

async function blocking(page: Page, ...areas: string[]) {
  const builder = new AxeBuilder({ page });
  for (const area of areas) builder.include(area);
  return (await builder.analyze()).violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );
}

test.describe("V3 · who am I", () => {
  for (const width of [375, 1280]) {
    test(`${width}px: the pixel portrait and the two sentences sit in the hero`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const hero = page.locator("#top");
      await expect(hero.locator("svg.avatar-portrait")).toBeVisible();
      await expect(hero.locator("svg.avatar-portrait")).toHaveAttribute("aria-hidden", "true");
      await expect(
        hero.getByText(/^Ben Gürcan\. Şimdilik Erasmus\+ için Łódź'dayım/),
      ).toBeVisible();
      await expect(hero.getByText(/Ürünlere bakışım çoğunlukla buradan geliyor\.$/)).toBeVisible();
    });
  }

  test("/en speaks English", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator("#top").getByText(/^I'm Gürcan\./)).toBeVisible();
  });

  test("the role line is still one sentence for copy and for screen readers", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#top p.text-lead")).toHaveText(
      "Dağınık bilgiyi ve ihtiyaçları somut ürünlere çeviriyorum.",
    );
  });
});

test.describe("V5 · scroll and backgrounds", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("headings enter as they scroll in, and are fully there once in view", async ({ page }) => {
    await page.goto("/");
    await scrollToId(page, "about");
    // v3: the letters arrive in a wave once the heading is in view, and end fully visible
    const wave = page.locator("#about-heading .wave");
    await expect(wave).toHaveAttribute("data-in", "");
    await expect
      .poll(() =>
        wave
          .locator(".wave-letter")
          .last()
          .evaluate((el) => getComputedStyle(el).opacity),
      )
      .toBe("1");
    await expect(page.getByRole("heading", { name: "Hakkımda", level: 2 })).toBeVisible();
  });

  test("the crowd walks along the principles, and stands still with reduced motion", async ({
    page,
  }) => {
    await page.goto("/");
    const walkers = page.locator(".crowd-walker");
    await expect(walkers).toHaveCount(5);
    await expect(page.locator(".crowd")).toHaveAttribute("aria-hidden", "true");
    expect(await walkers.first().evaluate((el) => getComputedStyle(el).animationName)).toBe(
      "crowd-walk",
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await walkers.first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });

  test("pause motion stops the crowd", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("motion", "paused"));
    await page.goto("/");
    expect(
      await page
        .locator(".crowd-walker")
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
    ).toBe("none");
  });

  test("phones: no grain, no crowd", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.locator(".crowd")).toBeHidden();
    expect(
      await page.evaluate(() => getComputedStyle(document.body, "::after").backgroundImage),
    ).toBe("none");
  });
});

test.describe("V6 · About", () => {
  test("tools: nine names with their logos, logos hidden from assistive tech", async ({ page }) => {
    await page.goto("/");
    const about = page.locator("#about");
    await expect(about.getByRole("heading", { name: "Araçlar" })).toBeVisible();
    const items = about.locator(".tool-mat > li:not(.tool-frame)");
    await expect(items).toHaveCount(9);
    // The name is read from the piece (fourth round: the picture with every tile's name is hidden)
    await expect(items.first().locator(".sr-only")).toHaveText("Jira");
    // v10 fourth round: no name tags; logo and name are printed in the picture, which is hidden from
    // assistive tech (each piece draws all nine tiles), and the piece's name is read instead
    const pictures = items.locator(".tool-piece-shape");
    await expect(pictures).toHaveCount(9);
    for (const picture of await pictures.all())
      await expect(picture).toHaveAttribute("aria-hidden", "true");
    await expect(items.first().locator(".pic-name")).toHaveCount(9);
    // The mask file is really there: the logo paints, it is not an empty square
    const response = await page.request.get("/tools/nextjs.svg");
    expect(response.ok()).toBe(true);
  });

  test("the TV keeps the walkman's job in English too (v4)", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en");
    const tv = page.getByRole("button", { name: "TV: this visit's pick" }).locator("visible=true");
    await tv.click();
    const panel = page.locator(`[id="${await tv.getAttribute("aria-controls")}"]`);
    await expect(panel.locator("p").first()).toHaveText("This visit's pick");
    await expect(panel.locator("p").nth(1)).toHaveText(/^▶ .+ \(\d{4}(–\d{4})?\) · (film|song)$/);
  });

  // v8 (user: "araçlar bir puzzle gibi olsun, birbirine geçirilebilsin")
  test("tool puzzle: drag a piece, move one with the keyboard, Tidy up assembles it", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    // Drag comes with Motion's features, fetched lazily after hydration (LazyMotion): wait for them
    await page.waitForLoadState("networkidle");
    const mat = page.locator("#about .tool-mat");
    await expect(mat).toHaveAttribute("data-ready", "true");
    await expect(mat).toHaveAttribute("data-solved", "false");
    const brick = page.locator("#about .tool-mat > li:not(.tool-frame)").first();
    await brick.scrollIntoViewIfNeeded();
    const start = (await brick.boundingBox())!;
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(start.x + start.width / 2 + 120, start.y + start.height / 2 + 60, {
      steps: 8,
    });
    await page.mouse.up();
    const dragged = (await brick.boundingBox())!;
    expect(dragged.x - start.x).toBeGreaterThan(60);

    const second = page.locator("#about .tool-mat > li:not(.tool-frame)").nth(1);
    const before = (await second.boundingBox())!;
    await second.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    // It moved (it may also have snapped onto a neighbour on the way)
    await expect
      .poll(async () => {
        const now = (await second.boundingBox())!;
        return Math.hypot(now.x - before.x, now.y - before.y);
      })
      .toBeGreaterThan(4);

    // Assembled: every piece sits one piece-width right of its left neighbour, the mat says solved
    await page.getByRole("button", { name: "Toparla" }).click();
    await expect(mat).toHaveAttribute("data-solved", "true");
    const boxes = await page
      .locator("#about .tool-mat > li:not(.tool-frame)")
      .evaluateAll((list) => list.map((piece) => piece.getBoundingClientRect().toJSON()));
    expect(Math.round(boxes[1].left - boxes[0].left)).toBe(
      Math.round(boxes[2].left - boxes[1].left),
    );
    expect(Math.round(boxes[3].left)).toBe(Math.round(boxes[0].left));
    expect(boxes[3].top).toBeGreaterThan(boxes[0].top);
  });

  test("About has no serious or critical axe findings", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await scrollToId(page, "about");
    expect(await blocking(page, "#about")).toEqual([]);
  });
});

test.describe("V7 · cursor", () => {
  test.use({ viewport: { width: 1280, height: 900 } });
  const layer = (page: Page) => page.locator(".cursor-layer");

  test("v6: only the footer leaves a trail; a tape shows the pill", async ({ page }) => {
    await page.goto("/");
    for (const id of ["work", "principles", "about"]) {
      await page.locator(`#${id} h2`).hover();
      await expect(layer(page)).toHaveAttribute("data-trail", "none");
    }
    await page.locator("#cassette-atamap").hover();
    await expect(layer(page)).toHaveAttribute("data-cursor", "tape");
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
    );
    await page.locator(".nature").hover();
    await expect(layer(page)).toHaveAttribute("data-trail", "leaf");
    await expect(layer(page)).toHaveAttribute("aria-hidden", "true");
  });

  test("reduced motion: no trail, only the pill", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.locator("#cassette-atamap").hover();
    await expect(layer(page).locator(".cursor-mark")).toHaveCount(0);
    await expect(layer(page).locator(".cursor-pill")).toHaveCSS("opacity", "1");
  });

  test("touch screens never get a follower", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator(".cursor-layer")).toHaveCount(0);
    await context.close();
  });
});

test.describe("V8 · nature footer", () => {
  test("wide screens: the landscape closes the page, decor, with the avatar at the fire", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const scene = page.locator("footer .nature");
    await expect(scene).toBeVisible();
    await expect(scene).toHaveAttribute("aria-hidden", "true");
    await expect(scene.locator(".camp-avatar")).toHaveCount(1);
    expect(await blocking(page, "footer")).toEqual([]);
  });

  for (const [hour, sky] of [
    [6, "dawn"],
    [12, "day"],
    [18, "dusk"],
    [23, "night"],
  ] as const) {
    test(`the sky follows the visitor's clock: ${hour}:00 is ${sky}`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.addInitScript((hour) => {
        Date.prototype.getHours = () => hour;
      }, hour);
      await page.goto("/");
      await expect(page.locator(".nature")).toHaveAttribute("data-sky", sky);
    });
  }

  test("the fire and the stars are still for pause motion", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.addInitScript(() => localStorage.setItem("motion", "paused"));
    await page.goto("/");
    expect(await page.locator(".fire-a").evaluate((el) => getComputedStyle(el).animationName)).toBe(
      "none",
    );
  });

  test("phones: no landscape", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.locator(".nature")).toBeHidden();
  });
});
