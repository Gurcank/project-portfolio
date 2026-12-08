import { GithubActivity } from "@/components/about/GithubActivity";
import { NoteWriter } from "@/components/about/NoteWriter";
import { PatchBoard } from "@/components/about/PatchBoard";
import { ToolPuzzle } from "@/components/about/ToolPuzzle";
import "@/components/sections/about.css";
import { Fragment, type ReactNode } from "react";

import { CassetteChip } from "@/components/cassette/CassetteChip";
import { DecorSlot, RoomShelf } from "@/components/experience/DecorSlot";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { plane, planePalette } from "@/components/pixel/sprites/plane";
import { AtaturkPortrait } from "@/components/respect/AtaturkPortrait";
import { WaveText } from "@/components/markdown/WaveText";
import { readWords, wordCount } from "@/components/markdown/ReadText";
import { layoutStory, type Portrait, type ProjectView, type SiteCopy } from "@/lib/content";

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
 * shapes are empty until script measures where the note's phrase is. Decoration: the underlined phrase says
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

/**
 * A note's arrow and the underline both point at a phrase of the story (v10 fourth round, user: "metindeki
 * atıf edilen kısmı gösteren okları olan yeni şeyler yaz"): this is that phrase, matched to its note by
 * data-note. The underline is drawn by the pen too (about.css); without script it is simply there.
 */
function NoteTarget({ order, children }: { order: number; children: ReactNode }) {
  return (
    <span className="note-target" data-note={order}>
      {children}
    </span>
  );
}

function MarginNote({ text, order }: { text: string; order: number }) {
  const shown = noteText(text);
  return (
    // --chars: one pen step per letter (about.css); data-tilt: every other note leans the other way
    <span
      className="margin-note"
      data-note={order}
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
 * About (v5b; v8: no flag, notes under their sentence at every width; v10 third round: from lg the notes
 * are in the margin right of the story, level with their sentence). From lg: the Atatürk portrait in
 * its own frame on the left, near the top; the story, the job posting, education and the skill laptop
 * beside it, the notes' margin to its right. The portrait stays apart from any decor (SPEC §6). Below
 * the story, the collection: the tool puzzle with the GitHub calendar beside it, and the record shelf.
 * On a phone it is one column in reading order.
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
  const items = layoutStory(about.story, about.notes);

  // Where each piece of the story's own words starts, so the brightening runs through it as one passage
  const words = (item: (typeof items)[number]) =>
    item.kind === "text" || item.kind === "target" ? wordCount(item.text) : 0;
  const offsets = items.map((_, index) =>
    items.slice(0, index).reduce((sum, item) => sum + words(item), 0),
  );
  const storyTotal = items.reduce((sum, item) => sum + words(item), 0);

  const h3 = "font-display text-h3 font-bold";
  const { posting } = about;
  // "Başvur: Bana yaz": the tear-off strips repeat only what comes after the colon
  const strip = posting.apply.split(/:\s*/).at(-1) ?? posting.apply;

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
          <p className="about-story relative max-w-prose text-body-lg">
            {items.map((item, index) => {
              if (item.kind === "text") {
                // One passage: the brightening runs through the whole story, chips and notes aside
                return (
                  <Fragment key={index}>
                    {readWords(item.text, offsets[index], storyTotal)}
                  </Fragment>
                );
              }
              if (item.kind === "target")
                return (
                  <NoteTarget key={index} order={item.order}>
                    {readWords(item.text, offsets[index], storyTotal)}
                  </NoteTarget>
                );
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

          {/* v9 the goals as the next blank tape (GK-08); v10 fourth round (user: "hedeflerim kısmı pek
              içime sinmedi, fikir araştır"; decision: a reverse job posting): the posting I'd answer,
              written the other way round, as a notice pinned up in the room. What I'm looking for, what I
              bring, what I want to learn, where it leads; the tear-off strips at its foot are for the
              reader, and the real way to answer is the link to the contact section. Under it the road */}
          <h3 className={`mt-16 ${h3}`}>{about.goalsHeading}</h3>
          <article className="posting mt-8" aria-labelledby="posting-role">
            <span aria-hidden="true" className="posting-pin" />
            <p className="posting-kicker font-mono text-label font-bold tracking-wide uppercase">
              {posting.kicker}
            </p>
            <p
              id="posting-role"
              lang={locale === "tr" ? "en" : undefined}
              className="mt-3 font-display text-h2 font-black"
            >
              {posting.role}
            </p>
            <p className="mt-2 font-mono text-small text-ink-muted">{posting.meta}</p>
            <dl className="posting-body mt-6">
              <div>
                <dt className="posting-term">{posting.bring.heading}</dt>
                <dd>
                  <ul className="posting-list">
                    {posting.bring.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
              <div>
                <dt className="posting-term">{posting.learn.heading}</dt>
                <dd>{posting.learn.text}</dd>
              </div>
              <div>
                <dt className="posting-term">{posting.longTerm.heading}</dt>
                <dd>{posting.longTerm.text}</dd>
              </div>
            </dl>
            <a
              href="#contact"
              className="posting-apply mt-8 inline-flex min-h-12 items-center gap-2 px-6 font-medium"
            >
              {posting.apply}
              <span aria-hidden="true">→</span>
            </a>
            <span aria-hidden="true" className="posting-strips">
              {Array.from({ length: 7 }, (_, index) => (
                <span key={index} className="posting-strip font-note text-small">
                  {strip}
                </span>
              ))}
            </span>
          </article>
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
          {/* v10 (user: "github kısmını arka plana al"): GitHub is a calendar on the wall. Fourth round
              ("github kısmını araçların yanına koy"): beside the tool puzzle, level with its top; under
              it on smaller screens */}
          <div className="max-w-72 lg:col-span-3 lg:col-start-10 lg:max-w-none lg:self-start">
            <GithubActivity
              profileUrl={githubUrl}
              copy={about.github}
              headingClass={h3}
              locale={locale}
            />
          </div>
          {/* v3: the records on a shelf, face out, with the turntable and (v4) the CD player */}
          <RoomShelf name="about-shelf" className="lg:col-span-12" />
        </div>
      </div>
    </section>
  );
}
