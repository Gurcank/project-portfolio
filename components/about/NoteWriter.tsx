"use client";

import { useEffect } from "react";

/*
 * Margin notes write themselves (v7, as on the reference site the idea came from, INS-13): when a note
 * comes into view it is marked written once, and about.css plays the pen: the letters appear left to
 * right, then the arrow draws. Renders nothing. Without script, with reduced motion or with motion paused,
 * the notes are simply there (about.css only hides them while script is running and motion is allowed).
 */
export function NoteWriter() {
  useEffect(() => {
    const notes = document.querySelectorAll<HTMLElement>(".margin-note");
    if (!notes.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.written = "true";
          observer.unobserve(entry.target);
        }
      },
      // Written once the note is well inside the screen, not as it peeks in at the edge
      { rootMargin: "0% 0% -20% 0%", threshold: 0.6 },
    );
    notes.forEach((note) => observer.observe(note));
    return () => observer.disconnect();
  }, []);
  return null;
}
