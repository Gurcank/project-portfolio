import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./fixtures";

// v10 "UI/UX" (2026-12-07): a slimmer dock with Giriş, a manila folder, the desk with Gürcan at it,
// codes only on cassette labels, principle cards in three parts, pen arrows, a scattered roadmap, real
// tickets and a plane, sticker corners that peel, the GitHub wall calendar, the desk puzzle, Kuşadası in
// the background, a thin case-study bar, site icons on links, a more real cinema and the "next" cord

const blocking = async (page: Page, selector: string) =>
  (await new AxeBuilder({ page }).include(selector).analyze()).violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );

test.describe("dock", () => {
  test("six links, Giriş first and Projeler for the work; no 'now' button", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const dock = page.getByRole("navigation", { name: "Bölümler" });
    const links = dock.locator("ul > li > a");
    await expect(links).toHaveCount(6);
    await expect(links.first()).toHaveAttribute("href", "#top");
    await expect(links.first()).toHaveAccessibleName(/Giriş/);
    await expect(dock.getByRole("link", { name: "Projeler" })).toHaveAttribute("href", "#work");
    await expect(page.getByRole("button", { name: /Şu an/ })).toHaveCount(0);
  });

  test("the globe turns with the scroll", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const frame = () =>
      page
        .locator(".dock-globe > [data-on]")
        .evaluate((el) => [...el.parentElement!.children].indexOf(el));
    const first = await frame();
    await page.evaluate(() => window.scrollTo({ top: 3000, behavior: "instant" }));
    await expect.poll(frame).not.toBe(first);
  });
});

