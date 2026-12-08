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
      // A flex column only so phones and tablets can move the speech bubble below "Bana yaz" (order), keeping the CTA
      // on the first screen; on wide screens the DOM order is the visual order
      className="hero relative mx-auto flex max-w-page flex-col px-(--gutter) pt-2 pb-24 md:pt-12 md:pb-32 lg:pb-48 xl:pt-16"
    >
      {/* v6 (user: "classified bir dosya"); v10 ("tam bir dosya", second round: "ters tarafa eğimli,
          gerçek bir dosya boyutunda"): a whole manila letter folder, turned clockwise, every edge on screen
          (cta.css). The back panel rises above the front with its tab, a few sheets and a paperclip stick
          out, the front flap carries the typed form. Third round ("gerçek boyutunda değil"): the size of a
          real folder beside the desk. Tab, sheets and stamp are decoration; the facts are a
          description list, so they still read first and plainly, field by field */}
      <div className="dossier">
        <span aria-hidden="true" className="dossier-back" />
        <span
          aria-hidden="true"
          className="dossier-tab font-mono text-label tracking-wide uppercase"
        >
          {copy.dossier.tab}
        </span>
        <span aria-hidden="true" className="dossier-sheets" />
        <PixelSprite grid={paperclip} palette={paperclipPalette} className="dossier-clip" />
        <div className="dossier-front">
          <span aria-hidden="true" className="dossier-stamp font-mono tracking-wide uppercase">
            {copy.dossier.stamp}
          </span>
          <dl className="dossier-fields font-mono text-label tracking-wide text-ink uppercase">
            {labelParts.map((part, index) => (
              <div key={part.text} className="flex flex-wrap gap-x-3 gap-y-1">
                <dt className="dossier-field">{copy.dossier.fields[index]}</dt>
                <dd className="inline-flex items-center gap-2 font-bold">
                  {part.status && (
                    <span aria-hidden="true" className="size-2 rounded-full bg-pine" />
                  )}
                  {index === 0 ? <RoleText text={part.text} locale={locale} /> : part.text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <h1
        id="hero-name"
        // wrap-anywhere: a surname longer than the narrowest column breaks instead of pushing the page sideways
        // lg:max-w-1/2 here and below: the text keeps to the left half on wide screens, the folder the right
        className="mt-6 font-display text-display font-black tracking-tight wrap-anywhere md:mt-12 lg:max-w-1/2"
      >
        {name}
      </h1>

      <p className="mt-4 max-w-prose text-lead md:mt-8 md:text-h3 lg:max-w-1/2">
        <RevealWords text={copy.role} />
      </p>

      {/* V3 "who am I": the pixel portrait is the one pixel piece shown on every screen size (SPEC §8),
          because it stands for the person, not the room. Decorative: the sentences say who it is.
          v10 (user 2026-12-08: "avatarımın ağzından çıkan bir baloncuk"): the two sentences are what the
          portrait says, in a speech bubble whose tail points at its mouth (cta.css). Below lg it comes after
          "Bana yaz", so the CTA stays on the first screen of a phone or a tablet (v6-desk, d1 tests) */}
      <div className="mt-8 flex max-w-prose items-start gap-4 max-lg:order-last md:mt-12 md:gap-6 lg:mt-8 lg:max-w-1/2">
        <PixelSprite
          grid={avatarPortrait}
          palette={avatarPalette}
          className="avatar-portrait w-16 shrink-0 md:w-24"
        />
        <div className="speech-bubble flex flex-col gap-2 text-small text-ink md:text-body">
          {copy.whoami.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>

      {/* v4: a key on a pixel keyboard (cta.css); v7 (user: "sadece bana yaz butonu kalsın"): the one
          CTA, since the work is the next thing on the page anyway. The picture is decoration on the word */}
      <div className="relative mt-6 flex flex-wrap gap-4 md:mt-12 lg:mt-8">
        <a
          href="#contact"
          className="cta-key inline-flex min-h-12 items-center gap-3 px-6 font-medium"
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
      <div className="absolute right-(--gutter) bottom-8 hidden lg:block">
        <ExperienceBoundary name="hero-desk">
          <HeroDeskLoader desk={copy.desk} />
        </ExperienceBoundary>
      </div>
    </section>
  );
}
