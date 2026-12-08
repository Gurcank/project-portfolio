import { defineCollection, defineConfig, s } from "velite";

import { checkAboutLinks, checkCredits, checkPrinciples } from "./lib/content/integrity";
import { hasMalformedChip, storyPlainText } from "./lib/content/story";
import { parseTracks } from "./lib/content/tracks";
import { isLocale, locales } from "./lib/i18n";
import { countWords, hasSingleEmphasis, stripEmphasis } from "./lib/text";

/*
 * Content schemas (ARCHITECTURE §3). A rule broken in content/ fails the build,
 * so the live site stays on the previous version. The site schema grows slice by slice:
 * each slice adds only the fields it renders, so no slice has to ship copy for sections that don't exist yet.
 */

const emphasized = (max?: number) =>
  s
    .string()
    .refine(hasSingleEmphasis, "needs exactly one *emphasis* (CONTENT §0)")
    .refine((value) => max === undefined || stripEmphasis(value).length <= max, {
      message: `longer than ${max} characters (CONTENT §0)`,
    });

// CONTENT §0 budgets: buttons and labels ≤ 3 words, errors and empty states ≤ 15 words
const words = (max: number) =>
  s.string().refine((value) => countWords(value) <= max, `more than ${max} words (CONTENT §0)`);
const button = words(3);
const message = words(15);
const navItem = button.pipe(s.string().max(16));

// Templates such as "{project} case study'sini aç": the placeholder is filled in by the component
const withPlaceholder = (name: string) =>
  s.string().refine((value) => value.includes(`{${name}}`), `needs the {${name}} placeholder`);

const profile = defineCollection({
  name: "Profile",
  pattern: "profile.yaml",
  single: true,
  schema: s.object({
    name: s.string().max(60),
    email: s.string().email(),
    linkedin: s.string().url(),
    github: s.string().url(),
  }),
});

const creditKinds = ["font", "photo", "art", "asset", "ai", "data"] as const;
// Every family lib/fonts.ts loads must be credited (SPEC §14.5)
const fontNames = ["Fraunces", "Atkinson Hyperlegible Next", "Geist Mono", "Kalam"];