test.describe("hero", () => {
  for (const width of [375, 1280]) {
    test(`the folder's fields stay on screen at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      for (const field of await page.locator("#top .dossier dd").all()) {
        const box = (await field.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
      }
    });
  }

  test("Gürcan sits at the desk, Claude Code thinking on screen; paused motion stops the desk", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const desk = page.locator(".desk-scene");
    await expect(desk).toBeVisible({ timeout: 8000 });
    await expect(desk.locator(".desk-arm-up")).toHaveCount(1);
    await expect(desk.locator(".desk-thinking")).toContainText("Düşünüyor");
    await page.evaluate(() => document.documentElement.setAttribute("data-motion", "paused"));
    const running = await desk.evaluate(
      (el) => el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length,
    );
    expect(running).toBe(0);
  });
});

test.describe("codes live on cassette labels only", () => {
  test("no GK code in chips, principle cards or the case-study bar outside its tape", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(page.locator("#principles .principle-card")).not.toContainText(["GK-0"]);
    await expect(page.locator("#about a[href^='#']").first()).not.toContainText("GK-");
    // A fresh load: a hash change after the intro is not the deep link under test
    await page.goto("about:blank");
    await page.goto("/#atamap");
    const bar = page.locator(".case-study-bar");
    await expect(bar).toBeVisible();
    const outside = await bar.evaluate(
      (el) =>
        [...el.querySelectorAll("*")].filter(
          (node) =>
            !node.closest("[data-deck], svg") &&
            /GK-\d/.test(node.childNodes[0]?.textContent ?? ""),
        ).length,
    );
    expect(outside).toBe(0);
  });
});

test.describe("principles", () => {
  // v10 fourth round (user: "Kanıt ve kaset logosunu kaldır"): the project stays, as a plain chip
  test("each card names when and what I do, then links its project", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#principles .principle-card").first();
    await expect(card.locator(".principle-key")).toHaveText(["Ne zaman", "Ne yaparım"]);
    await expect(card.locator(".principle-proof")).toHaveCount(0);
    await expect(card).not.toContainText("Kanıt");
    await expect(card.locator('a[href^="#"]')).toHaveCount(1);
  });
});

test.describe("about", () => {
  test.beforeEach(async ({ page }) => page.setViewportSize({ width: 1280, height: 900 }));

  test("the roadmap: three stops on a dashed winding path", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#about .roadmap-stop")).toHaveCount(3);
    await expect(page.locator("#about .roadmap-trail").first()).toBeAttached();
  });

  test("two tickets, and the plane is decor", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#about li.ticket")).toHaveCount(2);
    await expect(page.locator("#about .ticket-flight")).toHaveAttribute("aria-hidden", "true");
  });

  test("a sticker's own corner lifts on hover, showing its back", async ({ page }) => {
    await page.goto("/");
    const sticker = page.locator("#about .skill-patch").first();
    await sticker.scrollIntoViewIfNeeded();
    const back = sticker.locator(".skill-patch-back");
    await expect(back).toHaveAttribute("aria-hidden", "true");
    await sticker.hover();
    await expect
      .poll(() => back.evaluate((el) => el.getBoundingClientRect().width))
      .toBeGreaterThan(8);
  });

  test("the puzzle pieces show the logo poster", async ({ page }) => {
    await page.goto("/");
    const mat = page.locator(".tool-mat");
    await mat.scrollIntoViewIfNeeded();
    // Nine pieces, each drawing the nine tiles' logos
    await expect(mat.locator(".tool-piece .pic-logo")).toHaveCount(81);
  });

  // v10 fourth round (user: "github kısmını araçların yanına koy"): beside the puzzle, under it on a phone
  for (const width of [1280, 375]) {
    test(`${width}px: GitHub is a calendar beside the tools, its days hidden from AT`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const calendar = page.locator("#about .github-calendar");
      // Optional by design: with no data at build time it is not there
      if (!(await calendar.count())) return;
      await expect(calendar.locator(".github-day")).toHaveCount(30);
      const mat = (await page.locator("#about .tool-mat").boundingBox())!;
      const box = (await calendar.boundingBox())!;
      if (width >= 1024) {
        expect(box.x).toBeGreaterThan(mat.x + mat.width);
        expect(box.y).toBeLessThan(mat.y + mat.height);
      } else {
        expect(box.y).toBeGreaterThan(mat.y + mat.height);
      }
    });
  }

  // v10 fourth round (user: "hedeflerim kısmı pek içime sinmedi"): a reverse job posting
  test("goals are a reverse job posting whose apply link goes to Contact", async ({ page }) => {
    await page.goto("/");
    const posting = page.locator("#about .posting");
    await expect(posting).toContainText("Product intern");
    await expect(posting.locator("dt")).toHaveText([
      "Getirdiklerim",
      "Öğrenmek istediklerim",
      "Uzun vade",
    ]);
    await expect(posting.getByRole("link", { name: /Başvur/ })).toHaveAttribute("href", "#contact");
    await expect(posting.locator(".posting-strips")).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator("#about .goals-case, #about .goals-jcard")).toHaveCount(0);
  });
});

test.describe("case study", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/#atamap");
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("the bar is thin", async ({ page }) => {
    const bar = (await page.locator(".case-study-bar").boundingBox())!;
    expect(bar.height).toBeLessThanOrEqual(72);
  });

  test("links carry the site's icon and GitHub's mark", async ({ page }) => {
    const dialog = page.getByRole("dialog");
    await expect(dialog.locator('.case-link[data-link="live"] img.case-link-icon')).toHaveAttribute(
      "alt",
      "",
    );
    await expect(dialog.locator('.case-link[data-link="source"] .case-link-mask')).toHaveCount(1);
  });

  test("the cinema: curtains with tie-backs, a valance, seats; decor hidden from AT", async ({
    page,
  }) => {
    const cinema = page.getByRole("dialog").locator(".cinema");
    await expect(cinema.locator("svg.cinema-curtain")).toHaveCount(2);
    await expect(cinema.locator(".cinema-cord")).toHaveCount(2);
    await expect(cinema.locator(".cinema-seats")).toHaveAttribute("aria-hidden", "true");
  });

  test("'next tape': a cord under the words and round the arrow; hover slides them on", async ({
    page,
  }) => {
    const next = page.getByRole("dialog").locator("a.case-next");
    await next.scrollIntoViewIfNeeded();
    await expect(next.locator(".case-next-cord")).toHaveCount(1);
    await expect(next.locator(".case-next-arrow .case-next-knot")).toHaveCount(1);
    const before = (await next.locator(".case-next-text").boundingBox())!;
    await next.hover();
    await expect
      .poll(async () => (await next.locator(".case-next-text").boundingBox())!.x)
      .toBeGreaterThan(before.x);
  });

  test("the overlay's footer leaves no cursor trail", async ({ page }) => {
    const next = page.getByRole("dialog").locator("a.case-next");
    await next.scrollIntoViewIfNeeded();
    await next.hover();
    const layer = page.locator(".cursor-layer");
    if (!(await layer.count())) return;
    await expect(layer).toHaveAttribute("data-trail", "none");
  });

  test("no serious or critical axe findings in the dialog", async ({ page }) => {
    expect(await blocking(page, "[role=dialog]")).toEqual([]);
  });
});

test.describe("contact", () => {
  test("the three actions lead with a site mark, and keep their names", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await expect(contact.locator(".cutout-icon")).toHaveCount(3);
    await expect(contact.getByRole("link", { name: "LinkedIn" })).toBeVisible();
    await expect(contact.getByRole("link", { name: "GitHub" })).toBeVisible();
    await expect(contact.getByRole("button", { name: "E-postayı kopyala" })).toBeVisible();
  });
});

// v10 second round (2026-12-08): the folder turned the other way and whole, the dock that folds, an
// intro with no words, the speech bubble, the desk from behind with the RGB tower, the laptop, the
// puzzle of tool objects
test.describe("second round", () => {
  for (const [width, height] of [
    [375, 812],
    [768, 1024],
    [1280, 800],
  ] as const) {
    test(`the folder is whole on screen and turned clockwise at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      const folder = page.locator("#top .dossier");
      const box = (await folder.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(
        parseFloat(await folder.evaluate((el) => getComputedStyle(el).rotate)),
      ).toBeGreaterThan(0);
    });
  }

  test("the dock folds its names on wide screens and unfolds them on hover", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const label = page.locator(".dock .dock-label").nth(1);
    await expect.poll(async () => (await label.boundingBox())?.width ?? 0).toBeLessThan(2);
    await page.locator("nav.dock").hover();
    await expect.poll(async () => (await label.boundingBox())!.width).toBeGreaterThan(20);
  });

  test("the intro shows no words, only the counter's digits", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const text = await page.locator(".intro").evaluate((el) => el.textContent ?? "");
    expect(text.replace(/[\d\s]/g, "")).toBe("");
  });

  test("the two sentences are the portrait's speech bubble", async ({ page }) => {
    await page.goto("/");
    const bubble = page.locator("#top .speech-bubble");
    await expect(bubble.locator("p")).toHaveCount(2);
    await expect(bubble).toContainText("Ben Gürcan.");
  });

  test("the desk: no cork board, only stickers on the RGB tower, the rug under the desk", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const desk = page.locator("#top .desk-scene");
    await expect(desk).toBeVisible({ timeout: 8000 });
    await expect(desk.locator(".desk-board")).toHaveCount(0);
    await expect(desk.locator(".desk-postit")).toHaveCount(0);
    await expect(desk.locator(".desk-case .desk-sticker")).toHaveCount(2);
    await expect(desk.locator(".desk-case .desk-fan")).toHaveCount(3);
    // The desk's feet stand on the rug
    const rug = (await desk.locator(".desk-rug").boundingBox())!;
    const leg = (await desk.locator(".desk-leg-left").boundingBox())!;
    expect(leg.y + leg.height).toBeGreaterThan(rug.y);
    expect(leg.y + leg.height).toBeLessThan(rug.y + rug.height);
  });

  test("skills sit on a whole laptop; hinge and base are decor", async ({ page }) => {
    await page.goto("/");
    const laptop = page.locator("#about .laptop");
    await expect(laptop.locator("dl.patch-board")).toHaveCount(1);
    await expect(laptop.locator(".laptop-hinge")).toHaveAttribute("aria-hidden", "true");
    await expect(laptop.locator(".laptop-base")).toHaveAttribute("aria-hidden", "true");
  });
});

