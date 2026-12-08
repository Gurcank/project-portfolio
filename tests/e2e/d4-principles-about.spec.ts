import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

// ROADMAP → S9 · D4 acceptance tests

const dialog = (page: import("@playwright/test").Page) => page.getByRole("dialog");

// v3: nine principles in the user's order; Novera and Nature & Sport teach two each
const principleTapes = [
  ["seeyournextstep", "SeeYourNextStep"],
  ["erasmusmap", "ErasmusMap"],
  ["atamap", "ATAMap"],
  ["novera-mobility", "Novera Mobility"],
  ["nature-sport-handbook", "Nature & Sport Handbook"],
  ["iklim-krizi", "İklim Krizi · IDD ORG"],
  ["idddergi", "IDDDergi"],
  ["nature-sport-handbook", "Nature & Sport Handbook"],
  ["novera-mobility", "Novera Mobility"],
] as const;

test.describe("principles", () => {
  // v5b: the cassette labels are the same list on every screen; checked on a phone, where it is plainest
  test.use({ viewport: { width: 375, height: 812 } });

  test("every principle's chip opens its tape; closing returns focus to the chip", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("#principles li")).toHaveCount(principleTapes.length);
    for (const [index, [slug, title]] of principleTapes.entries()) {
      const chip = page.locator("#principles li").nth(index).locator(`a[href="#${slug}"]`);
      await chip.click();
      await expect(page).toHaveURL(new RegExp(`#${slug}$`));
      await expect(dialog(page).getByRole("heading", { name: title, level: 2 })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toHaveCount(0);
      await expect(chip).toBeFocused();
    }
  });

  test("the chip's accessible name contains what it shows", async ({ page }) => {
    await page.goto("/");
    await expect(
      page
        .locator("#principles")
        .getByRole("link", { name: "Novera Mobility case study'sini aç" })
        .first(),
    ).toBeVisible();
  });

  // v10: the opening is one line under the heading, no longer a screen of its own that faded in
  test("the opening sentence sits under the heading, fully visible", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/#principles");
    const opening = page
      .locator("#principles")
      .getByText("Projeler değişir; nasıl karar verdiğim değişmez.");
    await expect(opening).toBeVisible();
    expect(await opening.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test("/en shows the English principles", async ({ page }) => {
    await page.goto("/en");
    await expect(page.getByRole("heading", { name: "How I decide", level: 2 })).toBeVisible();
    await expect(
      page.locator("#principles li").getByText("When trust is the product"),
    ).toBeVisible();
  });
});

test.describe("about", () => {
  test("story chips open their tapes", async ({ page }) => {
    await page.goto("/");
    for (const slug of ["seeyournextstep", "erasmusmap", "atamap", "iklim-krizi"]) {
      await page.locator(`#about a[href="#${slug}"]`).click();
      await expect(page).toHaveURL(new RegExp(`#${slug}$`));
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toHaveCount(0);
    }
  });

  // v10 fourth round: each note is bound to a phrase of the story, which is underlined
  test("margin notes are real text bound to a phrase, and none is about ATAMap", async ({
    page,
  }) => {
    await page.goto("/");
    const notes = page.locator("#about .margin-note");
    await expect(notes).toHaveCount(4);
    await expect(notes.first()).toContainText("ilk kullanıcısı bendim");
    const targets = page.locator("#about .note-target");
    await expect(targets).toHaveCount(4);
    await expect(targets.first()).toHaveText("rollerin yolunu tek tek çıkardım");
    const besideAtamap = await page
      .locator('#about a[href="#atamap"]')
      .evaluate((chip) =>
        [chip.previousElementSibling, chip.nextElementSibling].map((el) => el?.className ?? ""),
      );
    expect(besideAtamap.join(" ")).not.toMatch(/margin-note|note-target/);
  });

  // v8 put them under the chip's line; v10 third round (user: "metinlerin arasına değil, yan
  // taraflarına yaz"): from lg they stand beside the story; fourth round: level with their phrase
  test("desktop: notes sit beside the story, level with their phrase", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    const story = (await page.locator("#about p").first().boundingBox())!;
    const note = (await page.locator("#about .margin-note").first().boundingBox())!;
    const target = (await page.locator('#about .note-target[data-note="0"]').boundingBox())!;
    expect(note.x).toBeGreaterThan(story.x + story.width);
    expect(Math.abs(note.y - target.y)).toBeLessThan(48);
  });

  test("mobile: notes are on their own line inside the story", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const story = (await page.locator("#about p").first().boundingBox())!;
    const note = (await page.locator("#about .margin-note").first().boundingBox())!;
    // A little tilt (about.css) moves the box a pixel or two past the story's edge
    expect(note.x).toBeGreaterThanOrEqual(story.x - 2);
  });

  // v8 (user: "türk bayrağını kaldır siteden"): the portrait hangs alone
  test("the portrait names who, when and the source; no flag on the page", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("img", {
        name: "Mustafa Kemal Atatürk, 1922. Fotoğraf: Agence Meurisse · Kaynak: Bibliothèque nationale de France",
      }),
    ).toBeVisible();
    await expect(page.getByRole("img", { name: "Türk bayrağı" })).toHaveCount(0);
  });

  test("the portrait never moves: no transition, no animation", async ({ page }) => {
    await page.goto("/");
    const respect = page.locator("#about .respect-frame img, #about .respect-frame svg");
    await expect(respect).toHaveCount(1);
    for (const element of await respect.all()) {
      const style = await element.evaluate((el) => {
        const computed = getComputedStyle(el);
        return [computed.animationName, computed.transitionDuration];
      });
      expect(style).toEqual(["none", "0s"]);
    }
  });

  test("skills from the CV: four groups as a description list, in both languages", async ({
    page,
  }) => {
    for (const [path, heading, first, english] of [
      ["/", "Beceriler", "Ürün yönetimi", "İngilizce (B2)"],
      ["/en", "Skills", "Product management", "English (B2)"],
    ] as const) {
      await page.goto(path);
      const about = page.locator("#about");
      await expect(about.getByRole("heading", { name: heading, level: 3 })).toBeVisible();
      // v9: the education tickets are description lists too; this is the patch board's
      const board = about.locator(".patch-board");
      await expect(board.locator("dt")).toHaveCount(4);
      await expect(board.locator("dt").first()).toHaveText(first);
      await expect(board.locator("dd").last()).toContainText(english);
      await expect(about).not.toContainText(/GANO|GPA/);
    }
  });

  // v9: the trail became two tickets; the dates still never break at the dash
  test("education is two tickets; a date range never breaks at its dash", async ({ page }) => {
    for (const width of [375, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/");
      const stops = page.locator("#about .ticket");
      await expect(stops).toHaveCount(2);
      const split = await stops.locator(".ticket-body > div:last-child dd").evaluateAll((spans) =>
        spans.map((span) => {
          const node = span.firstChild!;
          const text = node.textContent ?? "";
          const top = (needle: string) => {
            const range = document.createRange();
            const at = text.indexOf(needle);
            range.setStart(node, at);
            range.setEnd(node, at + needle.length);
            return range.getClientRects()[0]!.top;
          };
          const [from, to] = text.split(/\s\u2013/);
          // The second ticket is tilted: a line's words sit a pixel apart, a broken line is a line apart
          return (
            Math.abs(
              top(from!.trim().split(" ").at(-1)!) -
                top(to!.replace("\u2060", "").trim().split(" ")[0]!),
            ) > 4
          );
        }),
      );
      expect(split, `width ${width}`).toEqual([false, false]);
    }
    // The all-caps credentials line is gone
    await expect(page.locator("#about")).not.toContainText("OKAN ÜNİVERSİTESİ");
  });
});

test.describe("navigation and accessibility", () => {
  test("nav links the new sections from md up", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: "İlkeler" })).toHaveAttribute(
      "href",
      "#principles",
    );
    await expect(page.getByRole("link", { name: "Hakkımda" })).toHaveAttribute("href", "#about");
  });

  test("principles and about have no serious or critical axe findings", async ({ page }) => {
    await page.goto("/");
    const results = await new AxeBuilder({ page })
      .include("#principles")
      .include("#about")
      .analyze();
    const blocking = results.violations.filter((v) =>
      ["serious", "critical"].includes(v.impact ?? ""),
    );
    expect(blocking).toEqual([]);
  });
});
