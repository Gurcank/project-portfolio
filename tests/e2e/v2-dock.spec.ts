import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "./fixtures";

// ROADMAP → v2 · V2 dock

const dock = (page: Page) => page.getByRole("navigation", { name: "Bölümler" });

async function scrollToSection(page: Page, id: string) {
  await page.evaluate(
    (id) => document.getElementById(id)!.scrollIntoView({ block: "start", behavior: "instant" }),
    id,
  );
}

test.describe("dock", () => {
  // v10: Giriş is the first link (the globe), marked on the hero; "Şu an" and its menu are gone
  test("there from the first screen (v3); Giriş, the globe, leads back to the top", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(dock(page)).toBeVisible();
    const intro = dock(page).getByRole("link", { name: "Giriş" });
    await expect(intro).toHaveAttribute("aria-current", "location");
    await expect(dock(page).getByRole("link", { name: "Switch to English" })).toBeVisible();
    await scrollToSection(page, "work");
    await expect(dock(page)).toBeVisible();
    await intro.click();
    await expect(page).toHaveURL(/#top$/);
  });

  test("sits at the top on wide screens and at the bottom on phones", async ({ page }) => {
    for (const [width, edge] of [
      [1280, "top"],
      [375, "bottom"],
    ] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await scrollToSection(page, "principles");
      const box = (await dock(page).boundingBox())!;
      if (edge === "top") expect(box.y).toBeLessThan(40);
      else expect(box.y + box.height).toBeGreaterThan(800 - 40);
      // Centred, and never wider than the screen
      expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(2);
      expect(box.width).toBeLessThanOrEqual(width - 32);
    }
  });

  test("desktop: the sections unfold on keyboard focus and the current one is marked", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await scrollToSection(page, "about");
    const about = dock(page).locator('ul a[href="#about"]');
    await dock(page).getByRole("link", { name: "Giriş" }).focus();
    await expect(about).toBeVisible();
    await expect(about).toHaveAttribute("aria-current", "location");
    await expect(dock(page).locator('ul a[href="#contact"]')).toBeVisible();
  });

  test("the clock shows both cities with a 24-hour time", async ({ page }) => {
    await page.goto("/");
    await scrollToSection(page, "work");
    const clock = dock(page).getByRole("button", { name: /Yerel saat: İstanbul ve Łódź$/ });
    // The visible time leads the accessible name, so voice users can say what they see (WCAG 2.5.3)
    await expect(clock).toHaveAccessibleName(/^İST \d{2}:\d{2} · Yerel saat: İstanbul ve Łódź$/);
    await clock.click();
    const panel = page.getByRole("dialog", { name: "İki şehrim" });
    await expect(panel).toContainText(/\d{2}:\d{2}\s*İstanbul · evim/);
    await expect(panel).toContainText(/\d{2}:\d{2}\s*Łódź · Erasmus\+, Şubat 2027'ye kadar/);
    await page.keyboard.press("Escape");
    await expect(panel).toHaveCount(0);
    await expect(clock).toBeFocused();
  });

  test("/en speaks English", async ({ page }) => {
    await page.goto("/en");
    await scrollToSection(page, "work");
    const en = page.getByRole("navigation", { name: "Sections" });
    await expect(en.getByRole("link", { name: "Intro" })).toBeVisible();
    await expect(en.getByRole("link", { name: "Projects" })).toBeAttached();
    await expect(en.getByRole("button", { name: /Local time/ })).toHaveAccessibleName(
      /^IST \d{2}:\d{2} · Local time: Istanbul and Łódź$/,
    );
  });

  test("the globe turns with the page (v4), one frame at a time, and holds still when motion is reduced", async ({
    page,
  }) => {
    const globe = page.locator(".dock-globe");
    // v10: 32 frames, the shown one marked data-on
    const frame = () =>
      globe.evaluate((el) => String([...el.children].findIndex((g) => g.hasAttribute("data-on"))));
    const shown = () =>
      globe.evaluate(
        (el) =>
          [...el.querySelectorAll(":scope > g")].filter(
            (g) => getComputedStyle(g).display !== "none",
          ).length,
      );
    await page.goto("/");
    await expect(globe.locator(":scope > g")).toHaveCount(32);
    expect(await shown()).toBe(1);
    await scrollToSection(page, "work");
    const early = await frame();
    await scrollToSection(page, "about");
    await expect.poll(frame).not.toBe(early);
    expect(await shown()).toBe(1);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    await scrollToSection(page, "contact");
    await expect.poll(frame).toBe("0");
  });

  // v10: phones get the six links as icons (the J-card menu is gone), each a 40px target with its name
  test("phone: every section is one tap away, as an icon with its name", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const links = dock(page).locator("ul > li > a");
    await expect(links).toHaveCount(6);
    for (const link of await links.all()) {
      await expect(link).toBeVisible();
      const box = (await link.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(40);
      expect(box.height).toBeGreaterThanOrEqual(40);
      expect((await link.textContent())?.trim().length).toBeGreaterThan(0);
    }
    const box = (await dock(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(375);
  });

  test("no serious or critical axe findings, closed and with the clock open", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await scrollToSection(page, "work");
    await expect(dock(page)).toBeVisible();
    const scan = async (...areas: string[]) => {
      const builder = new AxeBuilder({ page });
      for (const area of areas) builder.include(area);
      return (await builder.analyze()).violations.filter((v) =>
        ["serious", "critical"].includes(v.impact ?? ""),
      );
    };
    expect(await scan(".dock")).toEqual([]);
    await dock(page)
      .getByRole("button", { name: /Yerel saat/ })
      .click();
    await expect(page.getByRole("dialog", { name: "İki şehrim" })).toBeVisible();
    expect(await scan(".dock", ".dock-popover")).toEqual([]);
  });
});
