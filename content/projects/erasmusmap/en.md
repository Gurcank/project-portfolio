---
title: "ErasmusMap"
subtitle: "A map so you don't *forget* your Erasmus"
card:
  problem: "Erasmus cities get forgotten, and the experience never reaches the next student."
  credits: "PRODUCT + DESIGN + CODE · 2026 · SOLO"
  highlights:
    hardest: "Fitting cities to NUTS 3 regions"
    useful: "Visits and plans in one account"
    learned: "Privacy is decided first"
liner: "Next.js 16 · TypeScript · Tailwind CSS v4 · Mapbox GL · Prisma + Supabase Postgres · NextAuth · Vitest + Playwright · Vercel · Data: GeoNames (CC BY 4.0), Eurostat NUTS 3 + GADM"
---

## A1 · Why I started

If I don't write a place down, I forget it. And Erasmus is short and dense: dozens of cities in a few months. Those memories usually end up in a camera roll or a chat history; neither a tidy keepsake for me nor useful for the next student heading there.

## A2 · Who it's for

The student on Erasmus: marking, rating and planning the next trip in a few taps on a phone. And the student getting ready, asking "what do people who lived there say?"; a single star rating isn't enough.

## A3 · What success looks like

Saving and rating a city takes under a minute. A city page compares six criteria. Visits and plans live in one place. No accommodation or ticket sales.

## B1 · Decisions

1. **City = NUTS 3 region.** Pins piled up around big cities; official regions give the right level in every country. The price: a naming rule for names like "München, Kreisfreie Stadt".
2. **Google sign-in only, no photos.** Not storing passwords or photos removes both the security risk and the moderation load from the start. The price: people without a Google account, and plainer profiles.
3. **Visits and plans first, reviews second.** A review site gives you nothing until you write something; visits and plans pay off on day one. The price: the planner grew into a product of its own.

## B2 · What happened

Live: 1,602 cities, 6 languages, a trip planner and a "Square" where reviews get discussed. 142 commits from July to October 2026; every change goes through tests and a migration dry run. Use is limited to people I know for now. First thing I'll measure: how many sign-ups rate a city in their first week.

## B3 · Next time

- **I'd lock scope earlier.** Get save → rate working and measured first.
- **Distribution is part of the product.** I'd plan where the first 20 users come from before building.
- **Privacy is decided first.** Never storing data is far cheaper than deleting it later.
