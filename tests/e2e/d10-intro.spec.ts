import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// ROADMAP → S15 · D10 acceptance tests

const intro = (page: Page) => page.locator(".intro");
const introState = (page: Page) => page.evaluate(() => document.documentElement.dataset.intro);

test.describe("intro", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("plays on the first visit and is gone about 3 s after it starts (v11; D7 allows 5 s)", async ({
    page,
  }) => {
    await page.goto("/");
    expect(await introState(page)).toBe("play");
    await expect(intro(page)).toBeVisible();
    // Timed from the animations' own start, not from navigation (a cold browser paints late)
    const end = await page.evaluate(() => {
      const iris = document
        .getAnimations()
        .find((a) => (a as CSSAnimation).animationName === "intro-iris") as CSSAnimation;
      const timing = iris.effect!.getComputedTiming();
      return Number(timing.endTime);
    });
    expect(end).toBeLessThanOrEqual(3200);
    await expect(intro(page)).toHaveCSS("visibility", "hidden", { timeout: 7000 });
  });

  test("one beat at a time: the tape slides in, drops, the door shuts, play, then the window opens", async ({
    page,
  }) => {
    await page.goto("/");
    const beats = await page.evaluate(() => {
      const span = (name: string) => {
        const animation = document
          .getAnimations()
          .find((a) => (a as CSSAnimation).animationName === name)!;
        const timing = animation.effect!.getComputedTiming();
        return { start: Number(timing.delay), end: Number(timing.endTime) };
      };
      return {
        slide: span("intro-slide"),
        drop: span("intro-drop"),
        door: span("intro-door"),
        press: span("intro-press"),
        spin: span("intro-spin"),
        iris: span("intro-iris"),
      };
    });
    expect(beats.slide.end).toBeLessThanOrEqual(beats.drop.start);
    expect(beats.drop.end).toBeLessThanOrEqual(beats.door.start);
    expect(beats.door.end).toBeLessThanOrEqual(beats.press.start);
    expect(beats.press.start).toBeLessThanOrEqual(beats.spin.start);
    expect(beats.spin.start).toBeLessThan(beats.iris.start);
  });

  test("the tape is the site's own cassette, and the window opens where its window is", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(intro(page).locator(".intro-hub")).toHaveCount(2);
    // The iris is centred on the tape's window once the tape is in (intro.css works it out from the
    // scene's numbers; a change to the drawing that forgets it would open the hole somewhere else)
    const gap = await page.evaluate(() => {
      // Seeked, not waited for: the moment the tape is in and playing, before the window opens
      for (const animation of document.getAnimations()) {
        // Motion's own animations on the page have no CSS name
        if (!((animation as CSSAnimation).animationName ?? "").startsWith("intro-")) continue;
        animation.pause();
        animation.currentTime = 1500;
      }
      // The window's centre is halfway between its two hubs
      const hubs = [...document.querySelectorAll(".intro .intro-hub")].map((hub) => {
        const box = hub.getBoundingClientRect();
        return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
      });
      const style = getComputedStyle(document.querySelector(".intro")!);
      const probe = document.createElement("div");
      probe.style.position = "fixed";
      probe.style.left = style.getPropertyValue("--intro-iris-x");
      probe.style.top = style.getPropertyValue("--intro-iris-y");
      document.body.append(probe);
      const at = probe.getBoundingClientRect();
      probe.remove();
      return {
        x: Math.abs(at.left - (hubs[0]!.x + hubs[1]!.x) / 2),
        y: Math.abs(at.top - (hubs[0]!.y + hubs[1]!.y) / 2),
      };
    });
    expect(gap.x).toBeLessThan(6);
    expect(gap.y).toBeLessThan(6);
  });

  test("nothing flashes: the light comes on once, and the reels turn slower than 3 times a second (WCAG 2.3.1)", async ({
    page,
  }) => {
    await page.goto("/");
    const timing = await page.evaluate(() => {
      const of = (name: string) =>
        document
          .getAnimations()
          .find((a) => (a as CSSAnimation).animationName === name)!
          .effect!.getComputedTiming();
      return { light: of("intro-light").iterations, turn: Number(of("intro-spin").duration) };
    });
    expect(timing.light).toBe(1);
    expect(1000 / timing.turn).toBeLessThan(3);
  });

  test("once per session: a reload doesn't play it again", async ({ page }) => {
    await page.goto("/");
    await page.reload();
    expect(await introState(page)).toBe("done");
    await expect(intro(page)).toBeHidden();
  });

  test("a key skips it at once, and still does its job (Tab reaches the skip link)", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Chromium holds back input until the first paint; a key pressed before it can be dropped (1 in ~8
    // runs). Nobody presses a key before seeing the intro, so the test starts at first paint too.
    await page.waitForFunction(
      () => performance.getEntriesByName("first-contentful-paint").length > 0,
    );
    await page.keyboard.press("Tab");
    // Retrying: under load the key event can land a few ms after press() resolves
    await expect.poll(() => introState(page)).toBe("done");
    await expect(intro(page)).toBeHidden();
    await expect(page.getByRole("link", { name: "İçeriğe geç" })).toBeFocused();
  });

  test("a click skips it", async ({ page }) => {
    await page.goto("/");
    await page.mouse.click(400, 400);
    await expect(intro(page)).toBeHidden();
  });

  test("the page is rendered underneath the whole time", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#top h1")).toHaveText("Gürcan Karadağ");
    await expect(page.locator("#top h1")).toBeAttached();
  });

  test("it is decor: hidden from assistive tech, nothing focusable, no serious axe findings", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(intro(page)).toHaveAttribute("aria-hidden", "true");
    expect(await intro(page).locator("a, button, [tabindex]").count()).toBe(0);
    // Audit the page it uncovers: mid-fade words would read as low contrast
    await expect(intro(page)).toHaveCSS("visibility", "hidden", { timeout: 7000 });
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
    ).toEqual([]);
  });
});

test.describe("phones and tablets (v11)", () => {
  for (const width of [375, 768]) {
    test(`it plays at ${width} px too, the scene fits, and a tap skips it`, async ({ page }) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("/");
      await expect(intro(page)).toBeVisible();
      const scene = await intro(page).locator(".intro-scene").boundingBox();
      expect(scene!.x).toBeGreaterThanOrEqual(0);
      expect(scene!.x + scene!.width).toBeLessThanOrEqual(width);
      await page.mouse.click(width / 2, 400);
      await expect(intro(page)).toBeHidden();
    });
  }
});

test.describe("when there is no intro", () => {
  test("reduced motion never sees it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(intro(page)).toBeHidden();
  });

  test("paused motion never sees it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.addInitScript(() => localStorage.setItem("motion", "paused"));
    await page.goto("/");
    expect(await introState(page)).toBe("done");
    await expect(intro(page)).toBeHidden();
  });
});
