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
