/*
 * Where sunset (About) turns into dusk (Colophon): the one blend where the text colour flips, so it gets
 * a text-free stretch of its own. v5: the stretch is tall and holds Kuşadası at sunset (the user's home
 * town); v6: travelling on to İstanbul by night as you scroll; v7: seen through a journey window in the
 * middle of the seam, so it reads as a view from the room, not as a band splitting the page (drawn by
 * DecorLayer into the slot below, ≥ 1024 px, after idle). The yin-yang that sat here moved to a shelf. It
 * stays outside both sections on purpose: inside dusk its colours would invert.
 *
 * v10 (user 2026-12-07: "Kuşadası kısmını arka plana al"): no window any more. The skyline runs edge to
 * edge behind the page, faint, its foot on the seam's bottom and its sky fading up into About's last
 * padding, and the seam is shorter: the scene is a background now, not a stop on the way. Layered at the
 * decor level, not under it: <body> paints the day's gradient, which would cover anything below zero.
 */
export function DayNightSeam() {
  return (
    <div aria-hidden="true" className="day-seam relative h-32 md:h-48 lg:h-64">
      <div
        data-decor-slot="seam-scene"
        aria-hidden="true"
        className="seam-scene pointer-events-none absolute inset-x-0 bottom-0 z-(--z-decor) hidden lg:block"
      />
    </div>
  );
}
