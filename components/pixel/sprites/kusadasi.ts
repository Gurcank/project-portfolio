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
