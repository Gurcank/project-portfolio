import { describe, expect, it } from "vitest";

import { checkAboutLinks, checkCredits, checkPrinciples } from "@/lib/content/integrity";
import {
  hasMalformedChip,
  layoutStory,
  parseStory,
  storyChipSlugs,
  storyPlainText,
} from "@/lib/content/story";

const tapes = [
  { slug: "erasmusmap", respectful: false },
  { slug: "atamap", respectful: true },
];

const about = (story: string, notes: { target: string }[] = []) => [
  { locale: "tr", about: { story, notes } },
];

describe("parseStory", () => {
  it("splits text and chips, keeping punctuation in the text", () => {
    expect(parseStory("Bir harita [ErasmusMap](#erasmusmap), sonra.")).toEqual([
      { kind: "text", text: "Bir harita " },
      { kind: "chip", label: "ErasmusMap", slug: "erasmusmap" },
      { kind: "text", text: ", sonra." },
    ]);
  });

  it("reads a two-word label with Turkish letters", () => {
    expect(storyChipSlugs("bir belgesel [İklim Krizi](#iklim-krizi).")).toEqual(["iklim-krizi"]);
    expect(storyPlainText("bir belgesel [İklim Krizi](#iklim-krizi).")).toBe(
      "bir belgesel İklim Krizi.",
    );
  });
});

describe("broken chips fail the build", () => {
  it("flags link syntax the chip pattern doesn't match", () => {
    expect(hasMalformedChip("[ErasmusMap](erasmusmap)")).toBe(true);
    expect(hasMalformedChip("[ErasmusMap]")).toBe(true);
    expect(hasMalformedChip("a map [ErasmusMap](#erasmusmap).")).toBe(false);
  });

  it("rejects a chip to a tape that doesn't exist", () => {
    expect(() => checkAboutLinks(about("[Ghost](#ghost)"), tapes)).toThrow(/chip #ghost/);
  });

  it("rejects a note whose phrase isn't in the story's text", () => {
    expect(() =>
      checkAboutLinks(
        about("Bir harita [ErasmusMap](#erasmusmap).", [{ target: "bir film" }]),
        tapes,
      ),
    ).toThrow(/not in the story's text/);
    // A chip label is not text a note can point at
    expect(() =>
      checkAboutLinks(
        about("Bir harita [ErasmusMap](#erasmusmap).", [{ target: "ErasmusMap" }]),
        tapes,
      ),
    ).toThrow(/not in the story's text/);
  });

  it("rejects a margin note on the words leading into ATAMap (SPEC §6)", () => {
    expect(() =>
      checkAboutLinks(about("bir başkası [ATAMap](#atamap).", [{ target: "bir başkası" }]), tapes),
    ).toThrow(/no margin note on atamap/);
  });

  it("accepts phrases next to other chips", () => {
    expect(() =>
      checkAboutLinks(
        about("Bir harita [ErasmusMap](#erasmusmap) ve [ATAMap](#atamap). Sonra film.", [
          { target: "Bir harita" },
          { target: "Sonra film" },
        ]),
        tapes,
      ),
    ).not.toThrow();
  });
});

describe("layoutStory", () => {
  it("marks the phrase and puts the note after the chip and its comma", () => {
    expect(
      layoutStory("Bir harita [ErasmusMap](#erasmusmap), sonra.", [
        { target: "Bir harita", text: "not" },
      ]),
    ).toEqual([
      { kind: "target", text: "Bir harita", order: 0 },
      { kind: "text", text: " " },
      { kind: "chip", label: "ErasmusMap", slug: "erasmusmap" },
      { kind: "text", text: "," },
      { kind: "note", text: "not", order: 0 },
      { kind: "text", text: " sonra." },
    ]);
  });

  it("puts the note at the end of the sentence when no chip comes first", () => {
    expect(
      layoutStory("Önce sessizim. Yürüyüşte değilsem film izlerim. Son.", [
        { target: "Yürüyüşte değilsem", text: "not" },
      ]),
    ).toEqual([
      { kind: "text", text: "Önce sessizim. " },
      { kind: "target", text: "Yürüyüşte değilsem", order: 0 },
      { kind: "text", text: " film izlerim." },
      { kind: "note", text: "not", order: 0 },
      { kind: "text", text: " Son." },
    ]);
  });

  it("keeps the reading text whole and drops a note with no phrase", () => {
    const story = "Bir [ErasmusMap](#erasmusmap) harita. İki film.";
    const items = layoutStory(story, [
      { target: "İki film", text: "a" },
      { target: "yok", text: "b" },
      { target: "Bir", text: "c" },
    ]);
    const text = items
      .map((item) => (item.kind === "chip" ? item.label : item.kind === "note" ? "" : item.text))
      .join("");
    expect(text).toBe(storyPlainText(story));
    expect(items.filter((item) => item.kind === "note").map((item) => item.text)).toEqual([
      "c",
      "a",
    ]);
  });
});

describe("checkPrinciples", () => {
  const five = [1, 2, 3, 4, 5].map((order) => ({ order, project: "erasmusmap" }));

  it("needs three to nine principles with unique order", () => {
    expect(() => checkPrinciples(five)).not.toThrow();
    const nine = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((order) => ({ order, project: "atamap" }));
    expect(() => checkPrinciples(nine)).not.toThrow();
    expect(() => checkPrinciples(five.slice(0, 2))).toThrow(/expected 3–9/);
    expect(() => checkPrinciples([...nine, { order: 10, project: "atamap" }])).toThrow(
      /expected 3–9/,
    );
    expect(() => checkPrinciples([...five.slice(0, 4), { order: 1, project: "atamap" }])).toThrow(
      /duplicate order/,
    );
  });
});

describe("checkCredits", () => {
  const site = [
    { locale: "tr", credits: { groups: { font: "Fontlar", photo: "Fotoğraf" } } },
    { locale: "en", credits: { groups: { font: "Fonts", photo: "Photo" } } },
  ];
  const portrait = "https://gallica.bnf.fr/ark:/12148/btv1b9053984d";
  const font = {
    kind: "font",
    name: "Archivo",
    source: "https://fonts.google.com/specimen/Archivo",
  };
  const photo = { kind: "photo", name: "Portrait", source: portrait };

  it("accepts credited fonts and a credited portrait", () => {
    expect(() =>
      checkCredits({ credits: [font, photo], site, portraitSource: portrait, fonts: ["Archivo"] }),
    ).not.toThrow();
  });

  it("fails when the portrait has no matching photo credit", () => {
    expect(() =>
      checkCredits({ credits: [font], site, portraitSource: portrait, fonts: ["Archivo"] }),
    ).toThrow(/no photo credit for the portrait/);
  });

  it("fails when a loaded font is not credited", () => {
    expect(() => checkCredits({ credits: [font], site, fonts: ["Archivo", "Caveat"] })).toThrow(
      /font "Caveat" has no credit/,
    );
  });

  it("fails when a kind of credit has no group label", () => {
    const ai = { kind: "ai", name: "Claude", source: "https://www.anthropic.com/claude" };
    expect(() => checkCredits({ credits: [font, ai], site, fonts: ["Archivo"] })).toThrow(
      /no label for credit group "ai"/,
    );
  });
});
