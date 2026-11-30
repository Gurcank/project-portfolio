"use client";

type TracklistSide = {
  label: string;
  tracks: { id: string; title: string; readingTime: string }[];
};

type TracklistProps = {
  slug: string;
  label: string;
  sides: TracklistSide[];
};

/**
 * Jumps within the overlay. Buttons, not hash links: the hash is the case study route (ADR-11),
 * so "#track" would close the tape. Focus moves to the track heading for screen readers.
 * v9 (user: "gerçekten bir kasetin üzerindeki kâğıtta yazıyormuş gibi"): drawn as a cassette J-card,
 * ruled paper with a margin line, each side in its box, the titles written by hand.
 */
export function Tracklist({ slug, label, sides }: TracklistProps) {
  function jumpTo(trackId: string) {
    const heading = document.getElementById(`${slug}-${trackId}`);
    if (!heading) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heading.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    heading.focus({ preventScroll: true });
  }

  return (
    <nav aria-label={label} className="jcard flex flex-col gap-6">
      {/* The punched notch and the noise-reduction box of a real insert */}
      <span aria-hidden="true" className="jcard-notch" />
      <span aria-hidden="true" lang="en" className="jcard-nr font-mono">
        NR
      </span>
      {sides.map((side) => (
        <div key={side.label}>
          <p className="jcard-side flex items-center gap-2 font-mono text-label tracking-wide uppercase">
            <span aria-hidden="true" className="jcard-side-letter">
              {side.tracks[0]?.id.charAt(0)}
            </span>
            {side.label}
          </p>
          <ol className="mt-2 flex flex-col">
            {side.tracks.map((track) => (
              <li key={track.id}>
                <button
                  type="button"
                  onClick={() => jumpTo(track.id)}
                  className="tape-track jcard-track flex min-h-12 w-full items-baseline gap-3 px-2 py-2 text-left"
                >
                  <span className="font-mono text-label">{track.id}</span>
                  <span className="jcard-title flex-1 font-hand">{track.title}</span>
                  <span className="tape-track-time font-mono text-label text-ink-muted">
                    {track.readingTime}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </nav>
  );
}
