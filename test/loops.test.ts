import { expect, it } from 'vitest';
import type { Item } from '../src/engine/types';
import { advisor, COLD, dice, ES, FIRE, goal, load, PES, rare, robe } from './helpers';

it('ningún crafteo se queda dando vueltas sobre el mismo ítem', () => {
  const a = advisor(robe, [ES, PES, FIRE, COLD].map((t) => goal(robe, t))), blank: Item = { rarity: 0, mods: [] }, random = dice(1234);
  for (let i = 0; i < 25; i++) {
    const route = a.play(blank, 1500, random);
    expect(a.done(route.at(-1)!.after)).toBe(true);
  }
}, 60000);

it('no alterna dos fluxes sin avanzar cuando un mod fracturado ocupa la familia', () => {
  const rings = load('Rings'), any = ['Fire', 'Cold', 'Lightning'].map((e) => goal(rings, `+(36-40)% to ${e} Resistance`).any[0]);
  const a = advisor(rings, [{ any, count: 2 }]), item = rare(rings, '+(31-35)% to Fire Resistance', '+(41-45)% to Cold Resistance');
  item.mods[0].frac = true;
  expect(a.advise(item).best!.action.effect.kind).not.toBe('flux');
  expect(a.done(a.play(item, 1500, dice(6)).at(-1)!.after)).toBe(true);
});
