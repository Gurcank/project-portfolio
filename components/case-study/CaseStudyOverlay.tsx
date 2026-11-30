"use client";

import "@/components/case-study/overlay.css";
import * as m from "motion/react-m";
import { Dialog } from "radix-ui";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

import { TapeProgress } from "@/components/case-study/TapeProgress";
import { TrackIndicator } from "@/components/case-study/TrackIndicator";
import { cassetteSurface } from "@/components/cassette/cassette-colors";
import { BeadWord, CutoutWord } from "@/components/craft/Cutout";
import { ExperienceBoundary } from "@/components/experience/ExperienceBoundary";
import { Emphasis } from "@/components/markdown/Emphasis";
import { trackCaseStudyOpen, type CaseStudySource } from "@/lib/analytics";
import { markOpenSource, ROUTE_EVENT, useLocationHash } from "@/lib/case-study-route";
import type { Project, ProjectCover, SiteCopy } from "@/lib/content";
import { fillTemplate, projectFromHash } from "@/lib/hash-route";

export type OverlayStudy = {
  slug: string;
  catalog: string;
  color: Project["color"];
  title: string;
  subtitle: string;
  credits: { role: string; year: string; team: string };
  /** v6: the shelf card's three highlights, repeated at the top of the case study */
  highlights: { hardest: string; useful: string; learned: string };
  readingTime: string;
  links: Project["links"];
  next: { slug: string; title: string };
  tracks: { id: string; title: string }[];
  /** Printed on the tape that plays in the deck (V2b) */
  cover?: ProjectCover["image"];
};

type CaseStudyOverlayProps = {
  studies: OverlayStudy[];
  panels: Record<string, ReactNode>;
  labels: SiteCopy["microcopy"]["overlay"];
  highlightLabels: SiteCopy["microcopy"]["highlights"];
  /** "Şu an: {section}": the page's indicator template, reused for the track being read */
  nowLabel: string;
};

// history.state key: how many tape entries we pushed, so closing can step back past all of them
const DEPTH_KEY = "caseStudyDepth";

function currentDepth(): number {
  const depth = (window.history.state as Record<string, unknown> | null)?.[DEPTH_KEY];
  return typeof depth === "number" ? depth : 0;
}

const STRING_PATH =
  "M0 13 C 6 3, 12 3, 18 11 S 30 21, 36 12 S 48 1, 54 11 S 66 22, 72 12 S 84 2, 90 10 S 98 16, 100 12";

