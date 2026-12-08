import { PixelCanvas } from "@/components/pixel/canvas";
import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * The hero desk, v10 (user: "pc ve diğerleri birbirine orantılı olsun, ben masabaşında olayım, Claude
 * Code'da çalışıyor olayım"). Every piece is drawn at one scale, one pixel ≈ 1.5 cm, and placed on the
 * same room-pixel grid as the CSS-built desk and monitor (desk.css), so their sizes compare the way real
 * ones do: a 75 cm desk is 50 pixels high, a 47 cm seat 31, a seated person's head top 88 cm over the
 * seat. The figure is Gürcan from the side, looking right at the screen: black hair and the black shirt
 * of the hero portrait (avatar.ts), midnight trousers like the walker.
 */

export const deskPalette: PixelPalette = {
  k: pixelFill.ink, // hair, shirt, shoes, chair frame
  m: pixelFill.inkMuted, // shirt folds, soles, casters
  s: pixelFill.skin,
  d: pixelFill.skinShade,
  r: pixelFill.rose, // lips
  b: pixelFill.midnight, // trousers, chair edges
  p: pixelFill.petrol, // chair upholstery
  t: pixelFill.terracotta, // the pot
  w: pixelFill.tape, // wood: the pot's rim, the window frame
  g: pixelFill.pine, // leaves in shade
  v: pixelFill.olive, // leaves in light
  q: pixelFill.skyDay,
  y: pixelFill.mustard,
  o: pixelFill.paper, // clouds
};

/** The head in profile, 14 × 14, facing right: the fringe, an ear, one eye, the nose, the mouth. */
const HEAD: PixelGrid = [
  "....kkkkkk....",
  "..kkkkkkkkkk..",
  ".kkkkkkkkkkkk.",
  "kkkkkkkkkkkkkk",
  "kkkkkkkkkkkkk.",
  "kkkkkkssssss..",
  "kkkkdssssksss.",
  "kkkkddssssss..",
  "kkkksssssssss.",
  "kkkkssssssss..",
  ".kkksssssrs...",
  "..kkdsssss....",
  "...kddssss....",
  "....dddd......",
];

// Shared by the body and both arm frames, so the layers stack in one SVG without offsets
const FIGURE_WIDTH = 52;
const FIGURE_HEIGHT = 90;

/**
 * Seated, 52 × 90 from the top of the head to the soles. The torso leans a little towards the desk; the
 * thigh rests on the seat and runs under the desk top, the shin drops to the floor. The arms are their
 * own layers (seatedArms) so they can type.
 */
export const seatedBody: PixelGrid = (() => {
  const canvas = new PixelCanvas(FIGURE_WIDTH, FIGURE_HEIGHT);
  // Thigh, shin and shoe first: the torso overlaps the top of the thigh
  canvas.rect(8, 50, 37, 8, "b").set(44, 50, ".").set(44, 57, ".");
  canvas.rect(39, 57, 6, 29, "b");
  canvas.rect(38, 86, 11, 3, "k").rect(37, 89, 13, 1, "m");
  // Torso: shoulders rounded, back slanting out to the hips, chest forward
  canvas.each((x, y) => {
    if (y < 16 || y > 55) return null;
    const back = Math.round(8 - ((y - 16) / 39) * 2);
    const front = y < 40 ? 19 : 20;
    const shoulder = y === 16 ? 2 : y === 17 ? 1 : 0;
    if (x < back + shoulder || x > front - shoulder) return null;
    return x === back + shoulder ? "m" : "k";
  });
  canvas.rect(12, 13, 4, 3, "d");
  canvas.stamp(HEAD, 8, 0);
  return canvas.grid();
})();

function arm(handLift: number): PixelGrid {
  const canvas = new PixelCanvas(FIGURE_WIDTH, FIGURE_HEIGHT);
  // Upper arm: shoulder to elbow, drawn with a muted edge so it reads against the black shirt
  for (let y = 19; y <= 38; y += 1) {
    const left = 13 + Math.round((y - 19) * 0.1);
    canvas
      .rect(left, y, 6, 1, "k")
      .set(left, y, "m")
      .set(left + 5, y, "m");
  }
  // Forearm along the desk, the cuff, then the hand over the keyboard
  canvas.rect(16, 35, 15, 4, "k").rect(16, 39, 15, 1, "m");
  canvas.rect(31, 35 - handLift, 5, 3, "s").rect(31, 38 - handLift, 5, 1, "d");
  canvas.set(36, 37 - handLift, "d");
  return canvas.grid();
}

/** Two frames of typing: the hand down on the keys, then lifted a pixel. */
export const seatedArms: readonly PixelGrid[] = [arm(0), arm(1)];

/**
 * An office chair from the side, 28 × 65, facing the desk on its right: a petrol back and seat, a gas
 * lift, a five-star base on casters. The seat is 31 pixels over the floor, the back's top 65.
 */
export const officeChair: PixelGrid = (() => {
  const canvas = new PixelCanvas(28, 65);
  canvas.each((x, y) => {
    if (y > 30) return null;
    const left = y < 3 ? 3 : 2;
    const right = y < 3 ? 5 : 6;
    if (x < left || x > right) return null;
    return x === left ? "b" : "p";
  });
  canvas.rect(5, 28, 3, 6, "k");
  canvas.rect(3, 33, 24, 4, "p").rect(3, 33, 24, 1, "b").rect(4, 37, 22, 1, "b");
  canvas.rect(13, 38, 3, 21, "k").rect(14, 38, 1, 21, "m");
  canvas.rect(3, 59, 23, 2, "k");
  for (const x of [3, 13, 23]) canvas.rect(x, 61, 3, 4, "m");
  return canvas.grid();
})();

const PLANT_WIDTH = 16;
const PLANT_HEIGHT = 44;

/**
 * A pothos in a terracotta pot, 16 × 44 (user: "masa üzerindeki bitkiyi güncelle"): heart-shaped leaves
 * over the pot, the pot from row 16 to 24. The vines that spill over the desk's edge are their own layer
 * (pothosVines), so they can sway.
 */
export const pothos: PixelGrid = (() => {
  const canvas = new PixelCanvas(PLANT_WIDTH, PLANT_HEIGHT);
  // Leaves, a dome of hearts in two greens
  const leaves: [number, number][] = [
    [6, 3],
    [3, 6],
    [9, 5],
    [5, 9],
    [11, 9],
    [2, 11],
    [8, 11],
  ];
  leaves.forEach(([x, y], index) => {
    const tone = index % 2 ? "g" : "v";
    canvas
      .rect(x, y, 3, 2, tone)
      .set(x + 1, y + 2, tone)
      .set(x + 1, y - 1, "g");
  });
  canvas.rect(7, 12, 1, 4, "g").rect(4, 13, 1, 3, "g").rect(10, 13, 1, 3, "g");
  // Pot: a wooden rim, then terracotta narrowing to its foot
  canvas.rect(2, 15, 12, 2, "w");
  canvas.each((x, y) => {
    if (y < 17 || y > 24) return null;
    const inset = y > 21 ? 4 : 3;
    return x >= inset && x < PLANT_WIDTH - inset ? "t" : null;
  });
  return canvas.grid();
})();

/** The vines: from the pot's right side down over the desk's edge, a leaf every few pixels. */
export const pothosVines: PixelGrid = (() => {
  const canvas = new PixelCanvas(PLANT_WIDTH, PLANT_HEIGHT);
  for (let y = 16; y < PLANT_HEIGHT; y += 1) {
    const x = 13 + Math.round(Math.sin((y - 16) / 5) * 1.5);
    canvas.set(x, y, "g");
    if ((y - 16) % 5 === 2) canvas.rect(x - 2, y, 2, 2, y % 2 ? "v" : "g");
    if ((y - 16) % 5 === 4) canvas.rect(x + 1, y, 2, 2, "v");
  }
  return canvas.grid();
})();

/**
 * A small window, 24 × 30, in two layers so a cloud can drift between them (desk.css): the view (morning
 * sky, the sun over two hills) and the wooden frame with its cross bars on top.
 */
export const deskWindowView: PixelGrid = (() => {
  const canvas = new PixelCanvas(24, 30, "q");
  canvas.circle(17, 9, 3, "y");
  canvas.each((x, y) => (y > 19 - Math.sin(x / 4) * 2 ? "v" : null));
  canvas.each((x, y) => (y > 23 - Math.sin(x / 5 + 1) * 1.5 ? "g" : null));
  return canvas.grid();
})();

export const deskWindowFrame: PixelGrid = (() => {
  const canvas = new PixelCanvas(24, 30);
  canvas
    .rect(0, 0, 24, 2, "w")
    .rect(0, 28, 24, 2, "w")
    .rect(0, 0, 2, 30, "w")
    .rect(22, 0, 2, 30, "w");
  canvas.rect(11, 0, 2, 30, "w").rect(0, 14, 24, 2, "w");
  return canvas.grid();
})();

export const windowCloud: PixelGrid = [".oooo...", "oooooooo", ".oooooo."];
