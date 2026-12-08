import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * v10 (user: "ilk okandan sonra Łódź'dan uçak kalkabilir scrolladıkça"): a small airliner from the side,
 * nose to the right, 16 × 10: a rose tail, a paper fuselage with a row of windows, one wing below.
 */
export const planePalette: PixelPalette = {
  k: pixelFill.ink,
  w: pixelFill.paper,
  b: pixelFill.midnight,
  r: pixelFill.rose,
};

export const plane: PixelGrid = [
  "kk..............",
  "krk.............",
  "krrk............",
  "kwwwkkkkkkkkkk..",
  "kwbwbwbwbwbwwwk.",
  "kwwwwwwwwwwwwwwk",
  ".kkkkkwwwwkkkkk.",
  "......kwwk......",
  ".....kwwk.......",
  ".....kkk........",
];
