import { GithubActivity } from "@/components/about/GithubActivity";
import { NoteWriter } from "@/components/about/NoteWriter";
import { PatchBoard } from "@/components/about/PatchBoard";
import { ToolPuzzle } from "@/components/about/ToolPuzzle";
import "@/components/sections/about.css";
import { Fragment } from "react";

import { Cassette } from "@/components/cassette/Cassette";
import { CassetteChip } from "@/components/cassette/CassetteChip";
import { DecorSlot, RoomShelf } from "@/components/experience/DecorSlot";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { plane, planePalette } from "@/components/pixel/sprites/plane";
import { AtaturkPortrait } from "@/components/respect/AtaturkPortrait";
import { WaveText } from "@/components/markdown/WaveText";
import { readWords, wordCount } from "@/components/markdown/ReadText";
import {
  parseStory,
  type Portrait,
  type ProjectView,
  type SiteCopy,
  type StorySegment,
} from "@/lib/content";

type AboutProps = {
  heading: string;
  about: SiteCopy["about"];
  projects: ProjectView[];
  openLabel: string;
  portrait?: Portrait;
  /** The GitHub profile, for the activity grid and recent repositories (v3; v5b refreshed weekly) */
  githubUrl: string;
  locale: "tr" | "en";
};

/**
 * v5b: a drawn arrow replaces the arrow glyph in a note's text (the glyph stays in the content, as the
 * note's own pointer, but is not shown or read). Same words otherwise.
 */
const noteText = (text: string) => text.replace(/\s*[↑↓←→]\s*/g, " ").trim();

function NoteText({ text }: { text: string }) {
  return noteText(text);
}

/**
 * A hand-drawn arrow (v5b, INS-13 as on the reference site), drawn by NoteWriter: the pen-shaped body
 * and the two wings of its head are filled shapes (.margin-note-ink), uncovered by wide strokes along
 * their centre lines (.margin-note-pen, in the mask) when the note scrolls into view (about.css). The
 * shapes are empty until script measures where the note's chip is. Decoration: the note's place says
 * what it is about.
 */
