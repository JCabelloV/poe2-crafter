import { describe, expect, it } from 'vitest';
import { expand } from '../src/engine/world';
import type { Item } from '../src/engine/types';
import { advisor, blank, COLD, ES, FIRE, goal, load, mod, rare, robe } from './helpers';

const rings = load('Rings');

describe('Orb of Alchemy', () => {
  const a = advisor(robe, [goal(robe, ES)]);
  it('deja cuatro mods nuevos en un Raro, sin repetir familia ni pasar de tres por lado', () => {
    const s = a.rank(blank).find((x) => x.action.uses[0] === 'Orb of Alchemy')!;
    for (const { example } of s.outcomes) {
      expect(example.rarity).toBe(2);
      expect(example.mods).toHaveLength(4);
      expect(new Set(example.mods.flatMap((m) => robe.mods[m.m].fams)).size).toBeGreaterThanOrEqual(4);
      for (const side of ['P', 'S']) expect(example.mods.filter((m) => robe.mods[m.m].side === side).length).toBeLessThanOrEqual(3);
    }
  });
  it('no se usa en un Raro', () => expect(a.rank(rare(robe, ES.replace(ES, FIRE))).some((x) => x.action.uses[0] === 'Orb of Alchemy')).toBe(false));
});

it('Essence of the Breach deja su mod fracturado y no sirve si ya hay uno', () => {
  const quality = rings.mods.findIndex((m: { text: string }) => m.text === '+20% to Maximum Quality');
  const a = advisor(rings, [{ any: [{ type: rings.mods[quality].type, minLevel: rings.mods[quality].level }], count: 1 }]), w = a.solver.item;
  const essence = a.solver.actions.find((x) => x.uses[0] === 'Essence of the Breach' && x.uses.length === 1)!;
  const fire = mod(rings, '+(36-40)% to Fire Resistance'), item: Item = { rarity: 2, mods: [{ m: fire }] };
  const n = expand(w, essence, item);
  expect(n).toMatchObject({ k: 'mix', parts: [[1, { k: 'state', s: { mods: [{ m: quality, craft: true, frac: true }] } }]] });
  expect(expand(w, essence, { rarity: 2, mods: [{ m: fire, frac: true }, { m: mod(rings, '+(36-40)% to Cold Resistance') }] })).toBeNull();
});

it('los fluxes convierten otra resistencia y respetan el orden de tiers', () => {
  const chaos = '+(24-27)% to Chaos Resistance', a = advisor(robe, [goal(robe, chaos)]), w = a.solver.item;
  const n = expand(w, a.solver.actions.find((x) => x.uses[0] === 'Void Flux')!, rare(robe, FIRE, COLD));
  if (n?.k !== 'mix') throw new Error('debe convertir una de las dos');
  expect(n.parts).toHaveLength(2);
  for (const [p, x] of n.parts) { expect(p).toBe(0.5); expect(x.k === 'state' && x.s.mods.some((m) => robe.mods[m.m].text === chaos)).toBe(true); }
});
