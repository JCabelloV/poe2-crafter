import { expect, it } from 'vitest';
import type { Item } from '../src/engine/types';
import { advisor, COLD, dice, ES, FIRE, goal, PES, robe } from './helpers';

it('ningún crafteo se queda dando vueltas sobre el mismo ítem', () => {
  const a = advisor(robe, [ES, PES, FIRE, COLD].map((t) => goal(robe, t))), blank: Item = { rarity: 0, mods: [] }, random = dice(1234);
  for (let i = 0; i < 25; i++) {
    const route = a.play(blank, 1500, random);
    expect(a.done(route.at(-1)!.after)).toBe(true);
  }
}, 60000);
