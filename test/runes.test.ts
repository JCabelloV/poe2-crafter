import { expect, it } from 'vitest';
import { withRunes } from '../src/engine/pool';
import { itemProblems, targetProblems } from '../src/engine/validate';
import { expand } from '../src/engine/world';
import type { Item, ItemClassData } from '../src/engine/types';
import { advisor, blank, COLD, dice, ES, FIRE, goal, LIFE, LIGHT, PES, rare, robe } from './helpers';

const astrid = withRunes(robe, ['Astrid’s Creativity']), serle = withRunes(robe, ['Serle’s Triumph']);
/** Usa la essence de ese mod que quita uno al azar de un Raro. */
const essence = (d: ItemClassData, item: Item) => {
  const a = advisor(d, [goal(d, ES), goal(d, FIRE)]), w = a.solver.item;
  return a.solver.actions.filter((x) => x.effect.kind === 'essence' && x.from === item.rarity && expand(w, x, item));
};

it('Astrid’s Creativity admite un segundo mod crafteado, pero no un tercero', () => {
  const one = rare(robe, LIFE, COLD); one.mods[0].craft = true;
  expect(essence(robe, one)).toHaveLength(0);
  expect(essence(astrid, one).length).toBeGreaterThan(0);
  const two = rare(robe, LIFE, COLD); two.mods.forEach((m) => { m.craft = true; });
  expect(essence(astrid, two)).toHaveLength(0);
  expect(itemProblems(astrid, two)).toEqual([]);
  expect(itemProblems(robe, two)).toEqual(['Solo puede haber un mod crafteado.']);
});

it('Serle’s Triumph deja pedir cuatro sufijos y el crafteo los consigue', () => {
  const res = robe.mods.filter((m) => m.side === 'S' && !m.only && !m.des && /to Intelligence$/.test(m.text)).sort((a, b) => a.level - b.level)[0].text;
  const targets = [FIRE, COLD, LIGHT, res].map((t) => { const g = goal(robe, t); return { ...g, any: g.any.map((c) => ({ ...c, minLevel: 1 })) }; });
  expect(targetProblems(robe, 82, targets)[0]).toContain('admite 3');
  expect(targetProblems(serle, 82, targets)).toEqual([]);
  const a = advisor(serle, targets), end = a.play(blank, 2000, dice(3)).at(-1)!.after;
  expect(a.done(end)).toBe(true);
  expect(end.mods.filter((m) => serle.mods[m.m].side === 'S')).toHaveLength(4);
}, 60000);

it('con Astrid’s Creativity el plan llega al objetivo y nunca pasa de dos crafteados', () => {
  const a = advisor(astrid, [goal(robe, PES), goal(robe, FIRE), goal(robe, COLD)]), random = dice(5);
  for (let i = 0; i < 10; i++) {
    const route = a.play(blank, 2000, random);
    expect(a.done(route.at(-1)!.after)).toBe(true);
    for (const s of route) expect(itemProblems(astrid, s.after)).toEqual([]);
  }
}, 60000);
