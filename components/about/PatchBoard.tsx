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
      {/* The sticker itself, its bottom-right corner cut away as it peels, and the back of that corner
          folded over, white paper side up (about.css, --peel) */}
      <span className="skill-patch-face">{skill}</span>
      <span aria-hidden="true" className="skill-patch-back" />
    </m.li>
  );
}

/**
 * MSI's dragon shield in the middle of the lid (third round, user: "msi logosu kullan"): the mark from
 * Simple Icons (CC0; the trademark is MSI's, content/credits.yaml), drawn as a mask so the lid's silver
 * shows through it (about.css). Decor.
 */
function LidLogo() {
  return <span aria-hidden="true" className="patch-lid-logo" />;
}

/*
 * The skills as stickers on a canvas board (v8 board; v9, user: "her bir beceriyi Framer'daki
 * stickerlar gibi hareket ettirebilir yap"). Peel one off and stick it anywhere on the board with a
 * mouse or a finger; a focused sticker moves with the arrow keys; double-click or Enter puts it back.
 * Behaviour reimplemented with Motion, nothing copied from the Framer component. Server-rendered as the
 * same list, so without script it is the board as it was.
 *
 * v10 (user 2026-12-07: "hover'da çıkartmanın kendi köşesi kalksın, arka planı değiştir"): the board is
 * a laptop lid now, and each sticker is a die-cut one whose own corner lifts on hover, showing its white
 * back and the lid under it. Second round (2026-12-08: "laptop kapağı mantıklı ama o şekilde
 * gözükmüyor"): the whole laptop, open and seen from behind. A silver aluminium lid with rounded corners
 * and a lit cassette where the logo goes, the hinge under it, the base's back edge with its rubber feet
 * and the shadow on the table. The lid is still the list; hinge and base are decoration. Third round
 * ("laptop hiç gerçekçi durmuyor, msi logosu kullan"): an MSI-style dark lid in a laptop's own 16:10
 * shape, the stickers smaller in two columns, the dragon shield in the middle, the rear vents below.
 */
export function PatchBoard({ groups }: PatchBoardProps) {
  const board = useRef<HTMLDListElement>(null);
  return (
    <div className="laptop mt-6">
      <dl ref={board} className="patch-board flex flex-col gap-6 p-6 md:p-8">
        <LidLogo />
        {groups.map((group, groupIndex) => (
          <div key={group.label} className="flex flex-col items-start gap-3">
            <dt className="patch-label font-hand text-body font-bold">{group.label}</dt>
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
      <span aria-hidden="true" className="laptop-hinge" />
      <span aria-hidden="true" className="laptop-base" />
    </div>
  );
}
