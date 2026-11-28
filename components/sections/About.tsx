import { GithubActivity } from "@/components/about/GithubActivity";
import { NoteWriter } from "@/components/about/NoteWriter";
import { ToolBricks } from "@/components/about/ToolBricks";
import "@/components/sections/about.css";
import { Fragment } from "react";

import { CassetteChip } from "@/components/cassette/CassetteChip";
import { DecorSlot, RoomShelf } from "@/components/experience/DecorSlot";
import { AtaturkPortrait } from "@/components/respect/AtaturkPortrait";
import { TurkishFlag } from "@/components/respect/TurkishFlag";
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
 * A hand-drawn arrow, a single pen stroke with a two-line head (v5b, INS-13 as on the reference site):
 * it draws itself when the note scrolls into view (about.css). Decoration: the note's place says where
 * it points.
 */
function NoteArrow() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 40" className="margin-note-arrow" focusable="false">
      <path d="M60 30 C 46 34, 22 30, 10 10" pathLength={1} />
      <path d="M10 10 l 1 11 M10 10 l 10 5" pathLength={1} />
    </svg>
  );
}

type StoryItem = StorySegment | { kind: "note"; text: string };

/**
 * Places each note right after its chip, or after the last sentence for "end". Punctuation that follows
 * the chip stays with it: on a phone the note takes its own line, and a comma must not start the next one.
 */
function withNotes(segments: StorySegment[], notes: SiteCopy["about"]["notes"]): StoryItem[] {
  const items: StoryItem[] = [];
  // Characters already moved in front of a note, to drop from the start of the next text segment
  let skip = 0;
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
    items.push({ kind: "note", text: note.text });
    skip = punctuation.length;
  });
  const end = notes.find((entry) => entry.after === "end");
  if (end) items.push({ kind: "note", text: end.text });
  return items;
}

function MarginNote({ text }: { text: string }) {
  const shown = noteText(text);
  return (
    // --chars: one pen step per letter (about.css)
    <span className="margin-note" style={{ ["--chars" as string]: Math.max(1, shown.length) }}>
      <NoteArrow />
      <span className="margin-note-text">
        <NoteText text={text} />
      </span>
    </span>
  );
}

/** "Ürün yönetimi, proje yönetimi, Agile" → one patch per skill */
const patches = (items: string) =>
  items
    .split(/,\s*/)
    .map((item) => item.trim())
    .filter(Boolean);

/*
 * About (v5b). From lg: the Atatürk portrait in its own frame on the left, near the top; the story, goals,
 * education and the skill patches in the middle; handwritten notes in the right margin beside their
 * chips; the flag in its own frame on the right, lower down, like two frames hung at different heights.
 * The portrait and the flag stay apart from any decor (SPEC §6). Below the story, the collection: the
 * GitHub year, the tool bricks and the record shelf. On a phone it is one column in reading order.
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

  const h3 = "font-display text-h3 font-bold font-stretch-semi-condensed";

  return (
    <section id="about" aria-labelledby="about-heading" data-time="sunset">
      <div className="relative mx-auto grid max-w-page gap-12 px-(--gutter) pt-24 pb-32 md:pt-32 md:pb-48 lg:grid-cols-12 lg:gap-8">
        <DecorSlot name="about-right" side="right" />
        <NoteWriter />
        {/* Mid-section: the bottom padding is where the day turns dark, and the stamp's label would fade */}
        <DecorSlot name="about-low-right" side="right" at="middle" />
        <h2
          id="about-heading"
          className="font-display text-h1 font-black font-stretch-condensed lg:col-span-12"
        >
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
              if (item.kind === "note") return <MarginNote key={index} text={item.text} />;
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

          <h3 className={`mt-16 ${h3}`}>{about.goalsHeading}</h3>
          <p className="mt-4 max-w-prose">{about.goals}</p>

          {/* v5b: where I study, as two stops on a trail (it was an all-caps line under the story) */}
          <h3 className={`mt-16 ${h3}`}>{about.education.heading}</h3>
          <ol className="education-trail mt-6">
            {about.education.stops.map((stop) => (
              <li key={stop.name} className="education-stop">
                <span className="font-bold">{stop.name}</span>
                <span className="font-mono text-label tracking-wide text-ink-muted">
                  {/* "2023 –" alone at a line end reads as unfinished: a word joiner after the dash */}
                  {stop.dates.replaceAll(" – ", "\u00a0\u2013\u2060\u00a0")}
                </span>
              </li>
            ))}
          </ol>

          {/* v5b: skills as a patch collection, sewn on group by group. No levels or bars: a self-rated
              "80% React" says nothing a reader can check */}
          <h3 className={`mt-16 ${h3}`}>{about.skills.heading}</h3>
          <dl className="mt-6 flex flex-col gap-6">
            {about.skills.groups.map((group, groupIndex) => (
              <div key={group.label} className="flex flex-col gap-3">
                <dt className="font-mono text-label tracking-wide text-ink-muted uppercase">
                  {group.label}
                </dt>
                <dd>
                  <ul className="flex flex-wrap gap-3" data-patch-group={groupIndex % 4}>
                    {patches(group.items).map((skill) => (
                      <li key={skill} className="skill-patch">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {portrait && (
          <div className="respect-frame max-w-48 lg:col-span-2 lg:col-start-11 lg:row-start-2 lg:max-w-none lg:self-end">
            <TurkishFlag label={about.flagLabel} className="w-full rounded-sm" />
          </div>
        )}

        {/* The collection (v4): things gathered over the years, each in its own cell */}
        <div className="grid gap-16 lg:col-span-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <GithubActivity
              profileUrl={githubUrl}
              copy={about.github}
              headingClass={h3}
              locale={locale}
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <ToolBricks
              heading={about.tools.heading}
              items={about.tools.items}
              tidyLabel={about.tools.tidy}
            />
          </div>
          {/* v3: the records on a shelf, face out, with the turntable and (v4) the CD player */}
          <RoomShelf name="about-shelf" className="lg:col-span-12" />
        </div>
      </div>
    </section>
  );
}