// v10 third round (2026-12-08): the folder at a real folder's size, the dock folding its icons too,
// the notes beside the story, the MSI laptop in a lid's own shape
test.describe("third round", () => {
  test("the folder is a real folder's size on a wide screen", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");
    const front = (await page.locator("#top .dossier-front").boundingBox())!;
    expect(front.width).toBeGreaterThanOrEqual(480);
  });

  test("the closed dock shows no section icons; hover opens icons and names", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const item = page.locator(".dock .dock-item").first();
    await expect.poll(async () => (await item.boundingBox())?.width ?? 0).toBeLessThan(2);
    await page.locator("nav.dock").hover();
    await expect.poll(async () => (await item.boundingBox())!.width).toBeGreaterThan(40);
  });

  // Fourth round: the arrow runs in the band above its phrase's line and comes down onto the phrase
  test("a note's arrow beside the story comes down onto its phrase", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const note = page.locator("#about .margin-note").first();
    await note.scrollIntoViewIfNeeded();
    const line = await page
      .locator('#about .note-target[data-note="0"]')
      .evaluate((el) => [...el.getClientRects()].find((rect) => rect.width > 1)!.toJSON());
    const end = () =>
      note
        .locator(".margin-note-arrow path")
        .first()
        .evaluate((path) => {
          const p = path as SVGPathElement;
          const point = p.getPointAtLength(p.getTotalLength()).matrixTransform(p.getScreenCTM()!);
          return { x: point.x, y: point.y };
        });
    await expect.poll(async () => (await end()).x).toBeLessThan(line.right);
    const tip = await end();
    expect(tip.x).toBeGreaterThan(line.left);
    expect(Math.abs(tip.y - line.top)).toBeLessThan(6);
  });

  test("the laptop lid has a laptop's shape on wide screens and the MSI mark is decor", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const lid = (await page.locator("#about .patch-board").boundingBox())!;
    expect(lid.width / lid.height).toBeGreaterThan(1.4);
    await expect(page.locator("#about .patch-lid-logo")).toHaveAttribute("aria-hidden", "true");
  });
});

