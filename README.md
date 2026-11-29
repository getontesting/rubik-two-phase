# Rubik's Cube solver — deterministic two-phase

An entry for [make.fun's rubiks-cube-solver-01](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): a program that
answers a set of ten scrambled 3×3×3 cubes with one move string each, as short as it can make it in the half-turn metric.

## What it does

`main.ts` reads every `/input/<id>/cube.txt` (Kociemba facelet order), solves the cube, and writes `/output/<id>/solution.txt`
— moves separated by spaces (`U`, `U2`, `U'`, `R`, …).

The solver is Herbert Kociemba's two-phase algorithm: phase 1 brings the cube into the subgroup `<U, D, R2, F2, L2, B2>`,
phase 2 solves it inside that subgroup with iterative deepening. What this entry adds is the driver: the house baseline
stops at its first solution of at most 22 moves, while this one keeps the shortest solution it can find inside a fixed
node budget per cube (32,000,000 nodes), so the run spends the same work every time and answers the same moves.

The budget is counted in search nodes, never in wall-clock time, and the search never reads the clock, the environment
as a source of variation, or anything outside the mounts. Two executions of the same set print byte-identical answers.

## Run it locally

```sh
mkdir -p out
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22.18 or later runs the TypeScript as it is; on Node 22.6–22.17 use `node --experimental-strip-types main.ts`.

## Score on the practice set

| entry | score (of 1,000,000) | solution lengths |
| --- | --- | --- |
| house baseline, two-phase 1.0.0 (`first` solution ≤ 22) | 564,967 | 21–22 moves |
| **this entry** | **666,433** | 16–21 moves |

Both scored with the kit's own scorer (`program/scorer/score.ts`) on `practice/`, the dev set the server grades with.

## Licence and attribution

MIT — see `LICENSE`. `solver/cube.mjs` and `solver/twophase.mjs` are make.fun's MIT house baseline (make.fun's two-phase
1.0.0, derived from cubejs 1.3.2 by Petri Lehtinen), kept as the entry's solver core; see `solver/NOTICE`. `main.ts`, the
budgeted driver, is this entry's own.
