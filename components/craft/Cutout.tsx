import "@/components/craft/collage.css";

/*
 * v9 "El işi" (user: "el işiyle yapılmış bir şey gibi olsun"; collage, mask painting, pumpkin carving,
 * bracelets are what they made this year). The site's buttons share one handmade language: letters cut
 * out of magazines, and for "Rafa dön" a bead bracelet. Each letter is real text, so the word still reads
 * and names its button; only its paper, typeface and tilt vary, picked from the letter's position so the
 * server and the browser draw the same word.
 */

/** A word in magazine-cut letters: every letter on its own scrap of paper, in its own typeface. */
export function CutoutWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <>
      {/* Each letter is its own box, which screen readers would spell out: they read this copy */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={`cutout-word ${className}`}>
        {[...text].map((letter, index) =>
          letter === " " ? (
            <span key={index} className="cutout-space">
              {" "}
            </span>
          ) : (
            <span
              key={index}
              className="cutout-letter"
              data-paper={index % 6}
              data-face={index % 4}
            >
              {letter}
            </span>
          ),
        )}
      </span>
    </>
  );
}

/**
 * A word strung as a friendship bracelet: one letter bead per character on a knotted cord. The beads
 * are decoration over the word, so the button keeps the word itself as its accessible name.
 */
export function BeadWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span aria-hidden="true" className={`bead-word ${className}`}>
      <span className="bead-knot" />
      {[...text].map((letter, index) =>
        letter === " " ? (
          <span key={index} className="bead bead-spacer" />
        ) : (
          <span
            key={index}
            className="bead"
            data-bead={index % 5}
            style={{ ["--i" as string]: index }}
          >
            {letter}
          </span>
        ),
      )}
      <span className="bead-knot" />
    </span>
  );
}

/** A collage label: the first letter cut from a magazine, the rest in plain type. */
export function CutoutLead({ text }: { text: string }) {
  const [first = "", ...rest] = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="cutout-lead">
        <span className="cutout-letter" data-paper={1} data-face={0}>
          {first}
        </span>
        {rest.join("")}
      </span>
    </>
  );
}

/*
 * v10 (user: "linklere sitelerin ikonlarını ekle"): the contact labels lead with the site's mark on a
 * scrap of paper instead of a cut-out letter. The envelope and the "in" are drawn here: LinkedIn's logo
 * is not in Simple Icons (checked 2026-12-07, simple-icons 16.38.1: no linkedin.svg), so it is a plain
 * lowercase "in" of our own, not LinkedIn's artwork. GitHub's mark comes from Simple Icons (CC0, credits).
 */
const SCRAP_ICONS = {
  mail: (
    <svg viewBox="0 0 16 16" className="cutout-icon-mark">
      <rect
        x="1.5"
        y="3.5"
        width="13"
        height="9"
        rx="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M2 4.5 L8 9 L14 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 16 16" className="cutout-icon-mark">
      <circle cx="3.7" cy="3.4" r="1.5" fill="currentColor" />
      <rect x="2.5" y="6" width="2.4" height="7.5" fill="currentColor" />
      <path
        d="M7 6h2.3v1.1c.5-.8 1.4-1.3 2.5-1.3 1.9 0 2.7 1.2 2.7 3.2v4.5h-2.4V9.6c0-1-.4-1.6-1.3-1.6-.9 0-1.5.6-1.5 1.7v3.8H7z"
        fill="currentColor"
      />
    </svg>
  ),
  github: <span className="cutout-icon-mark cutout-icon-github" />,
} as const;

/** A collage label led by a site's mark on its own scrap of paper; the text is plain and read as is. */
export function CutoutIcon({ icon, text }: { icon: keyof typeof SCRAP_ICONS; text: string }) {
  const paper = { mail: 1, linkedin: 2, github: 0 }[icon];
  return (
    <span className="cutout-lead">
      <span
        aria-hidden="true"
        className="cutout-letter cutout-icon"
        data-paper={paper}
        data-face={0}
      >
        {SCRAP_ICONS[icon]}
      </span>
      {text}
    </span>
  );
}
