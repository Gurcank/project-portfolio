---
title: "IDDDergi"
subtitle: "Giving a PDF the feel of a *magazine*"
card:
  problem: "The NGO's magazine was stuck in a PDF that nobody read on a phone."
  credits: "PRODUCT + CODE · 2026 · VOLUNTEER TEAM"
  highlights:
    hardest: "Pre-rendering every page as an image"
    useful: "A magazine you can read on a phone"
    learned: "A narrow scope brings speed"
liner: "Next.js · React · TypeScript · Tailwind CSS · react-pageflip · react-zoom-pan-pinch · Magazine content: IDD ORG"
---

## A1 · Why I started

IDD ORG wanted to put "Shaping the Future of Climate", the magazine it made for COP31 Türkiye, on its site. All there was was a PDF. A download link was the easy way, but downloaded files usually go unopened, and reading one on a phone is a chore. A magazine people worked hard on deserved more than a link.

## A2 · Who it's for

Readers who mostly arrive on a phone: they want to browse the magazine, not download a file. And the association's team: adding a new issue should be easy.

## A3 · What success looks like

The magazine reads without a download. Turning pages feels like print. Pages zoom on a phone. The magazine's content and design are out of scope; the association made those.

## B1 · Decisions

1. **A flipbook instead of a PDF link.** Readers should meet a magazine, not a file. The price: a bit more code and weight; with reduced motion on, the page-turn animation switches off.
2. **Pages turned into images ahead of time.** A script converts the PDF into page images at build time, so the browser only downloads images and opens fast on a phone. The price: the script reruns for every new issue.

## B2 · What happened

Live on the association's site. Done in 4 days and 4 commits in August 2026: a short job with a clear scope. I don't have readership data.

## B3 · Next time

- **Asking "why?" pays off even on small jobs.** The request was "put the PDF up", the need was "get the magazine read".
- **Narrow scope brings speed.** I touched nothing but the viewer.
