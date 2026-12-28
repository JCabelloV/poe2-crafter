import { expect, it } from 'vitest';
import type { Item } from '../src/engine/types';
import { advisor, dice, ES, FIRE, goal, robe } from './helpers';

it('la media de pasos anunciada coincide con la de crafteos completos', () => {
  const a = advisor(robe, [ES, FIRE].map((t) => goal(robe, t))), blank: Item = { rarity: 0, mods: [] }, runs = 150, random = dice(5);
  let shown = { mean: 0, runs: 0, failed: 0 };
  for (const e of a.estimate(blank, dice(77))) { shown = e; if (e.runs >= runs) break; }
  let total = 0;
  for (let i = 0; i < runs; i++) total += a.play(blank, 5000, random).length;
  expect(shown.failed).toBe(0);
  expect(Math.abs(shown.mean / (total / runs) - 1)).toBeLessThan(0.3);
}, 60000);
