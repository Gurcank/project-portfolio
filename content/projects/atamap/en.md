---
title: "ATAMap"
subtitle: "1881–1938, one map, *step* by step"
card:
  problem: "Atatürk's life lives in fragmented timelines; his journey can't be followed as a whole."
  credits: "PRODUCT + DESIGN + CODE · 2026 · SOLO"
  highlights:
    hardest: "Checking every event against two sources"
    useful: "721 events on a one-screen map"
    learned: "Data takes longer than the interface"
liner: "Preact + TypeScript + Vite · d3-geo + SVG · Vercel · Data: Natural Earth (public domain), CShapes 2.0 (CC BY-NC-SA 4.0), TBMM, MSB, ATAM"
---

## A1 · Why I started

I admire Atatürk and wanted to follow his life as a whole, or at least his journey. Chronologies give the dates but not the places; maps stay in one period. And plenty of unsourced, contradictory claims float around online.

## A2 · Who it's for

A curious adult with no background. Not studying, exploring: picking a year and asking "where was he then?" They should see where every fact comes from; here, trust is the feature.

## A3 · What success looks like

At least 4 of 5 people reach a given step unaided within 3 minutes and can name the document's source. Every event is tied to at least one source. Commentary and copyrighted content are out of scope.

## B1 · Decisions

1. **The two-source rule.** Every date and place is confirmed by two independent sources; conflicting records stay out. One wrong date costs the whole site its trust. The price: some well-known events didn't make it in.
2. **No copyright, no transcriptions.** Only documents originally in Latin script appear in full; Arabic-script documents show as catalogue cards. Zero legal risk mattered more than looking complete.

## B2 · What happened

Live: 721 events, 217 documents, 171 journeys, 113 places, 398 sources, all on one screen with period borders. 110 commits between 27 October and 18 November 2026. I've shown it to just one person so far. Next up: the five-person test.

## B3 · Next time

- **Data outlasts the interface.** Most of the time went into checking sources.
- **Rules lighten decisions.** With the two-source rule I didn't re-weigh every record.
- **One person's "I like it" isn't a test.** I'd run the test before launch.
