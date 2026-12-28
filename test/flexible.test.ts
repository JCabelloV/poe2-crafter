import { describe, expect, it } from 'vitest';
import { targetProblems } from '../src/engine/validate';
import type { Target } from '../src/engine/types';
import { advisor, average, blank, COLD, dice, ES, FIRE, goal, LIGHT, mod, optional, rare, robe } from './helpers';

const anyRes = (count: number): Target => ({ any: [FIRE, COLD, LIGHT].map((t) => goal(robe, t).any[0]), count });
const lowFire = robe.mods.filter((m) => m.type === robe.mods[mod(robe, FIRE)].type && !m.only).sort((a, b) => a.level - b.level)[0].text;

describe('alternativas', () => {
  it('vale cualquiera de los mods, pero hacen falta tantos como se piden', () => {
    const a = advisor(robe, [anyRes(2)]);
    expect(a.done(rare(robe, FIRE, LIGHT))).toBe(true);
    expect(a.done(rare(robe, COLD, LIGHT))).toBe(true);
    expect(a.done(rare(robe, COLD))).toBe(false);
  });
  it('un tier bajo de una alternativa no cuenta ni obliga a quitarlo', () => {
    const a = advisor(robe, [anyRes(1)]);
    expect(a.done(rare(robe, lowFire))).toBe(false);
    expect(a.done(rare(robe, lowFire, COLD))).toBe(true);
  });
  it('perder una resistencia que sobra no es perder un mod bueno', () => {
    const a = advisor(robe, [goal(robe, ES), anyRes(1)]);
    const s = a.rank(rare(robe, FIRE, COLD)).find((x) => x.action.uses.join('+') === 'Orb of Annulment')!;
    expect(s.loss).toBe(0);
  });
  it('aceptar más resultados acorta la ruta', () => expect(average([goal(robe, ES), anyRes(1)])).toBeLessThan(average([goal(robe, ES), goal(robe, FIRE)])), 60000);
  it('un crafteo completo cumple el grupo', () => {
    const a = advisor(robe, [goal(robe, ES), anyRes(2)]), end = a.play(blank, 3000, dice(4)).at(-1)!.after;
    const types = anyRes(2).any.map((c) => c.type);
    expect(new Set(end.mods.filter((m) => types.includes(robe.mods[m.m].type)).map((m) => robe.mods[m.m].type)).size).toBeGreaterThanOrEqual(2);
  }, 60000);
});

it('avisa de grupos imposibles', () => {
  expect(targetProblems(robe, 82, [anyRes(2)])).toEqual([]);
  expect(targetProblems(robe, 82, [{ ...anyRes(3) }, goal(robe, FIRE)]).length).toBeGreaterThan(0);
  expect(targetProblems(robe, 82, [optional(ES)]).join()).toContain('imprescindible');
  expect(targetProblems(robe, 82, [anyRes(2), goal(robe, ES), goal(robe, COLD)]).join()).toContain('dos objetivos');
});
