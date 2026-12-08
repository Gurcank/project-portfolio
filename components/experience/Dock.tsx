"use client";

import "@/components/experience/dock.css";
import * as m from "motion/react-m";
import { Popover } from "radix-ui";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { PixelLayer, PixelSprite } from "@/components/pixel/PixelSprite";
import { dockIconPalette, dockIcons } from "@/components/pixel/sprites/dock-icons";
import { GLOBE_FRAMES, globeFrames, globePalette } from "@/components/pixel/sprites/globe";
import { useActiveSection } from "@/lib/active-section";
import type { SiteCopy } from "@/lib/content";
import { otherLocale, type Locale } from "@/lib/i18n";
import { useMediaQuery } from "@/lib/use-media-query";

type DockProps = {
  locale: Locale;
  languageSwitch: SiteCopy["microcopy"]["languageSwitch"];
  dock: SiteCopy["microcopy"]["dock"];
  nav: SiteCopy["nav"];
};

const listedSections = ["work", "principles", "about", "colophon", "contact"] as const;
const pillClass =
  "relative isolate inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full px-3 text-small font-medium whitespace-nowrap";
// How much of the remaining distance the globe covers each frame: it catches up with the scroll in a
// few hundred ms and glides to a stop instead of halting with the wheel
const GLOBE_EASE = 0.12;

/**
 * Turns the globe with the scroll (v10: smoother). The target is two full turns from top to bottom; the
 * shown position eases towards it every animation frame, so a flick of the wheel becomes a short glide.
 * Frames are swapped by a data attribute without re-rendering. Reduced or paused motion holds frame 0.
 */
