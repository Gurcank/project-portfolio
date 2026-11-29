---
title: "İklim Krizi · IDD ORG"
subtitle: "Explaining an abstract crisis through *everyday* examples"
card:
  problem: "In reports, the climate crisis stays abstract; readers can't link it to their lives."
  credits: "PRODUCT + DESIGN + CODE · 2026 · IDD TECH TEAM"
  highlights:
    hardest: "Turning a report into a documentary"
    useful: "Fits the site with no build step"
    learned: "Working in someone else's system is a skill"
liner: "HTML · CSS · JavaScript · Laravel Blade · GSAP · Lenis · Data: NASA, Turkish environmental indicators · Main site: IDD ORG tech team"
---

## A1 · Why I started

İklim Değişmeden Değiş (IDD ORG), the climate association I volunteer for, asked for a project for its site. I'd just watched _Breaking Boundaries_. The climate crisis is usually told through curves and long reports; the numbers are right but they don't touch anyone's day. If "1.5 degrees" means nothing to you, the crisis stays far away.

## A2 · Who it's for

A reader on the association's site who isn't a climate expert. They want to understand, but they won't read a report; they need an example from their own life. And the association's team: they should keep the page alive on their own site without waiting for me.

## A3 · What success looks like

By the end, readers know how temperature, sea level, wildfires and emissions connect, and what they can do. The team adds the page to the site without help. Donations and forms are out of scope.

## B1 · Decisions

1. **A documentary flow instead of a report.** A scrolling story that opens on glacier footage, moves through NASA and Turkish data, and ends on solutions. Every number is paired with an example from the reader's life. The price: a heavy page, so I added reduced motion and no-JS content.
2. **Fit the existing site, no build step.** The page extends the association's Laravel template; adding it takes four small changes. In a volunteer team, the page shouldn't wait for me. The price: working with a single JS and CSS file.
3. **Every image licensed and credited.** A button in the corner opens its source and licence. On a topic like this, trust depends on the source of everything you show. The price: fewer options.

## B2 · What happened

The page is in preview at iklimkrizi.vercel.app, ready to go on the association's site. 43 commits from June to October 2026. I haven't measured readers; the first thing I'll check is how many scroll down to the solutions. One known gap: the videos have no visible pause button.

## B3 · Next time

- **I wrote the brief myself.** "make something" meant I had to define the problem first.
- **Working inside someone else's system is a skill of its own.** The right tool was the one the team could take over.
- **Animation has a cost.** Every bit of motion needs its accessibility answer written too.
