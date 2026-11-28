import { PixelCanvas, seeded } from "@/components/pixel/canvas";
import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * Kuşadası at sunset (v5; the user is from Kuşadası). It fills the seam where the day turns into night,
 * between About and Colophon: white houses climbing the hill on the left, the causeway out to
 * Güvercinada with its walls and round tower, and the Aegean, with the sun's reflection broken into
 * dashes. The sky is left empty: the page's own gradient (sunset → dusk) is the sky. The sun is its own
 * sprite so it can sink behind the sea as the reader scrolls (decor.css). Decor only.
 */

export const kusadasiPalette: PixelPalette = {
  k: pixelFill.ink, // island, castle
  f: pixelFill.ridgeFar, // far hills (Dilek peninsula)
  n: pixelFill.ridgeNear, // town hill
  e: pixelFill.midnight, // sea
  w: pixelFill.petrol, // wave crests
  y: pixelFill.mustard, // sun on the water, lit windows
  r: pixelFill.rose,
  o: pixelFill.paper, // houses
};

export const SCENE_WIDTH = 192;
export const SCENE_HEIGHT = 48;
const HORIZON = 34;
/** Where the sun sets (and its reflection falls), in scene columns */
export const SUN_X = 150;

export const kusadasiScene: PixelGrid = (() => {
  const canvas = new PixelCanvas(SCENE_WIDTH, SCENE_HEIGHT);
  const random = seeded(1453);

  // Far hills across the bay, low and pale
  canvas.each((x, y) => {
    const ridge = HORIZON - 4 - Math.round(3 * Math.sin(x / 17) + 2 * Math.sin(x / 7 + 1));
    return x > 96 && y >= ridge && y < HORIZON ? "f" : null;
  });

  // The town hill on the left, highest at the edge, falling to the harbour
  const hillTop = (x: number) => Math.round(10 + x * 0.22 + 2 * Math.sin(x / 6));
  canvas.each((x, y) => (x < 80 && y >= hillTop(x) && y < HORIZON ? "n" : null));
  // White houses stacked up the hill, a few windows already lit
  for (let x = 2; x < 76; x += 5) {
    for (let y = hillTop(x) + 2; y < HORIZON - 2; y += 4) {
      if (random() < 0.35) continue;
      canvas.rect(x, y, 3, 2, "o");
      if (random() < 0.3) canvas.set(x + 1, y + 1, "y");
    }
  }

  // The sea
  canvas.rect(0, HORIZON, SCENE_WIDTH, SCENE_HEIGHT - HORIZON, "e");
  // Wave crests: short petrol dashes, sparser towards the shore
  for (let y = HORIZON + 2; y < SCENE_HEIGHT; y += 2) {
    for (let x = (y * 7) % 11; x < SCENE_WIDTH; x += 9 + Math.floor(random() * 8)) {
      canvas.rect(x, y, 2 + Math.floor(random() * 3), 1, "w");
    }
  }
  // The sun's path on the water: dashes that widen towards the viewer
  for (let y = HORIZON + 1; y < SCENE_HEIGHT; y += 2) {
    const spread = 2 + Math.floor((y - HORIZON) / 2);
    for (let x = SUN_X - spread; x <= SUN_X + spread; x += 3) {
      if (random() < 0.7) canvas.rect(x, y, 2, 1, random() < 0.5 ? "y" : "r");
    }
  }

  // The causeway from the harbour out to the island
  canvas.rect(80, HORIZON - 1, 34, 1, "k");
  // Güvercinada: a low island, crenellated walls, a round tower with a lookout on top
  canvas.each((x, y) => {
    const top = HORIZON - 3 - Math.round(2 * Math.sin(((x - 112) / 28) * Math.PI));
    return x >= 112 && x < 140 && y >= top && y < HORIZON ? "k" : null;
  });
  canvas.rect(115, HORIZON - 9, 22, 5, "k");
  for (let x = 115; x < 137; x += 3) canvas.rect(x, HORIZON - 10, 2, 1, "k");
  canvas.rect(124, HORIZON - 17, 6, 8, "k");
  canvas.rect(123, HORIZON - 18, 8, 1, "k");
  for (let x = 123; x < 131; x += 2) canvas.set(x, HORIZON - 19, "k");
  // One window in the tower, lit
  canvas.set(126, HORIZON - 14, "y");
  canvas.set(127, HORIZON - 14, "y");

  return canvas.grid();
})();

/** The sun, a separate sprite so it can set behind the sea */
export const sunPalette: PixelPalette = { y: pixelFill.mustard, t: pixelFill.terracotta };