function NoteArrow({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" className="margin-note-arrow" focusable="false">
      <defs>
        <mask
          id={id}
          className="margin-note-mask"
          maskUnits="userSpaceOnUse"
          x="-2000"
          y="-2000"
          width="4000"
          height="4000"
        >
          {[0, 1, 2].map((stroke) => (
            <path key={stroke} className="margin-note-pen" d="" pathLength={1} />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${id})`}>
        {[0, 1, 2].map((shape) => (
          <path key={shape} className="margin-note-ink" d="" />
        ))}
      </g>
    </svg>
  );
}

/*
 * The roadmap's trail in two shapes (about.css places the stops on the same pins, in percent of the box):
 * "wide" from md, 200 × 100, first stop top left, the second low in the middle, the last high on the
 * right, a loop on each leg; "tall" on a phone, 100 × 120, zigzagging down. Pins are where the stops'
 * text begins.
 */
const ROADMAP = {
  wide: {
    box: "0 0 200 100",
    pin: 2.2,
    pins: [
      [8, 10],
      [88, 70],
      [132, 14],
    ],
    trail:
      "M8 10 C0 30, 2 50, 20 54 C34 57, 46 40, 38 34 C30 28, 26 46, 40 54 C54 62, 70 60, 88 70 " +
      "C90 58, 96 46, 106 44 C120 42, 124 60, 112 60 C100 60, 104 40, 116 34 C124 30, 126 22, 132 14",
  },
  tall: {
    box: "0 0 100 120",
    pin: 2.6,
    pins: [
      [6, 6],
      [30, 52],
      [6, 104],
    ],
    trail:
      "M6 6 C2 20, 4 30, 20 32 C36 34, 40 24, 32 22 C22 20, 22 40, 30 52 " +
      "C34 66, 40 74, 28 80 C14 86, 12 72, 22 74 C32 76, 10 92, 6 104",
  },
} as const;

/** The plane's climb from the Łódź ticket, in px of its 200 × 140 box (about.css follows the same line) */
const FLIGHT = "M4 136 C40 132, 80 122, 110 94 C138 68, 158 32, 196 6";

type StoryItem = StorySegment | { kind: "note"; text: string; order: number };

/**
 * Places each note right after its chip, or after the last sentence for "end". Punctuation that follows
 * the chip stays with it: on a phone the note takes its own line, and a comma must not start the next one.
 */
function withNotes(segments: StorySegment[], notes: SiteCopy["about"]["notes"]): StoryItem[] {
  const items: StoryItem[] = [];
  // Characters already moved in front of a note, to drop from the start of the next text segment
  let skip = 0;
  let order = 0;
  segments.forEach((segment, index) => {
    if (segment.kind === "text") {
      const text = segment.text.slice(skip);
      skip = 0;
      if (text) items.push({ kind: "text", text });
      return;
    }
    items.push(segment);
    const note = notes.find((entry) => entry.after === segment.slug);
    if (!note) return;
    const next = segments[index + 1];
    const punctuation = next?.kind === "text" ? (/^[,.;:!?]+/.exec(next.text)?.[0] ?? "") : "";
    if (punctuation) items.push({ kind: "text", text: punctuation });
    items.push({ kind: "note", text: note.text, order: order++ });
    skip = punctuation.length;
  });
  const end = notes.find((entry) => entry.after === "end");
  if (end) items.push({ kind: "note", text: end.text, order });
  return items;
}

function MarginNote({ text, order }: { text: string; order: number }) {
  const shown = noteText(text);
  return (
    // --chars: one pen step per letter (about.css); data-tilt: every other note leans the other way
    <span
      className="margin-note"
      data-tilt={order % 2}
      style={{ ["--chars" as string]: Math.max(1, shown.length) }}
    >
      <NoteArrow id={`note-arrow-${order}`} />
      <span className="margin-note-text">
        <NoteText text={text} />
      </span>
    </span>
  );
}

/*
 * About (v5b; v8: no flag, notes under their sentence at every width). From lg: the Atatürk portrait in
 * its own frame on the left, near the top; the story, goals, education and the skill patch board beside
 * it, and (v10) the GitHub calendar on the wall to its right. The portrait stays apart from any decor
 * (SPEC §6). Below the story, the collection: the tool puzzle and the record shelf. On a phone it is one column in reading order.
 */
export function About({
  heading,
  about,
  projects,
  openLabel,
  portrait,
  githubUrl,
  locale,
}: AboutProps) {
  const items = withNotes(parseStory(about.story), about.notes);

  // Where each text piece starts in the story, so the brightening runs through it as one passage
  const offsets = items.map((_, index) =>
    items
      .slice(0, index)
      .reduce((sum, item) => (item.kind === "text" ? sum + wordCount(item.text) : sum), 0),
  );
  const storyTotal = items.reduce(
    (sum, item) => (item.kind === "text" ? sum + wordCount(item.text) : sum),
    0,
  );

  const h3 = "font-display text-h3 font-bold";
  // "GK-08 · Şubat 2027 · İstanbul": the code goes on the label's strip, the plan on the label itself
  const [goalsCode = "", ...goalsRest] = about.goalsTape.label.split(" · ");
  const goalsPlan = goalsRest.join(" · ");

  return (
    <section id="about" aria-labelledby="about-heading" data-time="sunset">
      <div className="relative mx-auto grid max-w-page gap-12 px-(--gutter) pt-24 pb-32 md:pt-32 md:pb-48 lg:grid-cols-12 lg:gap-8">
        <DecorSlot name="about-right" side="right" />
        <NoteWriter />
        {/* Mid-section: the bottom padding is where the day turns dark, and the stamp's label would fade */}
        <DecorSlot name="about-low-right" side="right" at="middle" />
        <h2 id="about-heading" className="font-display text-h1 font-black lg:col-span-12">
          <WaveText text={heading} />
        </h2>

        {/* Without a verified portrait there is no frame at all */}
        {portrait && (
          <div className="respect-frame max-w-48 lg:col-span-2 lg:col-start-1 lg:row-start-2 lg:max-w-none lg:self-start">
            <AtaturkPortrait portrait={portrait} caption={about.portraitCaption} />
          </div>
        )}

        <div className="lg:col-span-7 lg:col-start-3 lg:row-start-2">
          <p className="relative max-w-prose text-body-lg">
            {items.map((item, index) => {
              if (item.kind === "text") {
                // One passage: the brightening runs through the whole story, chips and notes aside
                return (
                  <Fragment key={index}>
                    {readWords(item.text, offsets[index], storyTotal)}
                  </Fragment>
                );
              }
              if (item.kind === "note")
                return <MarginNote key={index} text={item.text} order={item.order} />;
              const project = projects.find((tape) => tape.slug === item.slug);
              return project ? (
                <CassetteChip
                  key={index}
                  slug={project.slug}
                  color={project.color}
                  // A short name in a sentence stays in one piece; a wrapped chip reads as two
                  label={item.label.replaceAll(" ", "\u00a0")}
                  openLabel={openLabel}
                />
              ) : (
                <Fragment key={index}>{item.label}</Fragment>
              );
            })}
          </p>

          {/* v9 (user: "hedeflerim ve eğitim çok düz kalmış"): the goals as the next tape on the shelf,
              still blank (GK-08). v10 (user: "hedeflerim kısmını geliştirebiliriz"): the same cassette
              as on the shelf, its code and plan written on the label by hand, in an open case with a
              REC light waiting; the paragraph on the case's J-card. Under it the road there */}
          <h3 className={`mt-16 ${h3}`}>{about.goalsHeading}</h3>
          <div className="mt-6 flex flex-col gap-8 md:flex-row md:items-start">
            <div aria-hidden="true" className="goals-case shrink-0">
              <Cassette
                slug="goals"
                color="midnight"
                catalog={goalsCode}
                title={goalsPlan}
                className="goals-tape w-full"
              />
              <span lang="en" className="goals-rec font-mono text-label font-bold tracking-wide">
                <span className="goals-rec-dot" />
                REC
              </span>
              <span className="goals-note font-hand text-body">{about.goalsTape.note}</span>
            </div>
            <p className="goals-jcard max-w-prose">{about.goals}</p>
          </div>
          {/* The tape is decoration over the paragraph; its words are read here, with the roadmap */}
          <p className="sr-only">
            {about.goalsTape.label} · {about.goalsTape.note}
          </p>
          {/* v10 (user: "kronoloji kısmını dağınık yap: solda yamuk ilk adım, kesikli çizgi dönsün dönsün
              ortadaki 2. adıma gelsin, sonra döne döne sağdaki son adıma varsın"): the three stops
              scattered over a box of fixed shape, the dashed trail looping between them in an SVG of
              the same shape, so the loops stay round at every width. It draws itself as you scroll.
              On a phone the same idea runs down the page, zigzagging. The stops are still one list */}
          <div className="roadmap mt-12">
            {(["wide", "tall"] as const).map((shape) => (
              <svg
                key={shape}
                aria-hidden="true"
                focusable="false"
                viewBox={ROADMAP[shape].box}
                className={`roadmap-path roadmap-path-${shape}`}
              >
                <defs>
                  <mask
                    id={`roadmap-${shape}`}
                    className="roadmap-mask"
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width="220"
                    height="220"
                  >
                    <path d={ROADMAP[shape].trail} className="roadmap-reveal" pathLength={1} />
                  </mask>
                </defs>
                <path
                  d={ROADMAP[shape].trail}
                  className="roadmap-trail"
                  mask={`url(#roadmap-${shape})`}
                />
                {ROADMAP[shape].pins.map(([x, y], index) => (
                  <circle
                    key={index}
                    cx={x}
                    cy={y}
                    r={ROADMAP[shape].pin}
                    className={`roadmap-pin ${index === 2 ? "fill-cassette-mustard" : "fill-pine"}`}
                  />
                ))}
              </svg>
            ))}
            <ol className="roadmap-stops">
              {about.roadmap.map((stop) => {
                const [when = "", what = ""] = stop.split(" · ");
                return (
                  <li key={stop} className="roadmap-stop">
                    <span className="font-mono text-label tracking-wide text-ink-muted uppercase">
                      {when}
                    </span>
                    <span className="font-note text-body-lg">{what}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* v5b trail; v9: each place I study as a ticket. v10 (user: "biletler daha gerçekçi olsun,
              Okan'dan sonra Łódź'dan uçak kalksın"): a printed ticket with notches cut where the stub
              tears off, a perforation, a serial number in red, the airport code and a barcode on the
              stub, the year stamped over it. Over the second ticket a plane takes off as you scroll */}
          <h3 className={`mt-16 ${h3}`}>{about.education.heading}</h3>
          <ul className="tickets relative mt-6 grid gap-8 md:grid-cols-2 md:gap-6">
            {about.education.stops.map((stop, index) => {
              const [school = stop.name, programme = ""] = stop.name.split(/,\s*/);
              const [where, what, when] = about.education.fields;
              const year = /\d{4}/.exec(stop.dates)?.[0] ?? "";
              return (
                <li key={stop.name} className="ticket" data-ticket={index % 2}>
                  <div className="ticket-paper">
                    <div className="ticket-main">
                      <p className="ticket-head font-display font-bold">{school}</p>
                      <span aria-hidden="true" className="ticket-serial font-mono text-label">
                        No. 00{year}
                        {index + 1}
                      </span>
                      <dl className="ticket-body">
                        <div>
                          <dt>{where}</dt>
                          <dd>{stop.place}</dd>
                        </div>
                        {programme && (
                          <div>
                            <dt>{what}</dt>
                            <dd>{programme}</dd>
                          </div>
                        )}
                        <div>
                          <dt>{when}</dt>
                          {/* "2023 –" alone at a line end reads as unfinished: a word joiner after the dash */}
                          <dd>{stop.dates.replaceAll(" – ", " –⁠ ")}</dd>
                        </div>
                      </dl>
                      <span aria-hidden="true" className="ticket-stamp font-mono font-bold">
                        {year}
                      </span>
                    </div>
                    <span aria-hidden="true" className="ticket-stub">
                      <span className="ticket-code font-mono font-bold">
                        {index > 0 && <span>✈</span>}
                        <span>{stop.code}</span>
                      </span>
                      <span className="ticket-barcode" />
                    </span>
                  </div>
                </li>
              );
            })}
            {about.education.stops.length > 1 && (
              <li aria-hidden="true" className="ticket-flight">
                <svg viewBox="0 0 200 140" focusable="false" className="ticket-flight-trail">
                  <path d={FLIGHT} />
                </svg>
                <PixelSprite grid={plane} palette={planePalette} className="ticket-plane" />
              </li>
            )}
          </ul>

          {/* v5b: skills as patches; v8 (user: "tamamlanmış gibi hissettirmiyor"): all of them sewn on one
              canvas board, each group under its own woven label. No levels or bars: a self-rated
              "80% React" says nothing a reader can check */}
          <h3 className={`mt-16 ${h3}`}>{about.skills.heading}</h3>
          <PatchBoard groups={about.skills.groups} />
        </div>

        {/* v10 (user: "github kısmını arka plana al"): GitHub is a calendar on the wall beside the story,
            in the columns the story leaves free, staying in view as the story scrolls past. On a phone
            it comes after the story, small */}
        <div className="max-w-72 lg:col-span-3 lg:col-start-10 lg:row-start-2 lg:max-w-none">
          <div className="lg:sticky lg:top-32">
            <GithubActivity
              profileUrl={githubUrl}
              copy={about.github}
              headingClass={h3}
              locale={locale}
            />
          </div>
        </div>

        {/* The collection (v4): things gathered over the years, each in its own cell */}
        <div className="grid gap-16 lg:col-span-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 lg:col-start-3">
            <ToolPuzzle
              heading={about.tools.heading}
              items={about.tools.items}
              tidyLabel={about.tools.tidy}
              shuffleLabel={about.tools.shuffle}
              hint={about.tools.hint}
            />
          </div>
          {/* v3: the records on a shelf, face out, with the turntable and (v4) the CD player */}
          <RoomShelf name="about-shelf" className="lg:col-span-12" />
        </div>
      </div>
    </section>
  );
}