// v10 fourth round (2026-12-08): a tower facing us, the walker in the desk's outfit and moving smoothly,
// the puzzle's names inside its picture
test.describe("fourth round", () => {
  test("the tower faces us: three fans centred down its front, taller than wide", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const tower = page.locator("#top .desk-case");
    await expect(tower).toBeVisible({ timeout: 8000 });
    const box = (await tower.boundingBox())!;
    expect(box.height).toBeGreaterThan(box.width * 1.6);
    const middle = box.x + box.width / 2;
    for (const fan of await tower.locator(".desk-fan").all()) {
      const ring = (await fan.boundingBox())!;
      expect(Math.abs(ring.x + ring.width / 2 - middle)).toBeLessThan(1.5);
    }
  });

  test("the walker shows one frame at a time and steps while the page scrolls", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.locator("#principles").scrollIntoViewIfNeeded();
    const walker = page.locator(".mascot");
    await expect(walker).toBeVisible();
    await expect(walker.locator(".mascot-frame")).toHaveCount(5);
    const shown = () =>
      walker
        .locator(".mascot-frame")
        .evaluateAll(
          (frames) => frames.filter((f) => getComputedStyle(f).display !== "none").length,
        );
    expect(await shown()).toBe(1);
    await page.mouse.wheel(0, 200);
    await expect(walker).toHaveAttribute("data-pose", "step");
    expect(await shown()).toBe(1);
    await expect(walker).toHaveAttribute("data-pose", "stand", { timeout: 2000 });
  });

  test("each puzzle tile prints its tool's name under the logo", async ({ page }) => {
    await page.goto("/");
    const names = page.locator("#about .tool-piece").first().locator(".pic-name");
    await expect(names).toHaveText([
      "Jira",
      "Figma",
      "Miro",
      "React",
      "Next.js",
      "TypeScript",
      "Supabase",
      "Vercel",
      "Claude",
    ]);
  });
});