export const kusadasiSun: PixelGrid = new PixelCanvas(21, 21)
  .circle(10, 10, 10, "t")
  .circle(10, 10, 8.5, "y")
  .grid();

/** A gull, two wing frames */
export const gullPalette: PixelPalette = { k: pixelFill.ink };

export const gullFrames: readonly PixelGrid[] = [
  ["k.....k", ".k...k.", "..k.k..", "...k..."],
  [".......", "kk...kk", "..k.k..", "...k..."],
];

/*
 * İstanbul by night (v6, user: "Kuşadası'ndan İstanbul'a geçiş"): the same sea and horizon, so the two
 * halves join into one panorama the reader scrolls across. Kız Kulesi on its rock near the left, then the
 * old city's domes and minarets and the Galata tower on the hill, windows lit, a moon over the
 * Bosphorus. Generic silhouettes drawn in code, not traced from any photograph. Decor only.
 */
export const istanbulScene: PixelGrid = (() => {
  const canvas = new PixelCanvas(SCENE_WIDTH, SCENE_HEIGHT);
  const random = seeded(1923);

  // The far shore, low and dark
  canvas.each((x, y) => {
    const ridge = HORIZON - 3 - Math.round(2 * Math.sin(x / 13) + Math.sin(x / 5));
    return y >= ridge && y < HORIZON ? "f" : null;
  });

  // The sea, with a few wave crests and the moon's path
  canvas.rect(0, HORIZON, SCENE_WIDTH, SCENE_HEIGHT - HORIZON, "e");
  for (let y = HORIZON + 2; y < SCENE_HEIGHT; y += 2) {
    for (let x = (y * 5) % 13; x < SCENE_WIDTH; x += 10 + Math.floor(random() * 8)) {
      canvas.rect(x, y, 2 + Math.floor(random() * 3), 1, "w");
    }
  }
  for (let y = HORIZON + 1; y < SCENE_HEIGHT; y += 2) {
    if (random() < 0.7) canvas.rect(150 + Math.floor(random() * 5) - 2, y, 2, 1, "o");
  }

  // Kız Kulesi: a small rock, a square base, the tower and its pointed cap with a lantern
  canvas.rect(38, HORIZON - 2, 16, 2, "k");
  canvas.rect(41, HORIZON - 7, 10, 5, "k");
  canvas.rect(43, HORIZON - 16, 6, 9, "k");
  canvas.rect(42, HORIZON - 17, 8, 1, "k");
  for (let i = 0; i < 4; i += 1) canvas.rect(43 + i, HORIZON - 21 + i, 6 - i * 2 + i, 1, "k");
  canvas.rect(45, HORIZON - 22, 2, 1, "k");
  canvas.set(45, HORIZON - 12, "y").set(46, HORIZON - 12, "y");

  // The old city: a long hill of houses, two mosques with domes and minarets, the Galata tower
  const hillTop = (x: number) => HORIZON - 6 - Math.round(3 * Math.sin((x - 70) / 30));
  canvas.each((x, y) => (x >= 70 && y >= hillTop(x) && y < HORIZON ? "n" : null));
  const mosque = (cx: number, base: number) => {
    canvas.circle(cx, base - 6, 6, "k");
    canvas.rect(cx - 6, base - 6, 13, 6, "k");
    canvas.circle(cx - 8, base - 3, 3, "k");
    canvas.circle(cx + 8, base - 3, 3, "k");
    canvas.rect(cx - 11, base - 3, 23, 3, "k");
    for (const mx of [cx - 13, cx + 13]) {
      canvas.rect(mx, base - 18, 1, 18, "k");
      canvas.set(mx, base - 19, "k");
    }
    canvas.set(cx, base - 13, "k");
  };
  mosque(98, hillTop(98));
  mosque(132, hillTop(132));
  // Galata: a round tower with a cone on the far hill
  const gx = 170;
  canvas.rect(gx, hillTop(gx) - 14, 5, 14, "k");
  for (let i = 0; i < 5; i += 1)
    canvas.rect(gx + Math.floor(i / 2), hillTop(gx) - 15 - i, 5 - i, 1, "k");
  // Lit windows across the hill
  for (let x = 72; x < SCENE_WIDTH; x += 3) {
    for (let y = hillTop(x) + 1; y < HORIZON - 1; y += 2) {
      if (random() < 0.18) canvas.set(x, y, "y");
    }
  }
  // The moon
  canvas.circle(150, 8, 4, "o");
  return canvas.grid();
})();
