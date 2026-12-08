import "@/components/sections/principles.css";
import type { CSSProperties } from "react";

import { PrinciplesCrowd } from "@/components/decor/PrinciplesCrowd";
import { DecorSlot, RoomFrame, RoomShelf } from "@/components/experience/DecorSlot";
import { CassetteChip } from "@/components/cassette/CassetteChip";
import type { PrincipleView, SiteCopy } from "@/lib/content";
import { WaveText } from "@/components/markdown/WaveText";
import { cassetteSurface } from "@/components/cassette/cassette-colors";

type PrinciplesProps = {
  heading: string;
  opening: string;
  labels: SiteCopy["principleLabels"];
  principles: PrincipleView[];
  openLabel: string;
};

// Each card lies a little crooked on the pile, always the same way (never random: no layout shift)
const TILTS = [-0.8, 0.6, -0.4, 0.9, -0.6, 0.3, -0.9, 0.5, -0.3] as const;

/*
 * "How I decide" (SPEC §8, INS-14): nine "when this happens → I do this" rules, each with the tape that
 * taught it. v5b: each rule is a cassette label (J-card) that sticks as you scroll, the next one sliding
 * up over it, so the rules stack like tapes on a pile (CSS sticky, no script; every word stays in the
 * page). v10 (user 2026-12-07): the sentence that had a screen of its own is one line under the heading
 * now, and each card names its parts, "when" and "I do"; under them the project the rule came from, as
 * its chip (fourth round: no "proof" label, no little tape). The rules have no ranking, so the list is
 * not a numbered one.
 */
export function Principles({ heading, opening, labels, principles, openLabel }: PrinciplesProps) {
  // Every card's view timeline is visible to the whole list, so a card can dim as the next one covers it
  const timelines = principles.map((_, index) => `--principle-${index}`).join(", ");

  return (
    <section id="principles" aria-labelledby="principles-heading" data-time="afternoon">
      {/* V5: a crowd passing at the foot of the section (decor) */}
      <PrinciplesCrowd />
      <div className="relative mx-auto max-w-page px-(--gutter)">
        <DecorSlot name="principles-top-right" side="right" />
        <DecorSlot name="principles-right" side="right" at="bottom" />

        <div className="py-24 md:py-32">
          <div className="flex items-end gap-8">
            <div className="lg:w-3/4">
              <h2 id="principles-heading" className="font-display text-h1 font-black">
                <WaveText text={heading} />
              </h2>
              <p className="mt-4 max-w-prose font-accent text-lead text-ink-muted italic md:mt-6">
                {opening}
              </p>
            </div>
            {/* v3: a painting on the wall beside the heading, in the quarter it leaves free */}
            <RoomFrame name="principles-painting" className="ml-auto" />
          </div>

          <ul
            className="principle-stack mt-12 md:mt-16"
            style={{ ["--timelines" as string]: timelines } as CSSProperties}
          >
            {principles.map((principle, index) => (
              <li
                key={principle.order}
                className="principle-label"
                style={
                  {
                    ["--i" as string]: index,
                    ["--tilt" as string]: `${TILTS[index % TILTS.length]}deg`,
                    ["--self" as string]: `--principle-${index}`,
                    ["--next" as string]: `--principle-${index + 1}`,
                  } as CSSProperties
                }
              >
                <div className="principle-card">
                  {/* The label's coloured spine: the tape that taught this rule */}
                  <span
                    aria-hidden="true"
                    className={`principle-spine ${cassetteSurface[principle.project.color]}`}
                  />
                  <div className="grid flex-1 gap-6 p-6 md:p-8 lg:grid-cols-12 lg:gap-8">
                    <div className="lg:col-span-5">
                      <p className="principle-key font-mono text-label tracking-wide text-ink-muted uppercase">
                        {labels.when}
                      </p>
                      <p className="principle-when mt-2 font-display text-h3 font-bold">
                        {principle.condition}
                        {/* No-break space: the arrow never ends up alone on the next line */}
                        <span aria-hidden="true">{" →"}</span>
                      </p>
                    </div>
                    <div className="flex flex-col items-start lg:col-span-7">
                      <p className="principle-key font-mono text-label tracking-wide text-ink-muted uppercase">
                        {labels.action}
                      </p>
                      <p className="mt-2 max-w-prose text-lead">{principle.action}</p>
                      {/* v10 fourth round (user: "ilkeler kısmındaki Kanıt ve kaset logosunu kaldır"):
                          no label and no little tape; the project the rule came from is a plain link */}
                      <p className="mt-6">
                        <CassetteChip
                          slug={principle.project.slug}
                          color={principle.project.color}
                          label={principle.project.title}
                          openLabel={openLabel}
                        />
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {/* v3: more of the room: the rest of the films, a map, boots for the trail */}
          <RoomShelf name="principles-shelf" className="mt-16" />
        </div>
      </div>
    </section>
  );
}
