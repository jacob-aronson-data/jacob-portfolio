"use client";

import { useEffect, useState } from "react";

const KONAMI = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export default function EasterEggs() {
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    console.info("Between The Lines: still checking the priors.");

    let index = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      const expected = KONAMI[index];
      if (key === expected) {
        index += 1;
        if (index === KONAMI.length) {
          setUnlocked(true);
          index = 0;
        }
      } else {
        index = key === KONAMI[0] ? 1 : 0;
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!unlocked) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 right-4 z-50 border border-[#171a3d]/25 bg-white px-4 py-3 text-xs text-[#171a3d] shadow-md"
    >
      <span className="font-bold text-[#6e2336]">Note:</span>{" "}
      <span>Transpose: C major.</span>{" "}
      <button
        type="button"
        onClick={() => setUnlocked(false)}
        className="ml-2 underline text-[#2b3bd6]"
      >
        Close
      </button>
    </div>
  );
}