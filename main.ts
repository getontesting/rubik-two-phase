// Rubik's Cube solver entry: a deterministic two-phase search that keeps hunting for shorter solutions inside a fixed
// node budget, so every run spends the same work and answers the same moves.
//
// The cubie model and the two-phase tables are make.fun's MIT house baseline (make.fun's two-phase 1.0.0, derived from
// cubejs 1.3.2 by Petri Lehtinen, MIT); see solver/NOTICE. What differs is the driver: the house baseline stops at its
// first solution of at most 22 moves, this one keeps the shortest it finds within a fixed node budget per cube.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './solver/cube.mjs';
import { initTables, solve } from './solver/twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Search nodes spent on each cube: fixed, so the answer never depends on the clock. */
const NODES_PER_CUBE = Number(process.env.SOLVE_NODES ?? 16000000);
/** The longest solution the first pass accepts before it starts shortening what it has. */
const FIRST_PASS_MAX = 21;
/** The fallback, only reached when the first pass spends its budget without any solution at all. */
const FALLBACK_MAX = 24;
/** The fallback's own budget: a first two-phase solution turns up in far fewer nodes than this. */
const FALLBACK_NODES = 2000000;

initTables();

for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let { moves } = solve(cube, { maxLength: FIRST_PASS_MAX, nodes: NODES_PER_CUBE });
  if (moves === null) {
    ({ moves } = solve(cube, { maxLength: FALLBACK_MAX, nodes: FALLBACK_NODES, first: true }));
  }
  if (moves === null) throw new Error(`${id}: no solution found`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
