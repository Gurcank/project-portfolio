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
import {
  gullFrames,
  gullPalette,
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

// Base palette only: the cassette colours belong to the projects on the shelf (SPEC §8)
const vhsSkins = ["bg-ink text-paper", "bg-ink-muted text-paper", "bg-line text-ink"] as const;

function VhsSpine({ title, year, skin }: { title: string; year: string; skin: string }) {
  return (
    <div
      lang="en"
      className={`decor-item flex h-32 w-4 flex-col items-center justify-between rounded-sm py-1 font-mono text-label leading-none ${skin}`}
    >
      {/* Read bottom to top: the title starts at the foot and ends in "…", the year sits at the top end */}
      <span className="decor-spine-text shrink-0">{year.slice(-2)}</span>
      <span className="decor-spine-text min-h-0 flex-1 pt-1">{title}</span>
    </div>
  );
}

// Each stamp's tilt, picked by hand so neighbours lean different ways: a scatter, not a column (v5b)
const STAMP_TILT = [-7, 5, -3, 8, -5, 3, -8] as const;

function Stamp({ sprite, name, index }: DecorData["stamps"][number] & { index: number }) {
  return (
    <div
      // Narrower than the gutter, so the tilted stamp still stays inside it
      className="decor-item flex w-12 flex-col items-center gap-1"
      style={{ rotate: `${STAMP_TILT[index % STAMP_TILT.length]}deg` }}
    >
      <PixelSprite grid={stampSprites[sprite]} palette={stampPalette} className="w-10" />
      {/* Stays inside the gutter: a long place name wraps instead of running off the screen */}
      <span className="w-full text-center font-mono text-label leading-tight wrap-anywhere text-ink-muted">
        {name}
      </span>
    </div>
  );
}

/** A shelf object at the room's pixel size (room.css: --room-pixel × columns). */
function RoomSprite({ grid, palette = roomPalette }: { grid: PixelGrid; palette?: PixelPalette }) {
  return (
    <span
      className="room-sprite decor-item block"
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
const Item = ({ grid }: { grid: PixelGrid }) => (
  <RoomSprite grid={grid} palette={collectionPalette} />
);

/**
 * The music box (v5): three notes rise from it in turn and fade, the way a tune would. Auto motion with a
 * reason (it plays), stopped by the pause control and reduced motion (decor.css).
 */
function MusicBox() {
  return (
    <span className="music-box relative block">
      <Item grid={musicBox} />
      {[0, 1, 2].map((note) => (
        <span key={note} className={`music-note music-note-${note}`}>
          <PixelSprite grid={musicNote} palette={collectionPalette} className="w-full" />
        </span>
      ))}
    </span>
  );
}

// A gap between groups on a shelf, so each theme stands together
const Gap = () => <span className="w-8 shrink-0" />;

// The potted plant from the 404, fully grown and flowering, as one sprite for the shelf
const pottedPlant = [plantBase, ...plantLeaves, plantFlower]
  .reduce((canvas, layer) => canvas.stamp(layer, 0, 0), new PixelCanvas(16, 24))
  .grid();

// A page gutter holds three tapes with a gap, or four record sleeves pressed together
function Stack({ children, tight = false }: { children: ReactNode; tight?: boolean }) {
  return <div className={`flex items-end ${tight ? "gap-0" : "gap-1"}`}>{children}</div>;
}

/**
 * The room (SPEC §6, INS-21/25/27; v3 "odayı büyüt"): favourite films as VHS spines and the places I
 * walk as stamps in the gutters; inside the sections, wooden shelves with books, objects and the records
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

  const vhs = (from: number, to: number) => (
    <Stack>
      {films.slice(from, to).map((film, i) => (
        <VhsSpine key={film.title} {...film} skin={vhsSkins[(from + i) % vhsSkins.length]!} />
      ))}
    </Stack>
  );
  // The records stand face out on the About shelf, each in its own original pixel sleeve; the CD player
  // (v4: the TV took over its job) stays in the collection, beside the turntable
  const vinyl = (
    <>
      <RoomSprite grid={recordPlayer} />
      <RoomSprite grid={cdPlayerFrames[0]!} palette={cdPlayerPalette} />
      {records.map((record, i) => (
        <span key={record.album} lang={record.lang} title={`${record.artist} · ${record.album}`}>
          <RoomSprite grid={recordSleeves[i % recordSleeves.length]!} />
        </span>
      ))}
    </>
  );
  // One stamp per gutter spot, so the places are scattered down the page (v5b)
  const stampAt = (index: number) => {
    const item = stamps[index];
    return item ? <Stamp key={item.sprite} {...item} index={index} /> : null;
  };

  // v5: Kuşadası at sunset in the day → night seam (kusadasi.css). The sun sits behind the scene, so the
  // sea covers it as it sets
  const kusadasi = (
    <div className="kusadasi">
      <span className="kusadasi-sun">
        <PixelSprite grid={kusadasiSun} palette={sunPalette} className="block w-full" />
      </span>
      <PixelSprite grid={kusadasiScene} palette={kusadasiPalette} className="kusadasi-scene" />
      {[0, 1].map((gull) => (
        <span key={gull} className={`kusadasi-gull kusadasi-gull-${gull}`}>
          <PixelSprite grid={gullFrames[0]!} palette={gullPalette} />
          <PixelSprite grid={gullFrames[1]!} palette={gullPalette} />
        </span>
      ))}
    </div>
  );

  const pieces: [DecorSlotName | RoomSlotName, ReactNode][] = [
    ["seam-scene", kusadasi],
    ["principles-right", <RoomSprite key="compass" grid={compass} />],
    ["about-right", stampAt(3)],
    ["hero-right", stampAt(0)],
    ["work-right", stampAt(1)],
    ["principles-top-right", stampAt(2)],
    ["about-low-right", stampAt(4)],
    ["colophon-low-right", stampAt(5)],
    ["colophon-right", <RoomSprite key="globe" grid={globe} />],
    ["contact-right", stampAt(6)],
    // v3 room: the shelves and the paintings inside the sections
    [
      "work-shelf",
      <>
        <RoomSprite grid={bookRow(1922, 9)} />
        {vhs(0, 7)}
        <RoomSprite grid={camera} />
        <span className="ml-auto" />
        <RoomSprite grid={pottedPlant} palette={plantPalette} />
        <RoomSprite grid={lamp} />
      </>,
    ],
    [
      "principles-shelf",
      <>
        <RoomSprite grid={boots} />
        <RoomSprite grid={mapRoll} />
        <span className="ml-auto" />
        {vhs(7, 14)}
        <RoomSprite grid={bookRow(19, 6)} />
      </>,
    ],
    ["about-shelf", vinyl],
    // v5 upper shelves, one theme each, groups held apart by bookends
    [
      "work-shelf-top",
      <>
        <Item grid={clapperboard} />
        <Item grid={filmReel} />
        <Item grid={popcorn} />
        <Item grid={ticket} />
        <Item grid={glasses3d} />
        <Item grid={bookend} />
        <Gap />
        <RoomSprite grid={bookRow(7, 9)} />
        <Item grid={bookend} />
        <span className="ml-auto" />
        <Item grid={headphones} />
        <RoomSprite grid={bookRow(1881, 6)} />
      </>,
    ],
    [
      "principles-shelf-top",
      <>
        <Item grid={cap} />
        <Item grid={beanie} />
        <Item grid={bucketHat} />
        <Item grid={bandana} />
        <Item grid={flannel} />
        <Gap />
        <Item grid={sunglasses} />
        <Gap />
        <Item grid={backpack} />
        <Item grid={canteen} />
        <Item grid={lantern} />
        <Item grid={cairn} />
        <Item grid={pineCone} />
        <span className="ml-auto" />
        {/* The yin-yang that sat in the day → night seam until v5 */}
        <RoomSprite grid={yinYang} palette={yinYangPalette} />
      </>,
    ],
    [
      "about-shelf-top",
      <>
        <MusicBox />
        <Item grid={headphones} />
        <Gap />
        <Item grid={brain} />
        <Item grid={inkblot} />
        <RoomSprite grid={bookRow(1956, 7)} />
        <Item grid={bookend} />
        <Item grid={hourglass} />
        <span className="ml-auto" />
        <Item grid={wizardHat} />
        <Item grid={crystalBall} />
        <Item grid={potion} />
        <Item grid={dragon} />
        <Item grid={d20} />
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
