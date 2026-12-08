import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * The pixel avatar (V3). Drawn from Gürcan's portrait: `scripts/make-avatar.ts` snapped the photo to
 * these colours, then the grid was cleaned by hand (straight fringe, short sides, black collared shirt
 * with one button). The photo itself is not in the repo.
 */

export const avatarPalette: PixelPalette = {
  k: pixelFill.ink, // hair, brows, eyes, shirt
  m: pixelFill.inkMuted, // collar edge, so the shirt reads as a shirt on black
  s: pixelFill.skin,
  d: pixelFill.skinShade,
  r: pixelFill.rose, // lips
  p: pixelFill.paper, // shirt button
};

/** Head and shoulders, 32 × 28: the hero portrait. */
export const avatarPortrait: PixelGrid = [
  "...........kkkkkkkkkk...........",
  ".........kkkkkkkkkkkkkk.........",
  "........kkkkkkkkkkkkkkkk........",
  ".......kkkkkkkkkkkkkkkkkk.......",
  ".......kkkkkkkkkkkkkkkkkk.......",
  ".......kkkkkkkkkkkkkkkkkk.......",
  ".......kksssssssssssssskk.......",
  ".......kdssssssssssssssdk.......",
  ".......kdskkksssssskkksdk.......",
  "......sddsskksssssskkssdds......",
  "......sddssssssddssssssdds......",
  "........dsssssddddsssssd........",
  "........dssssssssssssssd........",
  "........dsssssrrrrsssssd........",
  "........dssssssssssssssd........",
  ".........dssssssssssssd.........",
  "..........ddssssssssdd..........",
  "............dssssssd............",
  "............dssssssd............",
  "............dssssssd............",
  ".......kkkkkdssssssdkkkkk.......",
  ".....kkkkkkkmssssssmkkkkkkk.....",
  "...kkkkkkkkkkmssssmkkkkkkkkkk...",
  "..kkkkkkkkkkkkmssmkkkkkkkkkkkk..",
  ".kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk.",
  "kkkkkkkkkkkkkkkpkkkkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
  "kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk",
];

/*
 * The small walker, 12 × 16, for the scroll journey (V5) and the footer camp (V8). v10 fourth round
 * (user: "sol tarafta scrolladıkça aşağı inen beni de aynı şekilde düzenle"): dressed as at the desk, a
 * white T-shirt (paper, edged in the line colour so it reads on the light page), black shorts, bare
 * shins and white socks. The hero portrait keeps its black shirt. A four-frame walk: one foot forward,
 * passing, the other foot forward, passing; and a wave.
 */
export const walkerPalette: PixelPalette = {
  ...avatarPalette,
  w: pixelFill.paper, // the T-shirt
  l: pixelFill.line, // its edges and folds, the socks
};

const walkerTop = [
  "...kkkkkk...",
  "..kkkkkkkk..",
  "..kssssssk..",
  "..skksskks..",
  "..ssssssss..",
  "...ssrrss...",
  "....dssd....",
  "..lwwwwwwl..",
];

export const walkerStand: PixelGrid = [
  ...walkerTop,
  ".lwwwwwwwwl.",
  ".swwwwwwwws.",
  ".s.lwwwwl.s.",
  "...kkkkkk...",
  "...kk..kk...",
  "...ss..ss...",
  "...ss..ss...",
  "..lll..lll..",
];

export const walkerStepA: PixelGrid = [
  ...walkerTop,
  ".lwwwwwwwwl.",
  "swwwwwwwwws.",
  "s..lwwwwl..s",
  "...kkkkkk...",
  "..kk....kk..",
  "..ss....ss..",
  ".ss......ss.",
  ".ll......ll.",
];

/** Passing: the legs together under him, between the two strides. */
export const walkerPass: PixelGrid = [
  ...walkerTop,
  ".lwwwwwwwwl.",
  ".swwwwwwwws.",
  ".s.lwwwwl.s.",
  "...kkkkkk...",
  "....kkkk....",
  "....ssss....",
  "....s.ss....",
  "...ll.lll...",
];

export const walkerStepB: PixelGrid = [
  ...walkerTop,
  ".lwwwwwwwwl.",
  ".swwwwwwwwws",
  ".s.lwwwwl..s",
  "...kkkkkk...",
  "....kkkk....",
  "....ssss....",
  "....ssss....",
  "...ll..ll...",
];

export const walkerWave: PixelGrid = [
  ...walkerTop.slice(0, 7),
  "..lwwwwwwl.s",
  ".lwwwwwwwwls",
  ".swwwwwwwl..",
  ".s.lwwwwl...",
  "...kkkkkk...",
  "...kk..kk...",
  "...ss..ss...",
  "...ss..ss...",
  "..lll..lll..",
];

/** Sitting by the fire (V8), 12 × 12: knees up, hands out to the warmth. */
export const walkerSitting: PixelGrid = [
  "...kkkkkk...",
  "..kkkkkkkk..",
  "..kssssssk..",
  "..skksskks..",
  "..ssssssss..",
  "...ssrrss...",
  "....dssd....",
  "..lwwwwwwl..",
  ".lwwwwwwwwss",
  ".lwwwwwwwl..",
  ".kkkkkssss..",
  ".kkk....lll.",
];
