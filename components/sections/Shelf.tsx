import "@/components/cassette/shelf.css";
import { DecorSlot, RoomShelf } from "@/components/experience/DecorSlot";
import { cassetteSurface } from "@/components/cassette/cassette-colors";
import { CassetteCover } from "@/components/cassette/CassetteCover";
import type { ProjectView, SiteCopy } from "@/lib/content";
import { WaveText } from "@/components/markdown/WaveText";

type ShelfProps = {
  heading: string;
  projects: ProjectView[];
  openLabel: string;
  /** v5b: "En zor" / "En işe yarar" / "Öğrendiğim" */
  highlightLabels: SiteCopy["microcopy"]["highlights"];
};

/*
 * The signature element (SPEC §8): seven tapes, each a real link to its case study hash.
 * Desktop shows spines + one cover card (hover or keyboard focus picks it, shelf.css);
 * mobile shows the same items as label cards with the card text always visible.
 */
export function Shelf({ heading, projects, openLabel, highlightLabels }: ShelfProps) {
  // "{project} case study'sini aç" → words around the tape name, read but not shown
  const [labelBefore = "", labelAfter = ""] = openLabel.split("{project}");

  return (
    <section id="work" aria-labelledby="work-heading" data-time="noon">
      <div className="relative mx-auto max-w-page px-(--gutter) py-24 md:py-32">
        <DecorSlot name="work-right" side="right" />
        <h2 id="work-heading" className="font-display text-h1 font-black">
          <WaveText text={heading} />
        </h2>

        <ul
          data-reveal=""
          className="shelf-list land mt-12 flex gap-4 md:mt-16 lg:flex-row lg:items-end lg:gap-0"
        >
          {projects.map((project, index) => (
            <li
              key={project.slug}
              style={{ ["--i" as string]: index }}
              data-featured={project.featured || undefined}
              className="shelf-item relative flex gap-4 rounded-md border border-line p-3 lg:border-0 lg:p-0"
            >
              <a
                id={`cassette-${project.slug}`}
                href={`#${project.slug}`}
                data-case-source="shelf"
                className={`shelf-spine flex w-12 shrink-0 flex-col items-center justify-between rounded-sm py-3 lg:h-128 lg:w-16 lg:py-4 xl:h-112 ${cassetteSurface[project.color]}`}
              >
                {/* The accessible name is built from the visible spine text plus the hidden template words,
                    so what voice users see is always part of what they can say (WCAG 2.5.3) */}
                <span className="sr-only">{labelBefore}</span>
                {/* v10 (user: "GK-01 gibi kodlar çok garip duruyor"): one paper label on the spine, as on a
                    real tape case: the code written on it by hand, the title under it on desktop */}
                <span className="shelf-spine-label">
                  <span className="font-hand text-small font-bold whitespace-nowrap">
                    {project.catalog}
                  </span>{" "}
                  <span className="shelf-spine-title shelf-spine-name sr-only font-display text-h3 font-black lg:not-sr-only">
                    {project.study.title}
                  </span>
                </span>
                <span className="sr-only">{labelAfter}</span>
                {project.featured && (
                  <span aria-hidden="true" className="text-lead">
                    ★
                  </span>
                )}
              </a>

              <div className="shelf-card min-w-0 flex-1 py-1">
                {/* A smaller cover keeps cover + text within the spine height, so the card never runs past the shelf
                    (v5b: half the card wide, to leave room for the three highlights) */}
                <div className="mb-4 hidden w-1/2 lg:block">
                  <CassetteCover
                    slug={project.slug}
                    catalog={project.catalog}
                    title={project.study.title}
                    color={project.color}
                    image={project.cover?.image}
                  />
                </div>
                {/* wrap-anywhere: one long Turkish word must break rather than push the page sideways */}
                <h3 className="font-display text-h3 font-black wrap-anywhere">
                  {project.study.title}
                </h3>
                <p className="mt-2 max-w-prose">{project.study.card.problem}</p>
                <p className="mt-3 font-mono text-label tracking-wide text-ink-muted">
                  {project.study.card.credits}
                </p>
                {/* v5b: the three parts worth remembering, instead of one line of numbers */}
                <dl className="mt-3 flex flex-col gap-1">
                  {(["hardest", "useful", "learned"] as const).map((key) => (
                    <div key={key} className="flex flex-col xl:flex-row xl:items-baseline xl:gap-3">
                      <dt className="shrink-0 font-mono text-label tracking-wide text-ink-muted uppercase">
                        {highlightLabels[key]}
                      </dt>
                      <dd className="wrap-anywhere">{project.study.card.highlights[key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </li>
          ))}
        </ul>
        {/* v3: the wall shelf beside the tapes: books, a globe, a camera, a plant and a lamp */}
        <RoomShelf name="work-shelf" className="mt-16" />
      </div>
    </section>
  );
}
