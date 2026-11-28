import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * Two symbols the user asked for (v2, 2026-11-27), 20 × 20, generated from circles so the curves are
 * even rather than hand-placed. Both are decor: aria-hidden through PixelSprite, desktop only.
 *
 * Yin-yang: day and night meeting, the page's own idea (SPEC §8). It draws in ink and paper, so on a dark
 * time of day it inverts with the section and stays a yin-yang.
 */
export const yinYangPalette: PixelPalette = { k: pixelFill.ink, o: pixelFill.paper };

export const yinYang: PixelGrid = [
  ".....kkkkkkkkkk.....",
  "....kkkkkkkkkkkk....",
  "...kkkkkkkkkkkkok...",
  "..kkkkkkkookkkkook..",
  ".kkkkkkkooookkkoook.",
  "kkkkkkkkkookkkkoookk",
  "kkkkkkkkkkkkkkkooook",
  "kkkkkkkkkkkkkkoooook",
  "kkkkkkkkkkkkkkoooook",
  "kkkkkkkkkkkkoooooook",
  "kkkkkkkkoooooooooook",
  "kkkkkkoooooooooooook",
  "kkkkkkoooooooooooook",
  "kkkkkooooooooooooook",
  "kkkkkooookkoooooookk",
  ".kkkkoookkkkooooook.",
  "..kkkooookkooooook..",
  "...kkoooooooooook...",
  "....kkooooooookk....",
  ".....kkkkkkkkkk.....",
];

/* Peace sign as a sticker: accent strokes on a paper disc. */
export const peacePalette: PixelPalette = { a: pixelFill.accent, o: pixelFill.paper };

export const peace: PixelGrid = [
  ".....aaaaaaaaaa.....",
  "....aaaaoaaoaaaa....",
  "...aaaoooaaoooaaa...",
  "..aaoooooaaoooooaa..",
  ".aaooooooaaooooooaa.",
  "aaaooooooaaooooooaaa",
  "aaoooooooaaoooooooaa",
  "aaoooooooaaoooooooaa",
  "aooooooooaaooooooooa",
  "aooooooooaaooooooooa",
  "aoooooooaaaaoooooooa",
  "aooooooaaaaaaooooooa",
  "aaooooaaaaaaaaooooaa",
  "aaoooaaaoaaoaaaoooaa",
  "aaaoaaaooaaooaaaoaaa",
  ".aaaaaoooaaoooaaaaa.",
  "..aaaooooaaooooaaa..",
  "...aaaoooaaoooaaa...",
  "....aaaaoaaoaaaa....",
  ".....aaaaaaaaaa.....",
];

/*
 * The envelope on the "Write to me" key (v4), 10 × 8, in paper on the ink key. Closed at rest; the flap
 * lifts while the key is hovered or focused (components/hero/cta.css).
 */
export const envelopePalette: PixelPalette = { o: pixelFill.paper };

export const envelopeClosed: PixelGrid = [
  "..........",
  "..........",
  "oooooooooo",
  "oo......oo",
  "o.o....o.o",
  "o..oooo..o",
  "o........o",
  "oooooooooo",
];

export const envelopeOpen: PixelGrid = [
  "....oo....",
  "..oo..oo..",
  "oo......oo",
  "o........o",
  "o.o....o.o",
  "o..oooo..o",
  "o........o",
  "oooooooooo",
];

/* A pixel paperclip holding the hero's file card (v7): ink wire, 6 × 14. Decoration. */
export const paperclipPalette: PixelPalette = { k: pixelFill.inkMuted };

export const paperclip: PixelGrid = [
  ".kkkk.",
  "k....k",
  "k.kk.k",
  "k.k..k",
  "k.k..k",
  "k.k..k",
  "k.k..k",
  "k.k..k",
  "k.k..k",
  "k.kkkk",
  "k.....",
  "k....k",
  ".kkkk.",
  "......",
];
