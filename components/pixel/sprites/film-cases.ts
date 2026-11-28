import { pixelFill, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";

/*
 * The favourite films as DVD cases on the shelves (v6, user: "filmleri gerçekten bir film kutusu gibi
 * yap, o filme uygun şekilde"). Each case gets its own insert colour, typeface and a small generic motif
 * taken from what the film is about: never its poster, cover or any of its artwork, original or redrawn
 * (SPEC §9, FSEK md. 6/21). The title is set in our own type, which SPEC §9 allows. Decor only.
 */

/** Motifs draw in the case's text colour, so one 8 × 8 grid works on any insert */
export const motifPalette: PixelPalette = { "#": pixelFill.current };

type Motif = PixelGrid;

const parachute: Motif = [
  "..####..",
  ".######.",
  "########",
  "#.#..#.#",
  ".#.##.#.",
  "..#..#..",
  "...##...",
  "...##...",
];
const globe: Motif = [
  "..####..",
  ".#.##.#.",
  "#..##..#",
  "########",
  "#..##..#",
  ".#.##.#.",
  "..####..",
  "........",
];
const pine: Motif = [
  "...#....",
  "..###...",
  ".#####..",
  "..###...",
  ".#####..",
  "#######.",
  "...#....",
  "...#....",
];
const split: Motif = [
  "####....",
  "####....",
  "####....",
  "####....",
  "....####",
  "....####",
  "....####",
  "....####",
];
const brick: Motif = [
  ".##..##.",
  ".##..##.",
  "########",
  "########",
  "########",
  "########",
  "........",
  "........",
];
const bat: Motif = [
  "#......#",
  "##.##.##",
  "########",
  ".######.",
  "..#..#..",
  "........",
  "........",
  "........",
];
const raft: Motif = [
  "...#....",
  "..##....",
  ".###....",
  "...#....",
  "########",
  ".#.#.#.#",
  "........",
  "........",
];
const vinyl: Motif = [
  "..####..",
  ".######.",
  "###..###",
  "##.##.##",
  "###..###",
  ".######.",
  "..####..",
  "........",
];
const smile: Motif = [
  "..####..",
  ".#....#.",
  "#.#..#.#",
  "#......#",
  "#.#..#.#",
  ".#.##.#.",
  "..####..",
  "........",
];
const heart: Motif = [
  ".##.##..",
  "#######.",
  "#######.",
  ".#####..",
  "..###...",
  "...#....",
  "........",
  "........",
];
const cassette: Motif = [
  "########",
  "#......#",
  "#.#..#.#",
  "#......#",
  "#.####.#",
  "########",
  "........",
  "........",
];
const fish: Motif = [
  "........",
  ".####..#",
  "######.#",
  "#.######",
  "######.#",
  ".####..#",
  "........",
  "........",
];
const cross: Motif = [
  "#......#",
  ".#....#.",
  "..#..#..",
  "...##...",
  "..#..#..",
  ".#....#.",
  "#......#",
  "........",
];
const submarine: Motif = [
  "....#...",
  "....##..",
  "..####..",
  ".######.",
  "########",
  ".######.",
  "........",
  "........",
];

export type FilmCase = {
  /** Insert colour and its AA text colour (tape pairs from the tokens, or the base ink/paper set) */
  skin: string;
  /** The title's typeface: each case reads like its own film */
  font: "font-accent" | "font-display" | "font-mono" | "font-hand" | "font-sans";
  motif: Motif;
};

const fallback: FilmCase = { skin: "bg-ink text-paper", font: "font-display", motif: cassette };

const cases: Record<string, FilmCase> = {
  Parachute: {
    skin: "bg-cassette-petrol text-on-cassette-petrol",
    font: "font-accent",
    motif: parachute,
  },
  "Breaking Boundaries: The Science of Our Planet": {
    skin: "bg-cassette-midnight text-on-cassette-midnight",
    font: "font-mono",
    motif: globe,
  },
  "Train Dreams": {
    skin: "bg-cassette-olive text-on-cassette-olive",
    font: "font-accent",
    motif: pine,
  },
  "High and Low": { skin: "bg-paper text-ink", font: "font-display", motif: split },
  "The Lego Movie": {
    skin: "bg-cassette-mustard text-on-cassette-mustard",
    font: "font-display",
    motif: brick,
  },
  "What We Do in the Shadows": {
    skin: "bg-cassette-burgundy text-on-cassette-burgundy",
    font: "font-accent",
    motif: bat,
  },
  "The Peanut Butter Falcon": {
    skin: "bg-cassette-terracotta text-on-cassette-terracotta",
    font: "font-hand",
    motif: raft,
  },
  "Empire Records": {
    skin: "bg-cassette-rose text-on-cassette-rose",
    font: "font-display",
    motif: vinyl,
  },
  "It's Kind of a Funny Story": { skin: "bg-paper text-ink", font: "font-sans", motif: smile },
  "The Boy, the Mole, the Fox and the Horse": {
    skin: "bg-line text-ink",
    font: "font-hand",
    motif: heart,
  },
  "Sing Street": {
    skin: "bg-cassette-burgundy text-on-cassette-burgundy",
    font: "font-display",
    motif: cassette,
  },
  "Big Fish": {
    skin: "bg-cassette-petrol text-on-cassette-petrol",
    font: "font-accent",
    motif: fish,
  },
  "Project X": { skin: "bg-ink text-paper", font: "font-display", motif: cross },
  Submarine: {
    skin: "bg-cassette-midnight text-on-cassette-midnight",
    font: "font-mono",
    motif: submarine,
  },
};

/** A film's case design; a title added later gets a plain dark case until it has its own */
export function filmCase(title: string): FilmCase {
  return cases[title] ?? fallback;
}

export const filmMotifs = {
  parachute,
  globe,
  pine,
  split,
  brick,
  bat,
  raft,
  vinyl,
  smile,
  heart,
  cassette,
  fish,
  cross,
  submarine,
};
