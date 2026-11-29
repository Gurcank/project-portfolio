"use client";

import "@/components/experience/decor.css";
import "@/components/experience/kusadasi.css";
import { useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import type { DecorSlotName, RoomSlotName } from "@/components/experience/DecorSlot";
import { PixelCanvas } from "@/components/pixel/canvas";
import { gridSize, type PixelGrid, type PixelPalette } from "@/components/pixel/pixel";
import {
  plantBase,
  plantFlower,
  plantLeaves,
  plantPalette,
} from "@/components/pixel/sprites/plant";
import {
  bookRow,
  boots,
  camera,
  compass,
  globe,
  greatWave,
  lamp,
  mapRoll,
  paintingPalette,
  recordPlayer,
  recordSleeves,
  roomPalette,
  starryNight,
  tortoiseTrainer,
} from "@/components/pixel/sprites/room";
import { PixelSprite } from "@/components/pixel/PixelSprite";
import { cdPlayerFrames, cdPlayerPalette } from "@/components/pixel/sprites/cd-player";
import { filmCase, motifPalette } from "@/components/pixel/sprites/film-cases";
import {
  gullFrames,
  gullPalette,
  istanbulScene,
  kusadasiPalette,
  kusadasiScene,
  kusadasiSun,
  sunPalette,
} from "@/components/pixel/sprites/kusadasi";
import { stampPalette, stampSprites, type StampSprite } from "@/components/pixel/sprites/stamps";
import { yinYang, yinYangPalette } from "@/components/pixel/sprites/symbols";
import {
  backpack,
  bandana,
  beanie,
  bookend,
  brain,
  bucketHat,
  cairn,
  cap,
  clapperboard,
  collectionPalette,
  d20,
  dragon,
  filmReel,
  flannel,
  headphones,
  musicBox,
  musicNote,
  pineCone,
  popcorn,
  wizardHat,
  ticket,
  glasses3d,
  lantern,
  canteen,
  sunglasses,
  crystalBall,
  potion,
  inkblot,
  hourglass,
} from "@/components/pixel/sprites/collection";

export type DecorData = {
  films: { title: string; year: string }[];
  records: { artist: string; album: string; lang: "tr" | "en" }[];
  stamps: { sprite: StampSprite; name: string }[];
};

/**
 * A favourite film as a DVD case standing on the shelf (v6): its own insert colour, typeface and a small
 * motif from what the film is about (film-cases.ts; never its poster). It pulls out a step under the
 * pointer, the way you would take a case off a shelf.
 */
function DvdCase({ title, year }: { title: string; year: string }) {
  const design = filmCase(title);
  return (
    <div
      lang="en"
      className={`decor-item hover-pull dvd-case flex h-32 w-6 flex-col items-center justify-between rounded-sm py-2 text-label leading-none ${design.skin}`}
    >
      <PixelSprite grid={design.motif} palette={motifPalette} className="w-4 shrink-0" />
      {/* Read bottom to top, like every spine on these shelves */}
      <span className={`decor-spine-text min-h-0 flex-1 py-2 ${design.font}`}>{title}</span>
      <span className="shrink-0 font-mono">{year.slice(-2)}</span>
    </div>
  );
}

// Each polaroid's tilt, picked by hand so neighbours lean different ways (v5b stamps → v8 polaroids)
const POLAROID_TILT = [-4, 3, -2, 5, -5, 2, -3];

/**
 * A place I've walked, as a polaroid stuck onto the shelf with a strip of tape (v8, user: "polaroidleri
 * rafların üstüne yapıştır"; they were stamps scattered in the gutters): the pixel picture in a paper
 * frame, the place written under it by hand.
 */
function Polaroid({ sprite, name, index }: DecorData["stamps"][number] & { index: number }) {
  return (
    <span
      className="polaroid decor-item"
      style={{ rotate: `${POLAROID_TILT[index % POLAROID_TILT.length]}deg` }}
    >
      <PixelSprite grid={stampSprites[sprite]} palette={stampPalette} className="w-full" />
      <span className="polaroid-caption font-hand text-label leading-tight">{name}</span>
    </span>
  );
}

/**
 * A shelf object at the room's pixel size (room.css: --room-pixel × columns). v6: only a few objects
 * answer the pointer, each in its own way (decor.css): "glow" lights up, "roll" turns over once.
 */
function RoomSprite({
  grid,
  palette = roomPalette,
  hover,
}: {
  grid: PixelGrid;
  palette?: PixelPalette;
  hover?: "glow" | "roll";
}) {
  return (
    <span
      className={`room-sprite decor-item block ${hover ? `hover-${hover}` : ""}`}
      style={{ ["--cols" as string]: gridSize(grid).width }}
    >
      <PixelSprite grid={grid} palette={palette} className="w-full" />
    </span>
  );
}

/** A framed painting, a little larger than the shelf objects. */
function Painting({ grid }: { grid: PixelGrid }) {
  return (
    <span
      className="room-painting decor-item"
      style={{ ["--cols" as string]: gridSize(grid).width }}
    >
      <PixelSprite grid={grid} palette={paintingPalette} />
    </span>
  );
}

/** v5: one object from the new collection (its palette adds pine green) */
const Item = ({ grid, hover }: { grid: PixelGrid; hover?: "glow" | "roll" }) => (
  <RoomSprite grid={grid} palette={collectionPalette} hover={hover} />
);

// Small things piled on each other (hats on hats, a lantern on a canteen): one shelf holds more
const Pile = ({ children }: { children: ReactNode }) => (
  <span className="flex shrink-0 flex-col items-center justify-end">{children}</span>
);

/**
 * The music box (v5): three notes rise from it in turn and fade, the way a tune would. Auto motion with a
 * reason (it plays), stopped by the pause control and reduced motion (decor.css).
 */
function MusicBox() {
  return (
    <span className="music-box hover-play relative block">
      <Item grid={musicBox} />
      {[0, 1, 2].map((note) => (
        <span key={note} className={`music-note music-note-${note}`}>
          <PixelSprite grid={musicNote} palette={collectionPalette} className="w-full" />
        </span>
      ))}
    </span>
  );
}

// The potted plant from the 404, fully grown and flowering, as one sprite for the shelf
const pottedPlant = [plantBase, ...plantLeaves, plantFlower]
  .reduce((canvas, layer) => canvas.stamp(layer, 0, 0), new PixelCanvas(16, 24))
  .grid();

// A page gutter holds three tapes with a gap, or four record sleeves pressed together
function Stack({ children, tight = false }: { children: ReactNode; tight?: boolean }) {
  return <div className={`flex items-end ${tight ? "gap-0" : "gap-1"}`}>{children}</div>;
}

/**
 * The room (SPEC §6, INS-21/25/27; v3 "odayı büyüt"): favourite films as DVD cases and the places I
 * walk as polaroids on the shelves (v8); inside the sections, wooden shelves with books, objects and the records
 * in original pixel sleeves, and three paintings after public-domain works. Rendered into the gutter slots each
 * section reserves (DecorSlot), so nothing here decides layout or can land on top of text.
 */
export default function DecorLayer({ films, records, stamps }: DecorData) {
  // Client-only (loaded with ssr: false after idle), so the slots are already in the DOM here
  const [slots] = useState(() => {
    const found = new Map<string, Element>();
    document.querySelectorAll("[data-decor-slot]").forEach((element) => {
      found.set(element.getAttribute("data-decor-slot")!, element);
    });
    return found;
  });

  const dvds = (from: number, to: number) => (
    <Stack>
      {films.slice(from, to).map((film) => (
        <DvdCase key={film.title} {...film} />
      ))}
    </Stack>
  );
  // The records stand face out on the About shelf, each in its own original pixel sleeve; the CD player
  // (v4: the TV took over its job) stays in the collection, beside the turntable
  // v6: the sleeves stand fanned in a crate, each half over the next, so the whole collection fits
  const vinyl = (
    <>
      <RoomSprite grid={recordPlayer} />
      <RoomSprite grid={cdPlayerFrames[0]!} palette={cdPlayerPalette} />
      <span className="record-fan flex items-end">
        {records.map((record, i) => (
          <span key={record.album} lang={record.lang} title={`${record.artist} · ${record.album}`}>
            <RoomSprite grid={recordSleeves[i % recordSleeves.length]!} />
          </span>
        ))}
      </span>
    </>
  );
  // The places I've walked, as polaroids on the two shelves with room to spare (v8): the About shelf is
  // already full with the records and the fantasy set
  const polaroids = (from: number, to: number) => (
    <span className="flex items-end gap-2">
      {stamps.slice(from, to).map((item, i) => (
        <Polaroid key={item.sprite} {...item} index={from + i} />
      ))}
    </span>
  );

  // v5 → v6: from Kuşadası at sunset to İstanbul by night, in the day → night seam (kusadasi.css)
  const kusadasi = (
    <div className="kusadasi">
      <div className="kusadasi-panorama">
        {/* The sun sits behind the scene, so the sea covers it as it sets */}
        <span className="kusadasi-sun">
          <PixelSprite grid={kusadasiSun} palette={sunPalette} className="block w-full" />
        </span>
        <PixelSprite grid={kusadasiScene} palette={kusadasiPalette} className="kusadasi-scene" />
        <PixelSprite grid={istanbulScene} palette={kusadasiPalette} className="kusadasi-scene" />
        {[0, 1].map((gull) => (
          <span key={gull} className={`kusadasi-gull kusadasi-gull-${gull}`}>
            <PixelSprite grid={gullFrames[0]!} palette={gullPalette} />
            <PixelSprite grid={gullFrames[1]!} palette={gullPalette} />
          </span>
        ))}
      </div>
    </div>
  );

  const pieces: [DecorSlotName | RoomSlotName, ReactNode][] = [
    ["seam-scene", kusadasi],
    ["principles-right", <RoomSprite key="compass" grid={compass} />],
    ["colophon-right", <RoomSprite key="globe" grid={globe} />],
    // v6: one shelf per section (user: "rafları her kısım arası için 1'e düşür, üstündekileri çoğalt"),
    // everything the two planks held now on one, grouped by theme and piled where things stack
    [
      "work-shelf",
      <>
        <RoomSprite grid={bookRow(1922, 9)} />
        {dvds(0, 7)}
        <Item grid={bookend} />
        <RoomSprite grid={camera} />
        <Pile>
          <Item grid={ticket} />
          <Item grid={clapperboard} />
        </Pile>
        <Item grid={filmReel} />
        <Pile>
          <Item grid={glasses3d} />
          <Item grid={popcorn} />
        </Pile>
        <span className="ml-auto" />
        {polaroids(0, 3)}
        <RoomSprite grid={bookRow(7, 7)} />
        <RoomSprite grid={pottedPlant} palette={plantPalette} />
        <RoomSprite grid={lamp} />
      </>,
    ],
    [
      "principles-shelf",
      <>
        <Pile>
          <Item grid={cap} />
          <Item grid={beanie} />
          <Item grid={bucketHat} />
        </Pile>
        <Pile>
          <Item grid={bandana} />
          <Item grid={flannel} />
        </Pile>
        <RoomSprite grid={boots} />
        <Pile>
          <Item grid={sunglasses} />
          <Item grid={backpack} />
        </Pile>
        <Pile>
          <Item grid={lantern} hover="glow" />
          <Item grid={canteen} />
        </Pile>
        <Item grid={cairn} />
        <Pile>
          <Item grid={pineCone} />
          <RoomSprite grid={mapRoll} />
        </Pile>
        <span className="ml-auto" />
        {polaroids(3, 7)}
        {dvds(7, 14)}
        <RoomSprite grid={bookRow(19, 6)} />
        {/* The yin-yang that sat in the day → night seam until v5 */}
        <RoomSprite grid={yinYang} palette={yinYangPalette} />
      </>,
    ],
    [
      "about-shelf",
      <>
        {vinyl}
        <MusicBox />
        <Item grid={headphones} />
        <span className="ml-auto" />
        <Pile>
          <Item grid={brain} />
          <Item grid={inkblot} />
        </Pile>
        <RoomSprite grid={bookRow(1956, 7)} />
        <Item grid={hourglass} />
        <Pile>
          <Item grid={wizardHat} />
          <Item grid={potion} />
        </Pile>
        <Item grid={crystalBall} hover="glow" />
        <Item grid={dragon} />
        <Item grid={d20} hover="roll" />
      </>,
    ],
    ["principles-painting", <Painting key="starry" grid={starryNight} />],
    ["colophon-painting", <Painting key="tortoise" grid={tortoiseTrainer} />],
    ["contact-painting", <Painting key="wave" grid={greatWave} />],
  ];

  return pieces.map(([name, node]) => {
    const slot = slots.get(name);
    return slot ? createPortal(node, slot, name) : null;
  });
}
