import "@/components/hero/cta.css";
import { DecorSlot } from "@/components/experience/DecorSlot";
import { ExperienceBoundary } from "@/components/experience/ExperienceBoundary";
import { DeskTicket } from "@/components/hero/DeskTicket";
import { HeroDeskLoader } from "@/components/hero/HeroDeskLoader";
import { RevealWords } from "@/components/markdown/RevealWords";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { avatarPalette, avatarPortrait } from "@/components/pixel/sprites/avatar";
import { envelopeClosed, envelopeOpen, envelopePalette } from "@/components/pixel/sprites/symbols";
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
      className="relative mx-auto max-w-page px-(--gutter) pt-12 pb-24 md:pt-24 md:pb-32 lg:pb-48 xl:pt-32"
    >
      {/* v4 (user: "o kısmı görsel olarak yeniden düzelt"): three tags instead of one dotted line, so a
          narrow screen wraps whole tags, never "İSTANBUL ·" on a line of its own. The role is the filled
          one (it answers "who is this?" first), the city is outlined, availability carries the pine dot.
          Listeners hear the parts with the same " · " the line used to show */}
      <p className="flex flex-wrap items-center gap-x-3 gap-y-3 font-mono text-label tracking-wide text-ink uppercase">
        {labelParts.map((part, index) => (
          <span key={part.text} className="contents">
            <span
              className={`hero-tag ${
                index === 0 ? "hero-tag-role" : part.status ? "hero-tag-status" : "hero-tag-plain"
              }`}
            >
              {part.status && <span aria-hidden="true" className="size-2 rounded-full bg-pine" />}
              {index === 0 ? <RoleText text={part.text} locale={locale} /> : part.text}
            </span>
            {index < labelParts.length - 1 && <span className="sr-only"> · </span>}
          </span>
        ))}
      </p>

      <h1
        id="hero-name"
        // wrap-anywhere: a surname longer than the narrowest column breaks instead of pushing the page sideways
        className="mt-6 font-display text-display font-black tracking-tight wrap-anywhere font-stretch-condensed md:mt-8"
      >
        {name}
      </h1>

      <p className="mt-6 max-w-prose text-lead md:mt-8 md:text-h3">
        <RevealWords text={copy.role} />
      </p>

      {/* V3 "who am I": the pixel portrait is the one pixel piece shown on every screen size (SPEC §8),
          because it stands for the person, not the room. Decorative: the sentences say who it is */}
      <div className="mt-8 flex max-w-prose items-start gap-4 md:mt-12 md:gap-6 lg:max-w-3/5 xl:max-w-prose">
        <PixelSprite
          grid={avatarPortrait}
          palette={avatarPalette}
          className="avatar-portrait w-16 shrink-0 md:w-24"
        />
        <div className="flex flex-col gap-2 text-body text-ink-muted">
          {copy.whoami.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </div>

      {/* v4: two objects from the room (cta.css): a key on a pixel keyboard and a cassette label. Same
          words; the pictures are decoration on top of them */}
      <div className="relative mt-8 flex flex-wrap gap-4 md:mt-12">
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
        <a
          href="#work"
          className="cta-tape inline-flex min-h-12 items-center gap-3 px-6 font-mono text-label tracking-wide uppercase"
        >
          <span aria-hidden="true" className="cta-reel" />
          {copy.secondaryCta}
          <span aria-hidden="true" className="cta-reel" />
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

      {/* Phone and tablet: just the ticket, still and server-drawn (SPEC §8), under the CTAs */}
      <div aria-hidden="true" className="mt-12 lg:hidden">
        <DeskTicket ticket={copy.desk.ticket} />
      </div>
    </section>
  );
}
