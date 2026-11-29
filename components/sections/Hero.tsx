import "@/components/hero/cta.css";
import { DecorSlot } from "@/components/experience/DecorSlot";
import { ExperienceBoundary } from "@/components/experience/ExperienceBoundary";
import { HeroDeskLoader } from "@/components/hero/HeroDeskLoader";
import { RevealWords } from "@/components/markdown/RevealWords";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { avatarPalette, avatarPortrait } from "@/components/pixel/sprites/avatar";
import {
  envelopeClosed,
  envelopeOpen,
  envelopePalette,
  paperclip,
  paperclipPalette,
} from "@/components/pixel/sprites/symbols";
import type { SiteCopy } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { splitLabel } from "@/lib/text";

type HeroProps = {
  name: string;
  copy: SiteCopy["hero"];
  locale: Locale;
};

/**
 * "PRODUCT INTERN ADAYI": the English job title inside the Turkish label is read with an English voice
 * (project rule: English identifiers on TR pages get lang="en"). On /en the whole label is English.
 */
function RoleText({ text, locale }: { text: string; locale: Locale }) {
  const match = locale === "tr" ? /^(PRODUCT \S+)(.*)$/.exec(text) : null;
  if (!match) return text;
  return (
    <>
      <span lang="en">{match[1]}</span>
      {match[2]}
    </>
  );
}

/*
 * The 30-second test is won here: role, city and availability sit in the first line,
 * plain mono, never behind decor (INS-17). The name is the LCP element, so it is text, not an image.
 */
export function Hero({ name, copy, locale }: HeroProps) {
  const labelParts = splitLabel(copy.label);

  return (
    <section
      id="top"
      aria-labelledby="hero-name"
      className="relative mx-auto max-w-page px-(--gutter) pt-6 pb-24 md:pt-24 md:pb-32 lg:pb-48 xl:pt-32"
    >
      {/* v6 (user: "sanki bir classified dosyada yazıyormuş gibi"); v7 ("dosya kalsın, siteye uygun yap"):
          the label as a classified file in the room's own language: page paper with pixel corners, a
          pixel paperclip, a notched tab, typed fields and a perforated stamp like the place stamps. The tab and the stamp are decoration; the
          three facts are a description list, so they still read first and plainly, field by field */}
      <div className="dossier relative max-w-prose">
        <PixelSprite grid={paperclip} palette={paperclipPalette} className="dossier-clip" />
        <span
          aria-hidden="true"
          className="dossier-tab font-mono text-label tracking-wide uppercase"
        >
          {copy.dossier.tab}
        </span>
        <span aria-hidden="true" className="dossier-stamp font-mono tracking-wide uppercase">
          {copy.dossier.stamp}
        </span>
        <dl className="dossier-fields font-mono text-label tracking-wide text-ink uppercase">
          {labelParts.map((part, index) => (
            <div key={part.text} className="flex flex-wrap gap-x-3 gap-y-1">
              <dt className="dossier-field text-ink-muted">{copy.dossier.fields[index]}</dt>
              <dd className="inline-flex items-center gap-2">
                {part.status && <span aria-hidden="true" className="size-2 rounded-full bg-pine" />}
                {index === 0 ? <RoleText text={part.text} locale={locale} /> : part.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <h1
        id="hero-name"
        // wrap-anywhere: a surname longer than the narrowest column breaks instead of pushing the page sideways
        className="mt-4 font-display text-display font-black tracking-tight wrap-anywhere font-stretch-condensed md:mt-8"
      >
        {name}
      </h1>

      <p className="mt-4 max-w-prose text-lead md:mt-8 md:text-h3">
        <RevealWords text={copy.role} />
      </p>

      {/* V3 "who am I": the pixel portrait is the one pixel piece shown on every screen size (SPEC §8),
          because it stands for the person, not the room. Decorative: the sentences say who it is */}
      <div className="mt-4 flex max-w-prose items-start gap-4 md:mt-12 md:gap-6 lg:max-w-3/5 xl:max-w-prose">
        <PixelSprite
          grid={avatarPortrait}
          palette={avatarPalette}
          className="avatar-portrait w-16 shrink-0 md:w-24"
        />
        {/* A size down on phones: "Bana yaz" stays above the dock on a 667-tall screen (v6-desk test) */}
        <div className="flex flex-col gap-2 text-small text-ink-muted md:text-body">
          {copy.whoami.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>

      {/* v4: a key on a pixel keyboard (cta.css); v7 (user: "sadece bana yaz butonu kalsın"): the one
          CTA, since the work is the next thing on the page anyway. The picture is decoration on the word */}
      <div className="relative mt-4 flex flex-wrap gap-4 md:mt-12">
        <a
          href="#contact"
          className="cta-key inline-flex min-h-12 items-center gap-3 px-6 font-mono text-label tracking-wide uppercase"
        >
          <PixelSprite
            grid={envelopeClosed}
            palette={envelopePalette}
            className="cta-envelope-closed w-5"
          />
          <PixelSprite
            grid={envelopeOpen}
            palette={envelopePalette}
            className="cta-envelope-open w-5"
          />
          {copy.primaryCta}
          <span aria-hidden="true">↓</span>
        </a>
      </div>

      <DecorSlot name="hero-right" side="right" at="middle" />
      {/* Desktop: the pixel desk sits at the foot of the hero, right of the text column (which is held
          narrower at lg to leave it room). Absolutely placed: it adds no height, so its late arrival shifts
          nothing (CLS) */}
      <div className="absolute right-(--gutter) bottom-16 hidden lg:block">
        <ExperienceBoundary name="hero-desk">
          <HeroDeskLoader desk={copy.desk} />
        </ExperienceBoundary>
      </div>
    </section>
  );
}
