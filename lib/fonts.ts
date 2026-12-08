import { Atkinson_Hyperlegible_Next, Fraunces, Geist_Mono, Kalam } from "next/font/google";

/*
 * v10 type (user, 2026-12-07: "kolay okunacak şekilde"): four families instead of six.
 * Fraunces' soft axis gives headings the warmth of a 70s record label, and its italic replaces the
 * separate accent serif. Atkinson Hyperlegible Next was drawn for legibility, which is the brief for
 * body text. Geist Mono is kept for the few labels that are data (file fields, credits, clock).
 * Kalam is the one hand for notes, post-its and tape labels; it sits below the fold, so it stays lazy.
 * First-screen faces are preloaded (ADR-15): without preload the hero reflowed when they arrived.
 */
export const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "opsz"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

export const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-atkinson",
  display: "swap",
});

export const geistMono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const kalam = Kalam({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-kalam",
  display: "swap",
  preload: false,
});

export const fontVariables = [fraunces, atkinson, geistMono, kalam]
  .map((font) => font.variable)
  .join(" ");
