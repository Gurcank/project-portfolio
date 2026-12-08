import { PixelCanvas } from "@/components/pixel/canvas";
import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * The hero desk, v10 (user: "pc ve diğerleri birbirine orantılı olsun, ben masabaşında olayım, Claude
 * Code'da çalışıyor olayım"). Every piece is drawn at one scale, one pixel ≈ 1.5 cm, and placed on the
 * same room-pixel grid as the CSS-built desk and monitor (desk.css), so their sizes compare the way real
 * ones do: a 75 cm desk is 50 pixels high, a 32" screen 46 pixels wide. The figure is Gürcan seen from
 * behind at the desk, black hair and the black shirt of the hero portrait (avatar.ts).
 */

export const deskPalette: PixelPalette = {
  k: pixelFill.ink, // hair, shorts, chair frame
  m: pixelFill.inkMuted, // casters, the shorts' seams
  l: pixelFill.line, // the white T-shirt's folds and edges, the socks' soles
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

// Seen from behind (v10 second round, user 2026-12-08: "sırtım dönük şekilde bilgisayarın karşısına
// oturayım, perspektifleri ve oranları düzgün ayarla"). He sits nearer the viewer than the desk, so he is
// drawn a little larger than the desk's 1.5 cm a pixel (about 1.3 cm): head top 1.3 m, shoulders 1.05 m,
// seat 47 cm, chair back 98 cm over the floor. All three layers share one box so they stack without
// offsets: the body, the arms (two typing frames), then the chair, whose back hides his lower back.
const FIGURE_WIDTH = 40;
const FIGURE_HEIGHT = 100;

/**
 * Gürcan from behind, 40 × 100: the back of his black hair with a lighter crown, the ears, the nape and
 * the black shirt's shoulders and back (the chair covers the rest).
 */
export const seatedBody: PixelGrid = (() => {
  const canvas = new PixelCanvas(FIGURE_WIDTH, FIGURE_HEIGHT);
  // Fourth round (user: "üstümde beyaz tişört, altımda siyah şort, ayağımda beyaz çorap"). The white
  // T-shirt: rounded shoulders, then a back that narrows a little towards the waist, its edge and folds
  // in the line colour so it reads against the light wall
  canvas.each((x, y) => {
    if (y < 19 || y > 60) return null;
    const half = y < 22 ? 13 + (y - 19) * 2 : 18 - Math.round((y - 22) / 14);
    const dx = Math.abs(x - 19.5);
    if (dx > half) return null;
    if (dx > half - 1 || y === 60) return "l";
    // A fold down the spine and the shoulder blades
    if (x === 19 && y > 24) return "l";
    if ((x === 12 || x === 27) && y > 26 && y < 36) return "l";
    return "o";
  });
  // The ribbed collar round the nape
  canvas.rect(15, 19, 10, 1, "l");
  // The black shorts at the hips, either side of the chair back, a seam down each side
  canvas.rect(5, 61, 30, 6, "k").rect(5, 61, 1, 6, "m").rect(34, 61, 1, 6, "m");
  // The nape and the ears, skin with a shaded edge
  canvas.rect(16, 15, 8, 4, "s").rect(16, 15, 1, 4, "d").rect(23, 15, 1, 4, "d");
  canvas.rect(12, 8, 2, 4, "s").rect(12, 11, 2, 1, "d");
  canvas.rect(26, 8, 2, 4, "s").rect(26, 11, 2, 1, "d");
  // The back of the head: black hair, the crown catching the light, a short cut at the neck
  canvas.each((x, y) => {
    if (y > 16) return null;
    const dx = (x - 19.5) / 7;
    const dy = (y - 7.5) / 8.5;
    if (dx * dx + dy * dy > 1) return null;
    return y < 15 || Math.abs(x - 19.5) > 3.5 ? "k" : null;
  });
  canvas.rect(17, 3, 3, 1, "m").rect(16, 4, 2, 1, "m").rect(21, 5, 2, 1, "m");
  // The legs (third round, user: "bacaklarımı oluştur"): from behind, the shins come down from under the
  // seat on either side of the gas lift, a little apart, to the feet resting on the rug further in, so
  // they end above the casters. Fourth round: the shorts' hems, then bare shins with a shaded inner
  // edge, white socks and no shoes, the soles in the line colour
  for (const [left, lean] of [
    [8, -1],
    [26, 1],
  ] as const) {
    for (let y = 64; y <= 88; y += 1) {
      const x = left + Math.round(((y - 64) / 24) * lean * 2);
      const inner = lean < 0 ? x + 5 : x;
      if (y < 67) canvas.rect(x - 1, y, 8, 1, "k");
      else if (y < 84) canvas.rect(x, y, 6, 1, "s").set(inner, y, "d");
      else canvas.rect(x, y, 6, 1, "o").set(inner, y, "l");
    }
    const foot = left + lean * 2;
    canvas.rect(foot - 1, 89, 8, 2, "o").rect(foot - 1, 91, 8, 1, "l");
  }
  return canvas.grid();
})();

function arms(elbowLift: number): PixelGrid {
  const canvas = new PixelCanvas(FIGURE_WIDTH, FIGURE_HEIGHT);
  // Each upper arm hangs from the shoulder to the elbow, a muted edge against the shirt; the forearms
  // reach forward to the keyboard, out of sight behind him. The right elbow moves with the mouse hand
  // Fourth round: a T-shirt's short sleeve down to mid upper arm, its hem a line, then bare skin
  const arm = (left: number, lift: number) => {
    for (let y = 22; y <= 46 - lift; y += 1) {
      const x = left + (left < 20 ? -Math.round((y - 22) / 12) : Math.round((y - 22) / 12));
      if (y < 31)
        canvas
          .rect(x, y, 6, 1, "o")
          .set(x, y, "l")
          .set(x + 5, y, "l");
      else if (y === 31) canvas.rect(x, y, 6, 1, "l");
      else canvas.rect(x, y, 6, 1, "s").set(left < 20 ? x : x + 5, y, "d");
    }
    canvas.rect(left + (left < 20 ? -2 : 2), 47 - lift, 6, 1, "d");
  };
  arm(2, 0);
  arm(32, elbowLift);
  return canvas.grid();
}

/** Two frames of typing: the right elbow still, then lifted a pixel as the hand moves on the mouse. */
export const seatedArms: readonly PixelGrid[] = [arms(0), arms(1)];

/**
 * The office chair from behind, 40 × 100 like the figure: a petrol back with a darker rim and a lumbar
 * curve, the seat's back edge, the gas lift, a five-star base and its casters on the floor line.
 */
export const officeChair: PixelGrid = (() => {
  const canvas = new PixelCanvas(FIGURE_WIDTH, FIGURE_HEIGHT);
  canvas.each((x, y) => {
    if (y < 26 || y > 60) return null;
    // Rounded top corners, the back widening a touch towards the lumbar curve
    const half = y < 28 ? 13 : y < 46 ? 15 : 14;
    const dx = Math.abs(x - 19.5);
    if (dx > half) return null;
    if (dx > half - 1 || y === 26 || y === 60) return "b";
    return y === 45 || y === 46 ? "b" : "p";
  });
  // A soft highlight down the back's left side
  canvas.rect(8, 29, 1, 14, "q");
  // The seat's back edge, wider than the back rest
  canvas.rect(2, 60, 36, 4, "b").rect(3, 61, 34, 2, "p");
  // Gas lift, then the base: a hub, three legs we can see and their casters on the floor
  canvas.rect(18, 64, 4, 27, "k").rect(19, 64, 1, 27, "m");
  canvas.rect(16, 90, 8, 3, "k");
  canvas.rect(3, 93, 34, 2, "k").rect(17, 93, 6, 3, "k");
  for (const x of [2, 17, 33]) canvas.rect(x, 96, 5, 4, "m").rect(x + 1, 99, 3, 1, "k");
  return canvas.grid();
})();

/**
 * The rug under the desk (third round, user: "halıyı masanın altına koy"), 104 × 12: it lies on the floor
 * in perspective, its far edge under the desk's back panel narrower than its near edge under the chair,
 * so the desk's feet, the tower and the casters all stand on it. Olive with a petrol border and a row of
 * mustard diamonds, a pine shade where the desk's shadow falls on it.
 */
export const deskRug: PixelGrid = (() => {
  const canvas = new PixelCanvas(104, 12);
  canvas.each((x, y) => {
    const inset = 6 - Math.round(y / 2);
    if (x < inset || x > 103 - inset) return null;
    const edge = x < inset + 2 || x > 101 - inset || y === 0 || y === 11;
    if (edge) return "p";
    if (y === 1 || y === 10) return "y";
    if (y < 4) return "g";
    // The diamonds along the middle
    if ((y === 6 || y === 7) && (x - inset) % 10 === 5) return "y";
    return "v";
  });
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
