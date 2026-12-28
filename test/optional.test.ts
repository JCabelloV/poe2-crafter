import { describe, expect, it } from 'vitest';
import { advisor, average, COLD, ES, FIRE, goal, LIFE, LIGHT, mod, optional, PES, rare, robe } from './helpers';

describe('opcionales', () => {
  it('no arriesga lo imprescindible por un opcional', () => {
    const a = advisor(robe, [goal(robe, ES), goal(robe, FIRE), goal(robe, COLD), optional(PES)]);
    const full = rare(robe, ES, LIFE, FIRE, COLD, LIGHT);
    full.mods.push({ m: robe.mods.findIndex((m) => m.side === 'P' && /Thorns/.test(m.text) && !m.des && !m.only) });
    const advice = a.advise(full);
    expect(advice.status === 'done' || advice.best!.loss === 0).toBe(true);
  }, 60000);
  it('para cuando ya no compensa y aun así deja una jugada para seguir', () => {
    const a = advisor(robe, [goal(robe, ES), optional(LIFE)], { mode: 'saver' });
    const advice = a.advise({ rarity: 2, mods: [{ m: mod(robe, ES) }, ...rare(robe, PES, FIRE, COLD, LIGHT).mods, { m: robe.mods.findIndex((m) => m.side === 'P' && /Thorns/.test(m.text) && !m.des && !m.only) }] });
    expect(advice.status).toBe('done');
    expect(advice.best).toBeDefined();
  }, 60000);
  it('un opcional alarga menos la ruta que un imprescindible', () => {
    const need = [goal(robe, ES), goal(robe, FIRE)];
    expect(average([...need, optional(PES)])).toBeLessThan(average([...need, goal(robe, PES)]));
  }, 60000);
});
