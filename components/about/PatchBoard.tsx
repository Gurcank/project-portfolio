"use client";

import { useMotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useRef, type KeyboardEvent, type RefObject } from "react";

type PatchBoardProps = {
  groups: { label: string; items: string }[];
};

// One arrow-key press moves a sticker this far
const STEP = 12;

/** "Ürün yönetimi, proje yönetimi, Agile" → one sticker per skill */
const patches = (items: string) =>
  items
    .split(/,\s*/)
    .map((item) => item.trim())
    .filter(Boolean);

function Sticker({ skill, board }: { skill: string; board: RefObject<HTMLDListElement | null> }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  function putBack() {
    x.set(0);
    y.set(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      putBack();
      return;
    }
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    x.set(x.get() + move[0]);
    y.set(y.get() + move[1]);
  }

  return (
    <m.li
      className="skill-patch"
      style={{ x, y }}
      drag
      dragConstraints={board}
      dragElastic={0.12}
      dragMomentum={false}
      // Peeled off and held: it lifts, tilts and its shadow grows (about.css, [data-held])
      whileDrag={{ scale: 1.08, rotate: 5, zIndex: 2 }}
      onDoubleClick={putBack}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {skill}
    </m.li>
  );
}

/*
 * The skills as stickers on a canvas board (v8 board; v9, user: "her bir beceriyi Framer'daki
 * stickerlar gibi hareket ettirebilir yap"). Peel one off and stick it anywhere on the board with a
 * mouse or a finger; a focused sticker moves with the arrow keys; double-click or Enter puts it back.
 * Behaviour reimplemented with Motion, nothing copied from the Framer component. Server-rendered as the
 * same list, so without script it is the board as it was.
 */
export function PatchBoard({ groups }: PatchBoardProps) {
  const board = useRef<HTMLDListElement>(null);
  return (
    <dl ref={board} className="patch-board mt-6 flex flex-col gap-6 p-6 md:p-8">
      {groups.map((group, groupIndex) => (
        <div key={group.label} className="flex flex-col items-start gap-3">
          <dt className="patch-label font-mono text-label tracking-wide uppercase">
            {group.label}
          </dt>
          <dd>
            <ul className="flex flex-wrap gap-3" data-patch-group={groupIndex % 4}>
              {patches(group.items).map((skill) => (
                <Sticker key={skill} skill={skill} board={board} />
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