const site = defineCollection({
  name: "SiteCopy",
  pattern: "site/*.yaml",
  schema: s
    .object({
      path: s.path(),
      meta: s.object({ title: s.string().max(60), description: s.string().max(160) }),
      // 16: name + nav item + language button still share one row at 320px (/break-ui)
      nav: s.object({
        work: navItem,
        principles: navItem,
        about: navItem,
        colophon: navItem,
        contact: navItem,
      }),
      hero: s.object({
        role: emphasized(60),
        label: s.string().max(80),
        primaryCta: button.pipe(s.string().max(24)),
        // V3 (CONTENT §4): two short sentences beside the pixel avatar
        whoami: s.array(s.string().max(140)).length(2),
        // D10 intro: no copy since v10 (scribbles, a stamp and a click mark; Intro.tsx)
        // D9 work desk (CONTENT §4): decor beside the hero
        desk: s.object({
          notification: s
            .string()
            .max(40)
            .refine(
              (value) => value.split(" · ").length === 2,
              "notification needs SOURCE · MESSAGE",
            ),
          // The Claude Code terminal and the ticket easter egg (v10 third round: the desk has no notes)
          terminal: s.array(s.string().max(28)).min(1).max(4),
          // v10: Claude Code at work, under the prompt (✻ is drawn by the component)
          thinking: s.string().max(20),
          egg: s.string().max(28),
        }),
        // v6: the label drawn as a classified file: a tab, a stamp, a name for each of the three parts
        dossier: s.object({
          tab: s.string().max(12),
          stamp: s.string().max(12),
          fields: s.array(s.string().max(12)).length(3),
        }),
      }),
      // 40: keeps a section heading to three lines at 375px (/break-ui)
      sections: s.object({
        work: emphasized(40),
        principles: emphasized(40),
        // "Hakkımda" / "About": the one heading CONTENT §5 gives no accent word
        about: s.string().max(40),
        // "Bu site nasıl yapıldı" / "How this site was made": no accent word in CONTENT §5 either
        colophon: s.string().max(40),
        contact: emphasized(40),
      }),
      // v10: the lead line under "How I decide" (it was INS-18's screen of its own)
      principlesOpening: s.string().max(90),
      // v10: what each part of a principle card is: the situation and what I do (fourth round: the
      // project link stands on its own, no "proof" label)
      principleLabels: s.object({
        when: s.string().max(16),
        action: s.string().max(16),
      }),
      // CONTENT §0: ≤ 250 words
      colophon: words(250),
      // v8: the numbers beside it (right column), value big, label small
      colophonStats: s
        .array(s.object({ value: s.string().max(6), label: s.string().max(24) }))
        .min(1)
        .max(4),
      credits: s.object({
        heading: button,
        // A label per kind of credit; a kind used in credits.yaml without a label fails in prepare
        groups: s.record(s.enum(creditKinds), button),
      }),
      about: s.object({
        // CONTENT §0: ≤ 120 words as read (chip labels count, link syntax doesn't)
        story: s
          .string()
          .refine((value) => !hasMalformedChip(value), "broken chip: write [Label](#slug)")
          .refine(
            (value) => countWords(storyPlainText(value)) <= 120,
            "more than 120 words (CONTENT §0)",
          ),
        // A handwritten aside bound to a phrase of the story (v10 fourth round): the target must be in
        // the story's own text, never ATAMap's (a cross-file rule, checked in prepare)
        notes: s
          .array(s.object({ target: s.string().min(3).max(60), text: s.string().max(60) }))
          .max(4),
        // v5b: where I study, as a two-stop trail (the all-caps credentials line before it)
        education: s.object({
          heading: button,
          // v9: each stop is a ticket: "School, programme" + city + dates under three field labels
          stops: s
            .array(
              s.object({
                name: s.string().max(70),
                place: s.string().max(24),
                dates: s.string().max(30),
                // v10: the airport code printed on the ticket's stub (decor; the place is read above)
                code: s.string().length(3),
              }),
            )
            .min(1)
            .max(4),
          fields: s.array(s.string().max(12)).length(3),
        }),
        goalsHeading: button,
        // v10 fourth round: the goals as a reverse job posting, then the three-stop roadmap
        posting: s.object({
          kicker: s.string().max(16),
          role: s.string().max(32),
          meta: s.string().max(120),
          bring: s.object({
            heading: s.string().max(32),
            items: s.array(s.string().max(100)).min(1).max(4),
          }),
          learn: s.object({ heading: s.string().max(32), text: s.string().max(120) }),
          longTerm: s.object({ heading: s.string().max(32), text: s.string().max(80) }),
          apply: s.string().max(32),
        }),
        roadmap: s
          .array(
            s
              .string()
              .max(60)
              .refine((value) => value.split(" · ").length === 2, "roadmap stop needs WHEN · WHAT"),
          )
          .length(3),
        // From the CV (user decision, 2026-11-27): one row per group, the items as one written list
        skills: s.object({
          heading: button,
          groups: s
            .array(s.object({ label: s.string().max(32), items: s.string().max(140) }))
            .min(1)
            .max(6),
        }),
        // v3: the GitHub calendar's heading and its one sentence ({count})
        github: s.object({
          heading: button,
          summary: s
            .string()
            .max(60)
            .refine((value) => value.includes("{count}"), "summary needs {count}"),
        }),
        // V6: tool names; each must have a logo in public/tools (unit test)
        tools: s.object({
          heading: button,
          items: s.array(s.string().max(20)).min(1).max(12),
          // v4: the desk toggle that squares the scattered cards ("Toparla" / "Tidy up")
          tidy: button,
          // v9: scatters the puzzle again
          shuffle: button,
          // v8: one line under the heading that says the pieces fit together
          hint: s.string().max(40),
        }),
        portraitCaption: s.string().max(120),
      }),
      microcopy: s.object({
        skipToContent: button,
        languageSwitch: s.object({ label: s.string().length(2), accessibleName: button }),
        contact: s.object({
          copyEmail: button,
          copied: button,
          copyFailed: message,
          linkedin: button,
          github: button,
        }),
        // pill: the cursor's decorative "▶ Open" over a tape (CONTENT §8); the link keeps the real name
        cassette: s.object({ open: withPlaceholder("project"), pill: button }),
        // v5b: the three highlight labels on each shelf card
        highlights: s.object({ hardest: button, useful: button, learned: button }),
        // The case study's "Now: A1 · …" track indicator (CONTENT §8)
        indicator: s.object({ current: withPlaceholder("section") }),
        // V2 dock: its name for screen readers, the first link (v10: the globe is "Intro"), and the clock
        dock: s.object({
          label: button,
          intro: navItem,
          clock: s.object({
            // An accessible name, not a visible label
            label: s.string().max(60),
            heading: button,
            // Home first: its short code and time are what the dock shows
            cities: s
              .array(
                s.object({
                  name: s.string().max(20),
                  short: s.string().max(4),
                  note: s.string().max(40),
                  // IANA zone, read by Intl.DateTimeFormat in the browser
                  timeZone: s.string().regex(/^[A-Za-z]+\/[A-Za-z_]+$/),
                }),
              )
              .length(2),
          }),
        }),
        // D7 walkman and pause control (CONTENT §8)
        walkman: s.object({
          // "TV: this visit's pick" — an accessible name, not a button label (v4: the TV)
          label: s.string().max(60),
          // Over the pick when it shows: "This visit's pick"
          heading: button,
          result: withPlaceholder("title")
            .pipe(withPlaceholder("year"))
            .pipe(withPlaceholder("kind")),
          kinds: s.object({ film: button, song: button }),
          empty: message,
        }),
        motion: s.object({ pause: button, resume: button }),
        overlay: s.object({
          sideA: button,
          sideB: button,
          close: button,
          readTime: withPlaceholder("time"),
          live: button,
          source: button,
          // v9: read after a link that opens in a new tab
          newTab: s.string().max(40),
          next: withPlaceholder("project"),
          // no word budget: the approved "Back to the shelf" is four words
          back: s.string().max(24),
          credits: s.object({ role: button, year: button, team: button }),
          tracklist: button,
          liner: button,
        }),
      }),
      // cta has no word budget: the approved "Back to the shelf" is four words
      notFound: s.object({ title: message, body: message, cta: s.string().max(24) }),
      footer: s.object({
        copyright: s.string().max(60),
        madeIn: s.string().max(80),
        credits: button,
      }),
    })
    .transform(({ path, ...rest }, { addIssue }) => {
      const locale = path.replace(/^site\//, "");
      if (!isLocale(locale)) {
        addIssue({ code: "custom", message: `site/${locale}.yaml is not a supported locale` });
        return { ...rest, locale: "tr" as const };
      }
      return { ...rest, locale };
    }),
});

const projectSlugs = [
  "erasmusmap",
  "novera-mobility",
  "seeyournextstep",
  "atamap",
  "iklim-krizi",
  "nature-sport-handbook",
  "idddergi",
] as const;
const cassetteColors = [
  "mustard",
  "terracotta",
  "midnight",
  "burgundy",
  "petrol",
  "olive",
  "rose",
] as const;

const l10n = (max: number) => s.object({ tr: s.string().max(max), en: s.string().max(max) });

// A screenshot of one of my sites: alt text in both languages; third-party content visible in the shot
// (map tiles, photos, a magazine cover) is credited next to it
const screenshot = s.object({
  image: s.image(),
  alt: l10n(180),
  credit: l10n(80).optional(),
});

const projects = defineCollection({
  name: "Project",
  pattern: "projects/*/project.yaml",
  schema: s
    .object({
      path: s.path(),
      catalog: s.string().regex(/^GK-\d{2}$/, "catalog numbers look like GK-01"),
      order: s.number().int().min(1).max(7),
      featured: s.boolean(),
      color: s.enum(cassetteColors),
      year: s.number().int().min(2000).max(2100),
      // SPEC §6: no humour, margin notes or playful microcopy for this tape
      respectful: s.boolean(),
      // A missing link is simply not shown (CONTENT §10)
      links: s.object({ live: s.string().url().optional(), source: s.string().url().optional() }),
      // v10: the live site's own icon, copied from the project's repository (the owner's work); without
      // one the link shows a globe
      favicon: s.file().optional(),
      // A screenshot of the live site (ADR-12); without one the shelf keeps the typographic cover
      cover: screenshot.optional(),
      // v4: the same site on a phone, beside the cover in the case study
      phone: screenshot.optional(),
      // v5: an 8-second silent loop of the live site (VP9 WebM), played on request; the label describes
      // what it shows and is its visible caption
      video: s.object({ file: s.file(), label: l10n(140) }).optional(),
    })
    .transform(({ path, ...rest }, { addIssue }) => {
      const slug = path.split("/")[1] ?? "";
      const known = projectSlugs.find((candidate) => candidate === slug);
      if (!known) addIssue({ code: "custom", message: `unknown project folder "${slug}"` });
      return { ...rest, slug: known ?? projectSlugs[0] };
    }),
});

const caseStudies = defineCollection({
  name: "CaseStudy",
  pattern: "projects/*/{tr,en}.md",
  schema: s
    .object({
      path: s.path(),
      title: s.string().max(40),
      subtitle: emphasized(70),
      // CONTENT §0 budgets; credits is "ROLE · YEAR · TEAM", shown as three labelled parts
      card: s.object({
        problem: s.string().max(90),
        credits: s
          .string()
          .max(60)
          .refine((value) => value.split(" · ").length === 3, "credits need ROLE · YEAR · TEAM"),
        // v5b: the hardest part, the most useful part, and what it taught me (labels in site copy)
        highlights: s.object({
          hardest: s.string().max(50),
          useful: s.string().max(50),
          learned: s.string().max(50),
        }),
      }),
      liner: s.string().max(300),
      body: s.raw(),
    })
    .transform(({ path, body, ...rest }, { addIssue }) => {
      const [, slug = "", locale = ""] = path.split("/");
      const fallback = {
        ...rest,
        slug,
        locale: "tr" as const,
        tracks: [],
        words: 0,
        readingTime: "0:00",
      };
      if (!isLocale(locale)) {
        addIssue({ code: "custom", message: `${path}.md is not a supported locale` });
        return fallback;
      }
      try {
        return { ...rest, slug, locale, ...parseTracks(body, locale) };
      } catch (error) {
        addIssue({ code: "custom", message: `${path}.md: ${(error as Error).message}` });
        return { ...fallback, locale };
      }
    }),
});

// content/principles.yaml is one list: each item is a principle (CONTENT §5 budgets)
const principles = defineCollection({
  name: "Principle",
  pattern: "principles.yaml",
  schema: s.object({
    order: s.number().int().min(1),
    project: s.enum(projectSlugs),
    condition: l10n(70),
    action: l10n(120),
  }),
});

// Atatürk portrait: null until a verified public-domain file is in place, and then it needs its source
// content/credits.yaml (ARCHITECTURE §3): one list, grouped by kind on the page
const credits = defineCollection({
  name: "Credit",
  pattern: "credits.yaml",
  schema: s.object({
    kind: s.enum(creditKinds),
    name: s.string().max(60),
    author: s.string().max(120).optional(),
    source: s.string().url(),
    license: s.string().max(40).optional(),
    licenseUrl: s.string().url().optional(),
    usedFor: l10n(80),
  }),
});

// content/taste: names and years only (SPEC §6: no posters, ratings or Letterboxd data)
const titleLang = s.enum(["tr", "en"]);
const films = defineCollection({
  name: "Film",
  pattern: "taste/films.yaml",
  schema: s.object({
    title: s.string().max(80),
    // "2001–2003" for a trilogy
    year: s.string().regex(/^\d{4}(–\d{4})?$/, "year looks like 2003 or 2001–2003"),
    favorite: s.boolean(),
    lang: titleLang,
  }),
});
const songs = defineCollection({
  name: "Song",
  pattern: "taste/songs.yaml",
  schema: s.object({
    artist: s.string().max(60),
    title: s.string().max(80),
    year: s.number().int().min(1900).max(2100),
    lang: titleLang,
  }),
});

const records = defineCollection({
  name: "Record",
  pattern: "taste/records.yaml",
  schema: s.object({ artist: s.string().max(60), album: s.string().max(60), lang: titleLang }),
});
// One sprite per place; the list here must match components/pixel/sprites/stamps.ts
const stampSprites = ["lycian", "dilek", "kaz", "alps", "fethiye", "datca", "blacksea"] as const;
const stamps = defineCollection({
  name: "Stamp",
  pattern: "taste/stamps.yaml",
  schema: s.object({
    order: s.number().int().min(1),
    sprite: s.enum(stampSprites),
    name: l10n(40),
  }),
});

const respect = defineCollection({
  name: "Respect",
  pattern: "respect.yaml",
  single: true,
  schema: s.object({
    portrait: s
      .object({
        image: s.image(),
        // Where the photo was verified (archive record), and the rights statement found there
        source: s.string().url(),
        rights: s.string().min(1),
      })
      .nullable(),
  }),
});

/** Cross-file rules a single schema can't see (ARCHITECTURE §3). Throwing stops the build. */
function checkProjectIntegrity(
  projectList: { slug: string; catalog: string; order: number; featured: boolean }[],
  studies: { slug: string; locale: string }[],
) {
  const problems: string[] = [];
  const duplicates = (values: (string | number)[]) =>
    values.filter((value, index) => values.indexOf(value) !== index);

  if (projectList.length !== projectSlugs.length) {
    problems.push(`expected ${projectSlugs.length} projects, found ${projectList.length}`);
  }
  for (const [field, values] of [
    ["slug", projectList.map((p) => p.slug)],
    ["catalog", projectList.map((p) => p.catalog)],
    ["order", projectList.map((p) => p.order)],
  ] as const) {
    const repeated = duplicates([...values]);
    if (repeated.length > 0) problems.push(`duplicate ${field}: ${repeated.join(", ")}`);
  }
  const featuredCount = projectList.filter((p) => p.featured).length;
  if (featuredCount !== 1)
    problems.push(`exactly one featured project expected, found ${featuredCount}`);

  for (const project of projectList) {
    for (const locale of locales) {
      if (!studies.some((study) => study.slug === project.slug && study.locale === locale)) {
        problems.push(`content/projects/${project.slug}/${locale}.md is missing`);
      }
    }
  }
  if (problems.length > 0) throw new Error(`content/projects:\n  ${problems.join("\n  ")}`);
}

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  // Schema errors only fail the build because package.json runs `velite build --strict`:
  // the CLI's own default (false) overrides a `strict` set here.
  collections: {
    profile,
    site,
    projects,
    caseStudies,
    principles,
    respect,
    credits,
    films,
    songs,
    records,
    stamps,
  },
  // TR and EN always ship together: a missing language file fails the build (CLAUDE.md)
  prepare: ({ site, projects, caseStudies, principles, respect, credits, films }) => {
    const missing = locales.filter((locale) => !site.some((copy) => copy.locale === locale));
    if (missing.length > 0) {
      throw new Error(`content/site: missing ${missing.map((l) => `${l}.yaml`).join(", ")}`);
    }
    checkProjectIntegrity(projects, caseStudies);
    checkPrinciples(principles);
    checkAboutLinks(site, projects);
    checkCredits({ credits, site, portraitSource: respect.portrait?.source, fonts: fontNames });
    // SPEC §6: 14 favourite films (they become VHS spines in D8)
    const favorites = films.filter((film) => film.favorite).length;
    if (favorites !== 14)
      throw new Error(`content/taste/films.yaml: expected 14 favourites, found ${favorites}`);
  },
});
