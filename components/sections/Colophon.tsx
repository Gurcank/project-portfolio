import "@/components/sections/colophon.css";
import { DecorSlot, RoomFrame } from "@/components/experience/DecorSlot";
import type { CreditKind, CreditView, SiteCopy } from "@/lib/content";
import { WaveText } from "@/components/markdown/WaveText";

type ColophonProps = {
  heading: string;
  text: string;
  stats: SiteCopy["colophonStats"];
  credits: SiteCopy["credits"];
  groups: { kind: CreditKind; items: CreditView[] }[];
};

const externalLink = "underline underline-offset-4 hover:no-underline";

/** One credit on one line (v3, smaller): name and source, licence, who made it, where it is used. */
function Credit({ credit }: { credit: CreditView }) {
  return (
    <li className="py-1">
      <a href={credit.source} rel="noopener noreferrer" className={externalLink}>
        {credit.name}
        <span aria-hidden="true"> ↗</span>
      </a>
      {credit.license && (
        <>
          <span aria-hidden="true" className="text-ink-muted">
            {" · "}
          </span>
          {credit.licenseUrl ? (
            <a href={credit.licenseUrl} rel="noopener noreferrer" className={externalLink}>
              {credit.license}
            </a>
          ) : (
            credit.license
          )}
        </>
      )}
      {/* A long list of designers must wrap, not push the column wider */}
      <span className="wrap-anywhere text-ink-muted">
        {credit.author && ` · ${credit.author}`} · {credit.usedFor}
      </span>
    </li>
  );
}

/*
 * "How this site was made" (SPEC §5): the site's own short case study, and beside it (v8, user: "sağ
 * taraf çok boş") the four numbers of how it was made, the painting and the credits, read like the back
 * of a tape's J-card. Credits are grouped by kind; a kind with nothing in it is not shown (ROADMAP D5).
 * Every source and licence is a real link (SPEC §14.5).
 */
export function Colophon({ heading, text, stats, credits, groups }: ColophonProps) {
  return (
    <section id="colophon" aria-labelledby="colophon-heading" data-time="dusk">
      <div className="relative mx-auto grid max-w-page gap-16 px-(--gutter) pt-32 pb-24 md:pt-48 md:pb-32 lg:grid-cols-12 lg:gap-8">
        <DecorSlot name="colophon-right" side="right" at="bottom" />
        <DecorSlot name="colophon-low-right" side="right" />
        <div className="lg:col-span-6">
          <h2
            id="colophon-heading"
            className="font-display text-h1 font-black font-stretch-condensed"
          >
            <WaveText text={heading} />
          </h2>
          <p className="mt-8 max-w-prose text-lead">{text}</p>
        </div>

        <div className="flex flex-col gap-12 lg:col-span-5 lg:col-start-8 lg:pt-4">
          {/* The label under each number: dt first for reading order, shown under it */}
          <dl className="colophon-stats grid grid-cols-2">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-1 py-4">
                <dt className="font-mono text-label tracking-wide text-ink-muted uppercase">
                  {stat.label}
                </dt>
                <dd className="font-display text-h1 leading-tight font-black font-stretch-condensed">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
          <RoomFrame name="colophon-painting" />
          {/* v6 (user: "kredileri gizle, tıklanınca açılsın"): a native disclosure, closed by default. It
              works without script, the summary is a real button for keyboards and screen readers, and
              the browser's find-in-page still opens it */}
          <details id="credits" className="credits scroll-mt-24 text-small">
            <summary
              id="credits-heading"
              className="credits-toggle inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-sm border border-line px-3 font-mono text-label tracking-wide uppercase"
            >
              <span aria-hidden="true" className="credits-chevron">
                ▸
              </span>
              {credits.heading}
            </summary>
            <div className="mt-3 flex flex-col gap-3 border-t border-line pt-3">
              {groups.map((group) => (
                <section key={group.kind} aria-labelledby={`credits-${group.kind}`}>
                  <h4
                    id={`credits-${group.kind}`}
                    className="font-mono text-label tracking-wide text-ink-muted uppercase"
                  >
                    {credits.groups[group.kind]}
                  </h4>
                  <ul>
                    {group.items.map((credit) => (
                      <Credit key={credit.name} credit={credit} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}
