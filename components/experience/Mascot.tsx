"use client";

import "@/components/experience/mascot.css";
import { useEffect, useRef, useState, type RefObject } from "react";

import { PixelSprite } from "@/components/pixel/PixelSprite";
import {
  walkerPalette,
  walkerPass,
  walkerStand,
  walkerStepA,
  walkerStepB,
  walkerWave,
} from "@/components/pixel/sprites/avatar";
import type { PixelGrid } from "@/components/pixel/pixel";
import { useActiveSection } from "@/lib/active-section";
import { useMotionPaused } from "@/lib/experience-store";
import { useMediaQuery } from "@/lib/use-media-query";

// Pixels of scroll per frame of the walk, and how long after the last scroll the walker stands
const STRIDE = 24;
const REST_MS = 250;
// How much of the way to the reader's place the walker covers each frame: it eases in behind the scroll
const EASE = 0.18;

// The frames of the walk, drawn once each; mascot.css shows the one data-pose and data-step name
const FRAMES: readonly { name: string; grid: PixelGrid }[] = [
  { name: "stand", grid: walkerStand },
  { name: "a", grid: walkerStepA },
  { name: "pass", grid: walkerPass },
  { name: "b", grid: walkerStepB },
  { name: "wave", grid: walkerWave },
];

/** How far down the page the reader is, 0 → 1. */
function readingProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(1, window.scrollY / max) : 0;
}

/**
 * Moves the walker without rendering React on scroll (v10 fourth round, user: "daha smooth olsun"): its
 * place (--walk) eases towards the reader's every animation frame until it arrives, and its pose and
 * step are attributes on the element, so each scroll only writes a style and two attributes.
 */
function useWalk(
  walker: RefObject<HTMLDivElement | null>,
  shown: boolean,
  still: boolean,
  waving: boolean,
) {
  useEffect(() => {
    const element = walker.current;
    if (!shown || !element) return;
    if (still) {
      element.style.setProperty("--walk", "1");
      return;
    }
    let target = readingProgress();
    let place = target;
    let frame = 0;
    let rest = 0;
    let moving = false;
    element.style.setProperty("--walk", place.toFixed(4));

    const tick = () => {
      place += (target - place) * EASE;
      if (Math.abs(target - place) < 0.0005) place = target;
      element.style.setProperty("--walk", place.toFixed(4));
      frame = place === target && !moving ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      target = readingProgress();
      moving = true;
      if (!waving) {
        element.dataset.pose = "step";
        element.dataset.step = String(Math.floor(window.scrollY / STRIDE) % 4);
      }
      window.clearTimeout(rest);
      rest = window.setTimeout(() => {
        moving = false;
        if (!waving) element.dataset.pose = "stand";
      }, REST_MS);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(rest);
    };
  }, [walker, shown, still, waving]);
}

/** True once the footer's camp (V8) is on screen: there the sitting avatar takes over from the walker. */
function useAtCamp() {
  const [atCamp, setAtCamp] = useState(false);
  useEffect(() => {
    const camp = document.querySelector(".nature");
    if (!camp) return;
    const observer = new IntersectionObserver(([entry]) => setAtCamp(!!entry?.isIntersecting), {
      // Almost the whole camp: Contact sits just above it, and the walker waves there first
      threshold: 0.95,
    });
    observer.observe(camp);
    return () => observer.disconnect();
  }, []);
  return atCamp;
}

/**
 * The avatar's journey (V5, INS-20; replaces the D7 plant): a small pixel Gürcan walks down a trail in
 * the left gutter as the page is read, stepping as the reader scrolls, stands when the reader stops and
 * waves in Contact. In the footer the camp scene takes over (V8). Decor: hidden from assistive tech and
 * never clickable. Loaded only on wide screens (MascotLoader), and not over the hero.
 * Reduced motion and "pause motion": it stands still at the foot of the trail.
 */
export default function Mascot() {
  const section = useActiveSection();
  const paused = useMotionPaused();
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const still = paused || reduce;
  const atCamp = useAtCamp();
  const walker = useRef<HTMLDivElement>(null);
  const shown = section !== "top" && !atCamp;
  const waving = !still && section === "contact";
  useWalk(walker, shown, still, waving);

  if (!shown) return null;
  return (
    <div
      ref={walker}
      aria-hidden="true"
      data-pose={waving ? "wave" : "stand"}
      data-step="0"
      className="mascot pointer-events-none fixed top-0 left-2 z-(--z-indicator)"
    >
      <span className="mascot-trail" />
      <span className="mascot-walker w-6">
        {FRAMES.map(({ name, grid }) => (
          <span key={name} className="mascot-frame" data-frame={name}>
            <PixelSprite grid={grid} palette={walkerPalette} className="w-full" />
          </span>
        ))}
      </span>
    </div>
  );
}