function useScrollTurn(target: RefObject<SVGSVGElement | null>) {
  useEffect(() => {
    const element = target.current;
    if (!element) return;
    const frames = Array.from(element.children);
    let shown = 0;
    let goal = 0;
    let visible = 0;
    let raf = 0;
    const still = () =>
      document.documentElement.dataset.motion === "paused" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const show = (index: number) => {
      if (index === visible) return;
      frames[visible]?.removeAttribute("data-on");
      frames[index]?.setAttribute("data-on", "");
      visible = index;
    };
    const step = () => {
      raf = 0;
      shown += (goal - shown) * GLOBE_EASE;
      if (Math.abs(goal - shown) < 0.05) shown = goal;
      show(((Math.round(shown) % GLOBE_FRAMES) + GLOBE_FRAMES) % GLOBE_FRAMES);
      if (shown !== goal) raf = requestAnimationFrame(step);
    };
    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      goal = still() ? 0 : (room > 0 ? window.scrollY / room : 0) * GLOBE_FRAMES * 2;
      if (still()) shown = 0;
      if (!raf) raf = requestAnimationFrame(step);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [target]);
}

const TICK_MS = 30_000;
const subscribeClock = (onTick: () => void) => {
  const timer = setInterval(onTick, 5_000);
  return () => clearInterval(timer);
};

/**
 * The current time in 30-second steps: often enough that the minute never looks stale. Null on the
 * server and in the hydration pass (v3: the dock is server-rendered now, and a build-time clock that
 * differs from the reader's would be a hydration mismatch), the real time right after.
 */
function useNow(): Date | null {
  const tick = useSyncExternalStore(
    subscribeClock,
    () => Math.floor(Date.now() / TICK_MS),
    () => null,
  );
  return tick === null ? null : new Date(tick * TICK_MS);
}

/**
 * The dock (V2, INS-07 grown up; v3: always there, the site's only navigation): at the top on wide
 * screens and within thumb reach at the bottom on phones. Server-rendered like any client component, so
 * its links work before (and without) hydration. v10 (user: "şu an kısmını kaldır, giriş ekle"): no menu
 * to open; every section is one link, the pixel globe being the first ("Intro"). Phones show the icons
 * with their names for screen readers. Wide screens fold the names away too and unfold them while the
 * pointer or keyboard focus is on the dock (v9 behaviour; user 2026-12-08: "açılıp kapanma geri gelsin"). The marker on the current link is the
 * only "you are here": no aria-live, announcing every change while scrolling would be noise (D6).
 */
export function Dock({ locale, languageSwitch, dock, nav }: DockProps) {
  const section = useActiveSection();
  const turn = useRef<SVGSVGElement>(null);
  useScrollTurn(turn);
  const now = useNow();
  const wide = useMediaQuery("(width >= 48rem)");

  const clockTime = (timeZone: string) =>
    !now
      ? "--:--"
      : new Intl.DateTimeFormat(locale === "tr" ? "tr-TR" : "en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
          timeZone,
        }).format(now);
  const [home] = dock.clock.cities;
  // The clock opens away from the screen edge the dock sits on
  const side = wide ? "bottom" : "top";
  const marker = (
    // One marker that glides from link to link, so the eye follows the change
    <m.span layoutId="dock-active" className="absolute inset-0 -z-10 rounded-full bg-paper" />
  );

  return (
    <nav
      aria-label={dock.label}
      className="dock fixed inset-x-0 bottom-4 z-(--z-indicator) mx-auto flex w-fit items-center gap-1 rounded-full border border-line bg-ink p-1 text-paper shadow-lift md:top-4 md:bottom-auto"
    >
      <ul className="flex items-center gap-1">
        <li>
          <a
            href="#top"
            aria-current={section === "top" ? "location" : undefined}
            className={`dock-link ${pillClass} pl-1`}
          >
            {section === "top" && marker}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper">
              {/* Every frame in one drawing; the scroll shows one (dock.css) */}
              <svg
                ref={turn}
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                aria-hidden="true"
                focusable="false"
                className="dock-globe block w-6"
              >
                {globeFrames.map((grid, index) => (
                  <g key={index} data-on={index === 0 ? "" : undefined}>
                    <PixelLayer grid={grid} palette={globePalette} />
                  </g>
                ))}
              </svg>
            </span>
            <span className="dock-fold">
              <span className="dock-label">{dock.intro}</span>
            </span>
          </a>
        </li>
        {listedSections.map((id) => (
          <li key={id} className="dock-item">
            <a
              href={`#${id}`}
              aria-current={id === section ? "location" : undefined}
              className={`dock-link ${pillClass}`}
            >
              {id === section && marker}
              <PixelSprite
                grid={dockIcons[id]}
                palette={dockIconPalette}
                className="dock-icon w-3"
              />
              <span className="dock-fold">
                <span className="dock-label">{nav[id]}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>

      <Popover.Root>
        {/* The visible time leads the name, so voice users can say what they see (WCAG 2.5.3) */}
        <Popover.Trigger
          className={`dock-clock shrink-0 font-mono text-label tracking-wide max-md:hidden ${pillClass}`}
        >
          <span>
            {home?.short} {home && clockTime(home.timeZone)}
          </span>
          <span className="sr-only"> · {dock.clock.label}</span>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            side={side}
            align="end"
            sideOffset={12}
            collisionPadding={16}
            aria-labelledby="clock-heading"
            className="dock-popover z-(--z-indicator) rounded-md border border-line bg-paper p-4 text-ink shadow-overlay"
          >
            <p id="clock-heading" className="font-display text-body font-bold">
              {dock.clock.heading}
            </p>
            <ul className="mt-3 flex flex-col gap-2">
              {dock.clock.cities.map((city) => (
                <li key={city.timeZone} className="flex items-baseline gap-3">
                  <span className="font-mono text-label tabular-nums">
                    {clockTime(city.timeZone)}
                  </span>
                  <span>
                    {city.name} · {city.note}
                  </span>
                </li>
              ))}
            </ul>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <LanguageSwitch
        target={otherLocale(locale)}
        label={languageSwitch.label}
        accessibleName={languageSwitch.accessibleName}
        variant="dock"
      />
    </nav>
  );
}