/** The "next tape" string (v9): decoration over the link text, drawn with the path's own length. */
function NextString({ layer }: { layer: "back" | "front" }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 100 24"
      preserveAspectRatio="none"
      className={`case-next-string case-next-string-${layer}`}
    >
      <path d={STRING_PATH} pathLength={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/**
 * The tape player (ADR-11): the URL hash decides which case study is open.
 * Opening from the page pushes a history entry, so Back closes it; a shared `/#atamap` link opens it
 * directly and closing just clears the hash. Radix Dialog supplies the focus trap, Esc and inert background.
 */
export function CaseStudyOverlay({
  studies,
  panels,
  labels,
  highlightLabels,
  nowLabel,
}: CaseStudyOverlayProps) {
  const slugs = useMemo(() => studies.map((study) => study.slug), [studies]);
  const hash = useLocationHash();
  const active = projectFromHash(hash, slugs);

  // Keeps the last tape on screen while the closing animation plays (state adjusted during render)
  const [shown, setShown] = useState(active);
  if (active !== null && active !== shown) setShown(active);
  const study = studies.find((item) => item.slug === shown);

  const panelRef = useRef<HTMLDivElement>(null);
  // The page link that opened the tape (a shelf tape or a chip), so closing returns focus to it
  const openerRef = useRef<HTMLAnchorElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Links marked data-case-source open a tape through pushState, carrying the depth and the source
  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[data-case-source]");
      if (!(link instanceof HTMLAnchorElement)) return;
      const slug = projectFromHash(link.hash, slugs);
      if (!slug) return;
      event.preventDefault();
      const source = (link.dataset.caseSource as CaseStudySource) ?? "shelf";
      // "Next tape" lives inside the dialog and disappears with it: keep the page link that opened it
      if (!link.closest("[role=dialog]")) openerRef.current = link;
      markOpenSource(source === "shelf");
      const state = { ...(window.history.state ?? {}), [DEPTH_KEY]: currentDepth() + 1 };
      window.history.pushState(state, "", `#${slug}`);
      window.dispatchEvent(new Event(ROUTE_EVENT));
      trackCaseStudyOpen(slug, source);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [slugs]);

  // A shared link, a typed hash or a plain #slug anchor counts as a "hash" open
  useEffect(() => {
    function trackHashOpen() {
      const slug = projectFromHash(window.location.hash, slugs);
      if (!slug || currentDepth() > 0) return;
      markOpenSource(false);
      trackCaseStudyOpen(slug, "hash");
    }
    trackHashOpen();
    window.addEventListener("hashchange", trackHashOpen);
    return () => window.removeEventListener("hashchange", trackHashOpen);
  }, [slugs]);

  // "Next tape" keeps the dialog open: start the new tape from its title, not mid-scroll
  useEffect(() => {
    if (!active) return;
    panelRef.current?.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
  }, [active]);

  const close = useCallback(() => {
    const depth = currentDepth();
    if (depth > 0) {
      window.history.go(-depth);
      return;
    }
    const state = { ...(window.history.state ?? {}) };
    delete state[DEPTH_KEY];
    window.history.replaceState(state, "", window.location.pathname + window.location.search);
    window.dispatchEvent(new Event(ROUTE_EVENT));
  }, []);

  /*
   * v7, phones: the case study is a sheet that pulls down to close. Dragging the header bar moves the
   * sheet with the finger (a CSS variable, no re-render); let go past a fifth of the screen and it closes,
   * otherwise it springs back. Touch only: a mouse keeps the close button and Escape. Wide screens ignore
   * the variable (overlay.css), so nothing changes there.
   */
  const drag = useRef<{ start: number; distance: number } | null>(null);
  const setDrag = (distance: number) =>
    panelRef.current?.style.setProperty("--sheet-drag", `${Math.max(0, distance)}px`);
  function onSheetDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch") return;
    if ((event.target as Element).closest("button, a")) return;
    drag.current = { start: event.clientY, distance: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onSheetMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    drag.current.distance = event.clientY - drag.current.start;
    setDrag(drag.current.distance);
  }
  function onSheetUp() {
    if (!drag.current) return;
    const far = drag.current.distance > window.innerHeight / 5;
    drag.current = null;
    setDrag(0);
    if (far) close();
  }

  // "Kapat (Esc)" → "Kapat": the word on the close pill; the rest is the keycap beside it
  const closeWord = labels.close.replace(/\s*\(.*\)\s*$/, "");

  // Start on the title, not the close button: screen readers announce which tape is playing
  function focusTitle(event: Event) {
    event.preventDefault();
    titleRef.current?.focus({ preventScroll: true });
  }

  function returnFocusToTape(event: Event) {
    event.preventDefault();
    const opener = openerRef.current;
    openerRef.current = null;
    // A chip in Principles or About opens the same tape as the shelf: focus goes back where the reader was
    if (opener?.isConnected && opener.hash === `#${shown}`) opener.focus();
    else if (shown) document.getElementById(`cassette-${shown}`)?.focus();
  }

  return (
    <Dialog.Root open={active !== null} onOpenChange={(open) => !open && close()}>
      <Dialog.Portal>
        <Dialog.Content
          asChild
          aria-describedby={undefined}
          onOpenAutoFocus={focusTitle}
          onCloseAutoFocus={returnFocusToTape}
        >
          {/* layoutRoot: the panel is fixed, so Motion must not add page scroll when the reels fly in */}
          <m.div
            ref={panelRef}
            layoutRoot
            data-tape-color={study?.color}
            className="case-study-panel fixed inset-0 z-(--z-overlay) overflow-y-auto bg-paper text-ink"
          >
            {study && (
              <>
                <div
                  onPointerDown={onSheetDown}
                  onPointerMove={onSheetMove}
                  onPointerUp={onSheetUp}
                  onPointerCancel={onSheetUp}
                  className={`case-study-bar sticky top-0 z-(--z-nav) flex items-center justify-between gap-4 px-(--gutter) py-3 ${cassetteSurface[study.color]}`}
                >
                  {/* Phones: the grab handle that says the sheet pulls down */}
                  <span aria-hidden="true" className="case-study-handle" />
                  <span className="font-mono text-label tracking-wide">{study.catalog}</span>
                  <ExperienceBoundary name="tape-progress">
                    <TapeProgress
                      slug={study.slug}
                      color={study.color}
                      catalog={study.catalog}
                      title={study.title}
                      image={study.cover}
                      playing={active === study.slug}
                      containerRef={panelRef}
                    />
                  </ExperienceBoundary>
                  {/* v9 (user: "el işiyle yapılmış bir şey gibi olsun"): "Kapat" in magazine-cut
                      letters on a taped scrap of paper, a torn paper cross; " (Esc)" is still read */}
                  <span className="collage-tape">
                    <button type="button" onClick={close} className="collage-btn case-close">
                      <CutoutWord text={closeWord} />
                      <span className="sr-only">{labels.close.slice(closeWord.length)}</span>
                      <span aria-hidden="true" className="collage-x">
                        ×
                      </span>
                    </button>
                  </span>
                </div>

                {/* <article>, not <div>: it scopes the header and footer below to the case study; otherwise
                    they count as a second banner and contentinfo landmark next to the site's own */}
                <article className="mx-auto max-w-page px-(--gutter) pt-12 pb-24 md:pt-16">
                  {/* v6 (user: "projelerin sayfa düzenini gözden geçir"): two columns from lg. The story
                      on the left (title, one-line subtitle, links), the facts on the right as a ruled
                      table, then the three highlights from the shelf card, so the page answers "what was
                      hard, what works, what I learned" before the first track */}
                  <header className="grid gap-12 border-b border-line pb-12 lg:grid-cols-12 lg:gap-8">
                    {/* v8: the title on its own row across the page; in the left column it broke
                        inside the word ("ErasmusM / ap") */}
                    <Dialog.Title
                      ref={titleRef}
                      tabIndex={-1}
                      className="font-display text-display font-black tracking-tight wrap-anywhere font-stretch-condensed focus:outline-none lg:col-span-12"
                    >
                      {study.title}
                    </Dialog.Title>
                    <div className="flex flex-col gap-6 lg:col-span-7">
                      <p className="max-w-prose text-lead md:text-h3">
                        <Emphasis text={study.subtitle} />
                      </p>
                      {(study.links.live || study.links.source) && (
                        // v8 (user: "canlı site, kaynak kod linklerini siteye özgü temada düzenle"): two
                        // cassette labels. The live site on the tape's colour with a "playing" light,
                        // the source as an outlined label with code brackets
                        <ul className="flex flex-wrap gap-3">
                          {(
                            [
                              [study.links.live, labels.live, "live"],
                              [study.links.source, labels.source, "source"],
                            ] as const
                          ).map(([href, label, kind]) =>
                            href ? (
                              <li key={href}>
                                {/* v9: the product opens beside the case study, not instead of it */}
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  data-link={kind}
                                  className="case-link inline-flex min-h-12 items-center gap-3 px-4 font-mono text-label tracking-wide uppercase"
                                >
                                  <span aria-hidden="true" className="case-link-mark">
                                    {kind === "live" ? "●" : "</>"}
                                  </span>
                                  {label}
                                  <span aria-hidden="true">↗</span>
                                  <span className="sr-only"> {labels.newTab}</span>
                                </a>
                              </li>
                            ) : null,
                          )}
                        </ul>
                      )}
                    </div>

                    <div className="flex flex-col gap-8 lg:col-span-5 lg:col-start-8">
                      <dl className="flex flex-col font-mono text-label tracking-wide">
                        {(["role", "year", "team"] as const).map((key) => (
                          <div
                            key={key}
                            className="grid grid-cols-3 gap-4 border-t border-line py-3"
                          >
                            <dt className="text-ink-muted uppercase">{labels.credits[key]}</dt>
                            <dd className="col-span-2">{study.credits[key]}</dd>
                          </div>
                        ))}
                      </dl>
                      <p className="-mt-8 border-t border-b border-line py-3 font-mono text-label tracking-wide text-ink-muted">
                        {fillTemplate(labels.readTime, { time: study.readingTime })}
                      </p>
                      <dl className="case-highlights flex flex-col gap-4 rounded-md p-6">
                        {(["hardest", "useful", "learned"] as const).map((key) => (
                          <div key={key} className="flex flex-col gap-1">
                            <dt className="font-mono text-label tracking-wide uppercase">
                              {highlightLabels[key]}
                            </dt>
                            <dd className="text-lead">{study.highlights[key]}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </header>

                  <div className="pt-12">{panels[study.slug]}</div>
                  <ExperienceBoundary name="track-indicator">
                    <TrackIndicator
                      slug={study.slug}
                      tracks={study.tracks}
                      template={nowLabel}
                      containerRef={panelRef}
                    />
                  </ExperienceBoundary>

                  <footer className="mt-24 flex flex-col gap-4 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
                    {/* v9 (user: "ipler dolaşsın harflerin etrafında"): a string in the tape's colour
                        winds over and under the words, drawn once as it comes into view. No hover
                        change and the plain arrow cursor (user: "pointer'da hover efekti oluşuyor") */}
                    <a
                      href={`#${study.next.slug}`}
                      data-case-source="next"
                      className="case-next relative self-start font-display text-h3 font-black font-stretch-condensed"
                    >
                      <NextString layer="back" />
                      <span className="relative">
                        {fillTemplate(labels.next, { project: study.next.title })}
                        <span aria-hidden="true"> →</span>
                      </span>
                      <NextString layer="front" />
                    </a>
                    {/* v9: a friendship bracelet, one letter bead per character */}
                    <button
                      type="button"
                      onClick={close}
                      aria-label={labels.back}
                      className="bead-btn self-start md:self-auto"
                    >
                      <BeadWord text={labels.back} />
                    </button>
                  </footer>
                </article>
              </>
            )}
          </m.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
