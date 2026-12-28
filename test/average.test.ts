import { expect, it } from 'vitest';
import type { Item } from '../src/engine/types';
import { advisor, dice, ES, FIRE, goal, robe } from './helpers';

it('la media de pasos prevista coincide con la de crafteos simulados', () => {
  const a = advisor(robe, [ES, FIRE].map((t) => goal(robe, t))), blank: Item = { rarity: 0, mods: [] };
  const predicted = a.advise(blank).stepsLeft, random = dice(5), runs = 100;
  let total = 0;
  for (let i = 0; i < runs; i++) total += a.play(blank, 5000, random).length;
  expect(total / runs).toBeLessThan(predicted * 1.25);
  expect(total / runs).toBeGreaterThan(predicted * 0.5);
}, 60000);
