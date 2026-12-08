"use client";

import "@/components/cassette/cassette.css";
import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";

import { CassetteReels } from "@/components/cassette/CassetteReels";
import { CassetteShell } from "@/components/cassette/CassetteShell";
import type { Project, ProjectCover } from "@/lib/content";
import { durationSeconds, easingPoints } from "@/lib/motion-tokens";

type CassetteProps = {
  slug: string;
  color: Project["color"];
  catalog: string;
  title: string;
  /** The live site's screenshot, printed on the label; without one the title is written on it by hand */
  image?: ProjectCover["image"];
  /** v10: written on the label by hand instead of the picture (the deck's small tape shows its code) */
  handLabel?: string;
  sizes?: string;
  progress?: MotionValue<number>;
  spinning?: boolean;
  /** Shared between the shelf cover and the deck, so the whole tape flies from one to the other */
  layoutId?: string;
  className?: string;
};

/**
 * A compact cassette drawn in code (V2b, SPEC §8): the shared shell (CassetteShell) with its paper label
 * (catalog number, side A, the screenshot printed on it) and the smoked window with two reels.
 * Decorative: the same title and catalog number are real text next to it.
 */
export function Cassette({
  slug,
  color,
  catalog,
  title,
  image,
  handLabel,
  sizes,
  progress,
  spinning,
  layoutId,
  className,
}: CassetteProps) {
  return (
    // layoutId sits on an HTML wrapper: Motion projects (measures and flies) HTML boxes, not SVG
    <m.div
      layoutId={layoutId}
      // The tape travelling: the slow token, same curve as every entrance on the site
      transition={{
        layout: { duration: durationSeconds("--duration-slow"), ease: easingPoints("--ease-out") },
      }}
      aria-hidden="true"
      data-cassette={slug}
      className={`cassette relative ${className ?? ""}`}
    >
      <CassetteShell color={color} className="absolute inset-0 size-full">
        {/* v10 (user: "GK-01 gibi kodlar çok garip duruyor, direkt kasetin üzerine yazılsın"): the code
            written on the label's strip by hand, the one place it appears */}
        <text x="9.5" y="8.9" fontSize="4.6" fontWeight="700" className="fill-ink font-hand">
          {catalog}
        </text>
        <text
          x="90.5"
          y="8.9"
          fontSize="4.6"
          fontWeight="700"
          textAnchor="end"
          className="fill-ink font-hand"
        >
          A
        </text>
      </CassetteShell>
      {handLabel ? (
        <span className="cassette-art cassette-art-hand cassette-art-code font-hand font-bold text-ink">
          {handLabel}
        </span>
      ) : image ? (
        <Image
          src={image.src}
          width={image.width}
          height={image.height}
          placeholder="blur"
          blurDataURL={image.blurDataURL}
          alt=""
          sizes={sizes ?? "(width >= 80rem) 24rem, 25vw"}
          className="cassette-art object-cover object-top"
        />
      ) : (
        <span className="cassette-art cassette-art-hand font-hand text-ink">{title}</span>
      )}
      <CassetteReels progress={progress} spinning={spinning} className="cassette-window" />
    </m.div>
  );
}
