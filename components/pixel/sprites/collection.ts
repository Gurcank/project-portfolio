import { PixelCanvas } from "@/components/pixel/canvas";
import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import { roomPalette } from "@/components/pixel/sprites/room";

/*
 * v5, the collection grows (user: "rafları büyüt, eşyaları arttır ama düzenli olsunlar, ilgi alanlarıma
 * yönelik şeyler koy, kıyafetler de: şapka, bere, bandana"). Three themed upper shelves:
 *   cinema (work): clapperboard, film reel, popcorn, headphones
 *   the trail (principles): hats and a bandana, a folded flannel, a backpack, a cairn, a pine cone
 *   music, mind and fantasy (about): a music box whose notes rise, a brain, a dragon, a d20, a wizard hat
 * Same palette as the room (wood and cassette colours), plus pine green. Decor only, ≥ 1024 px.
 */

export const collectionPalette: PixelPalette = {
  ...roomPalette,
  g: pixelFill.pine,
};

/* ── Cinema ─────────────────────────────────────────────────────────────── */

export const clapperboard: PixelGrid = (() => {
  const c = new PixelCanvas(16, 14);
  // The striped clapper, tilted open a step
  for (let x = 0; x < 16; x += 1) {
    const stripe = Math.floor((x + 1) / 3) % 2 === 0 ? "k" : "o";
    c.rect(x, 0, 1, 2, stripe);
    c.rect(x, 3, 1, 2, Math.floor(x / 3) % 2 === 0 ? "o" : "k");
  }
  c.rect(0, 2, 1, 1, "k");
  // The slate with chalk lines
  c.rect(0, 5, 16, 9, "k");
  c.rect(2, 7, 12, 1, "o").rect(2, 9, 5, 1, "o").rect(9, 9, 5, 1, "o").rect(2, 11, 8, 1, "o");
  return c.grid();
})();

export const filmReel: PixelGrid = (() => {
  const c = new PixelCanvas(15, 15).circle(7, 7, 7, "m").circle(7, 7, 6, "k");
  for (const [x, y] of [
    [7, 3],
    [11, 7],
    [7, 11],
    [3, 7],
  ] as const)
    c.circle(x, y, 1.6, "l");
  return c.circle(7, 7, 1.2, "o").grid();
})();

export const popcorn: PixelGrid = [
  "..o.yo.o..",
  ".oyoooyoo.",
  "oooyoooyoo",
  ".ooooyooo.",
  "tototototo",
  "tototototo",
  ".totototo.",
  ".totototo.",
  ".totototo.",
  "..tototo..",
  "..tototo..",
  "..tototo..",
];

export const headphones: PixelGrid = [
  "....kkkkkk....",
  "..kk......kk..",
  ".k..........k.",
  "k............k",
  "k............k",
  "k............k",
  "tt..........tt",
  "ttt........ttt",
  "ttt........ttt",
  "ttt........ttt",
  ".t..........t.",
];

/* ── The trail ──────────────────────────────────────────────────────────── */

/** A baseball cap, brim to the right */
export const cap: PixelGrid = [
  "...bbbbb.....",
  "..bbbobbb....",
  ".bbbbbbbbb...",
  ".bbbbbbbbb...",
  "bbbbbbbbbbbbb",
  "kkkkkkkkkkkkk",
];

/** A beanie with a pompom */
export const beanie: PixelGrid = [
  "....oo.....",
  "...oooo....",
  "...rrrr....",
  ".rrrrrrrr..",
  "rrrrrrrrrr.",
  "rrrrrrrrrr.",
  "urururururu",
  "urururururu",
];

/** A folded bandana, a triangle with white dots */
export const bandana: PixelGrid = [
  "ttttttttttttt",
  ".ttottttottt.",
  "..ttttottt...",
  "...totttt....",
  "....tttt.....",
  ".....tt......",
];

export const bucketHat: PixelGrid = [
  "...vvvvvvv...",
  "..vvvvvvvvv..",
  "..vvvvvvvvv..",
  "..wwwwwwwww..",
  "vvvvvvvvvvvvv",
];

/** A folded flannel shirt: red check, a collar on top */
export const flannel: PixelGrid = (() => {
  const c = new PixelCanvas(14, 9);
  c.each((x, y) => (x % 4 === 0 || y % 3 === 0 ? "u" : "t"));
  c.rect(4, 0, 6, 1, "o").rect(5, 1, 4, 1, "o").set(7, 2, "k").set(7, 5, "k");
  return c.grid();
})();

export const backpack: PixelGrid = [
  "....kkkk....",
  "...k....k...",
  ".pppppppppp.",
  "pppppppppppp",
  "pgggggggggpp",
  "pgggggggggpp",
  "pppppppppppp",
  "pppkkkkkpppp",
  "ppkppppkpppp",
  "ppkpyypkpppp",
  "ppkppppkpppp",
  "ppkkkkkkpppp",
  "pppppppppppp",
  ".pppppppppp.",
];

/** A cairn: stones stacked on the trail, the way hikers mark it */
export const cairn: PixelGrid = [
  ".....ll.....",
  "....llll....",
  "....mmmm....",
  "...mmmmmm...",
  "...llllll...",
  "..llllllll..",
  "..mmmmmmmm..",
  ".mmmmmmmmmm.",
  ".llllllllll.",
  "llllllllllll",
  "mmmmmmmmmmmm",
];

export const pineCone: PixelGrid = [
  "...g...",
  "..www..",
  ".wywyw.",
  ".wwwww.",
  "wywywyw",
  "wwwwwww",
  ".wywyw.",
  ".wwwww.",
  "..wyw..",
  "...w...",
];

/* ── Music, mind and fantasy ────────────────────────────────────────────── */

