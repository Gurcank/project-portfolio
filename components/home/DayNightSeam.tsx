/*
 * Where sunset (About) turns into dusk (Colophon): the one blend where the text colour flips, so it gets
 * a text-free stretch of its own. v5: the stretch is tall and holds Kuşadası at sunset (the user's home
 * town; drawn by DecorLayer into the slot below, ≥ 1024 px, after idle), the sun sinking into the Aegean
 * as the page turns to night. The yin-yang that sat here moved to a shelf. It stays outside both
 * sections on purpose: inside dusk its colours would invert.
 */
export function DayNightSeam() {
  return (
    <div aria-hidden="true" className="day-seam relative h-32 md:h-64 lg:h-96">
      <div
        data-decor-slot="seam-scene"
        aria-hidden="true"
        className="seam-scene pointer-events-none absolute inset-x-0 bottom-0 mx-auto hidden max-w-page px-(--gutter) lg:block"
      />
    </div>
  );
}
