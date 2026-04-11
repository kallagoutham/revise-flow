import type { Tube, GameState } from "./types";

export const COLORS = {
  teal: "#2A9D8F",
  blue: "#3B82F6",
  navy: "#1E3A5F",
  green: "#10B981",
  coral: "#F4845F",
  purple: "#8B5CF6",
  sky: "#0EA5E9",
  mint: "#34D399",
};

export type ColorKey = keyof typeof COLORS;

// Level definitions — each entry is an array of tubes (bottom to top)
const LEVELS: Array<Array<Array<ColorKey | null>>> = [
  // Level 1 — easy
  [
    ["teal", "blue", "teal", "blue"],
    ["blue", "teal", "blue", "teal"],
    [],
    [],
  ],
  // Level 2
  [
    ["teal", "blue", "green", "teal"],
    ["green", "teal", "blue", "green"],
    ["blue", "green", "teal", "blue"],
    [],
    [],
  ],
  // Level 3
  [
    ["navy", "teal", "blue", "green"],
    ["blue", "navy", "green", "teal"],
    ["green", "blue", "teal", "navy"],
    ["teal", "green", "navy", "blue"],
    [],
    [],
  ],
];

export function getLevelTubes(level: number): Tube[] {
  const idx = Math.min(level - 1, LEVELS.length - 1);
  const def = LEVELS[idx];
  return def.map((layers, i) => ({
    id: i,
    layers: layers.filter((l): l is ColorKey => l !== null),
  }));
}

export function canPour(from: Tube, to: Tube): boolean {
  if (from.layers.length === 0) return false;
  if (to.layers.length >= 4) return false;
  if (to.layers.length === 0) return true;
  return from.layers[from.layers.length - 1] === to.layers[to.layers.length - 1];
}

export function pourLiquid(tubes: Tube[], fromId: number, toId: number): Tube[] {
  const from = tubes[fromId];
  const to = tubes[toId];
  if (!canPour(from, to)) return tubes;

  const topColor = from.layers[from.layers.length - 1];
  // Count consecutive same-color layers from top of source
  let count = 0;
  for (let i = from.layers.length - 1; i >= 0; i--) {
    if (from.layers[i] === topColor) count++;
    else break;
  }

  const spaceInTo = 4 - to.layers.length;
  const moveCount = Math.min(count, spaceInTo);

  const newTubes = tubes.map((t) => ({ ...t, layers: [...t.layers] }));
  newTubes[fromId].layers.splice(from.layers.length - moveCount, moveCount);
  for (let i = 0; i < moveCount; i++) {
    newTubes[toId].layers.push(topColor);
  }

  return newTubes;
}

export function isSolved(tubes: Tube[]): boolean {
  return tubes.every(
    (tube) =>
      tube.layers.length === 0 ||
      (tube.layers.length === 4 &&
        tube.layers.every((l) => l === tube.layers[0]))
  );
}

export function createInitialGameState(level: number = 1): GameState {
  return {
    tubes: getLevelTubes(level),
    selected: null,
    moves: 0,
    solved: false,
    level,
  };
}