/** A music box, lid open, its little crank on the side; the notes are separate (they rise) */
export const musicBox: PixelGrid = [
  "uuuuuuuuuuu...",
  ".uuuuuuuuuuu..",
  "..uyyyyyyyyu..",
  "wwwwwwwwwwwww.",
  "woooooooooooww",
  "wywywywywywwwy",
  "wwwwwwwwwwwwwy",
  "wwwwwwwwwwwww.",
  "wwwwwyywwwwww.",
  "wwwwwwwwwwwww.",
];

export const musicNote: PixelGrid = [".kk", ".kk", ".k.", ".k.", "kk.", "kk."];

/** A brain on a little stand: psychology */
export const brain: PixelGrid = [
  "..rrrrrrr...",
  ".rrurrrurrr.",
  "rrrrurrrurrr",
  "rurrrurrrrur",
  "rrurrrrurrrr",
  ".rrrurrrurr.",
  "..rrrrrrr...",
  "....mmmm....",
  "..mmmmmmmm..",
];

/** A small green dragon figurine, wings up */
export const dragon: PixelGrid = [
  "...........g.....",
  "..........gg.....",
  ".gg......ggg.....",
  "gggg....gggg.....",
  "gygg...ggvgg.....",
  "ggggg.ggvvgg.....",
  "..gggggggvg......",
  "...ggggggggg.....",
  "...gggggggggg....",
  "...ggg...gggggg..",
  "..ggg.....ggggggg",
  "..gg..........ggg",
];

/** A d20, the die of every fantasy table */
export const d20: PixelGrid = [
  "....uuu....",
  "..uuuouuu..",
  ".uuuoooouu.",
  "uuuoouoouuu",
  "uuoouuuoouu",
  "uoouuuuuoou",
  "uuuuuuuuuuu",
  ".uuoouooou.",
  "..uuuouuu..",
  "....uuu....",
];

export const wizardHat: PixelGrid = [
  "......b.....",
  ".....bb.....",
  ".....bby....",
  "....bbbb....",
  "....bybb....",
  "...bbbbbb...",
  "...bbbbyb...",
  "..bbbbbbbb..",
  "..ybbbbbbb..",
  ".bbbbbbbbbb.",
  "yyyyyyyyyyyy",
  "bbbbbbbbbbbb",
];

/** A wooden bookend: keeps each group on a shelf to itself */
export const bookend: PixelGrid = [
  "ww..",
  "ww..",
  "ww..",
  "ww..",
  "ww..",
  "ww..",
  "ww..",
  "wwww",
  "wwww",
];

/* ── v5, second pass: more to fill each theme ───────────────────────────── */

/** A cinema ticket stub, perforated edge on the left */
export const ticket: PixelGrid = [
  "o.ooooooooooo",
  "ooyyyyyyyyyyo",
  "o.yttttttttyo",
  "ooyyyyyyyyyyo",
  "o.ykkk.kk.kyo",
  "ooyyyyyyyyyyo",
  "o.ooooooooooo",
];

/** Red-and-blue 3D glasses */
export const glasses3d: PixelGrid = [
  "k...........k",
  ".kkkkk.kkkkk.",
  ".kttk...kbbk.",
  ".kttkkkkkbbk.",
  ".kkkk...kkkk.",
];

export const lantern: PixelGrid = [
  "...kkk...",
  "..k...k..",
  ".kkkkkkk.",
  ".kyyyyyk.",
  ".kyoooyk.",
  ".kyoooyk.",
  ".kyyyyyk.",
  ".kkkkkkk.",
  "kkkkkkkkk",
];

/** A trail water bottle */
export const canteen: PixelGrid = [
  "..kk..",
  "..kk..",
  ".pppp.",
  "pppppp",
  "pggggp",
  "pggggp",
  "pggggp",
  "pppppp",
  "pppppp",
  ".pppp.",
];

export const sunglasses: PixelGrid = [
  "kkkkkkkkkkkkk",
  ".kkkk...kkkk.",
  ".kbbk...kbbk.",
  "..kk.....kk..",
];

export const crystalBall: PixelGrid = (() => {
  const c = new PixelCanvas(11, 12).circle(5, 5, 5, "b").circle(5, 5, 3.5, "p");
  c.set(3, 3, "o").set(4, 2, "o").set(7, 6, "y");
  return c.rect(2, 10, 7, 1, "w").rect(1, 11, 9, 1, "w").grid();
})();

export const potion: PixelGrid = [
  "...ww...",
  "...ll...",
  "..l..l..",
  ".l....l.",
  "lggggggl",
  "lggygggl",
  "lgggggyl",
  ".lggggl.",
  "..llll..",
];

/** A Rorschach card: psychology, an inkblot mirrored down the middle */
export const inkblot: PixelGrid = (() => {
  // A paper card with a line-coloured edge, so it reads on peach as well as on paper
  const c = new PixelCanvas(14, 11, "o")
    .rect(0, 0, 14, 1, "l")
    .rect(0, 10, 14, 1, "l")
    .rect(0, 0, 1, 11, "l")
    .rect(13, 0, 1, 11, "l");
  const half = [
    "......",
    "...kk.",
    "..kkkk",
    ".kk.kk",
    "kkkkk.",
    ".kkkkk",
    "..kk.k",
    "...kkk",
    "....k.",
  ];
  half.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === "k") c.set(1 + x, 1 + y, "k").set(12 - x, 1 + y, "k");
    }),
  );
  return c.grid();
})();

export const hourglass: PixelGrid = [
  "wwwwwww",
  ".lyyyl.",
  ".lyyyl.",
  "..lyl..",
  "...l...",
  "..lyl..",
  ".lyyyl.",
  "wwwwwww",
];
