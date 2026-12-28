import { describe, expect, it } from 'vitest';
import { explain } from '../src/engine/explain';
import { advisor, COLD, dice, ES, FIRE, goal, LIFE, PES, rare, robe, topOf, typeOf } from './helpers';

describe('el Exalted no dio el prefijo que querías', () => {
  const targets = [ES, PES, FIRE, COLD].map((t) => goal(robe, t));
  for (const mode of ['fast', 'saver'] as const) it(`propone cambiar ese prefijo y explica cómo (${mode})`, () => {
    const a = advisor(robe, targets, { mode }), item = rare(robe, ES, LIFE, topOf(robe, typeOf(robe, /to Armour$|Thorns|to maximum Mana$|Spirit$/)), FIRE, COLD);
    const advice = a.advise(item);
    expect(advice.status).toBe('go');
    expect(advice.best!.action.effect.kind).not.toBe('restart');
    const text = explain(a.solver.item, advice.best!, item);
    expect(text.length).toBeGreaterThan(20);
  }, 60000);
  it('un crafteo completo termina con todos los mods pedidos', () => {
    const a = advisor(robe, targets), end = a.play({ rarity: 0, mods: [] }, 2000, dice(11)).at(-1)!.after;
    expect(a.done(end)).toBe(true);
    for (const { any: [t] } of targets) expect(end.mods.some(({ m }) => robe.mods[m].type === t.type && robe.mods[m].level >= t.minLevel)).toBe(true);
    expect(end.mods.length).toBeLessThanOrEqual(6);
  }, 60000);
});
