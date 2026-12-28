import { describe, expect, it } from 'vitest';
import { offerOdds } from '../src/engine/solver';
import { expand } from '../src/engine/world';
import { parseHeader, parseMods } from '../src/engine/parse';
import { targetProblems } from '../src/engine/validate';
import type { Item } from '../src/engine/types';
import { advisor, bases, COLD, ES, FIRE, goal, helmet, LIFE, LIGHT, mod, PES, rare, robe, topOf, typeOf } from './helpers';

describe('reglas de las currencies', () => {
  const a = advisor(robe, [goal(robe, ES)]);
  const w = a.solver.item;
  const use = (id: string) => { const x = a.solver.actions.find((y) => y.uses.join('+') === id && y.from === 2); if (!x) throw new Error(id); return x; };
  const full = rare(robe, ES, PES, LIFE, FIRE, COLD, LIGHT);
  const removed = (id: string, item: Item) => {
    const n = expand(w, use(id), item);
    return n?.k === 'mix' ? n.parts.map(([p, x]) => [p, item.mods.filter((m) => !('s' in x) || !x.s.mods.includes(m)).map((m) => w.pool.mods[m.m].side).join()]) : [];
  };

  it('un ítem lleno no admite Exalted', () => expect(expand(w, use('Exalted Orb'), full)).toBeNull());
  it('Sinistral Erasure solo quita prefijos', () => {
    const r = removed('Chaos Orb+Omen of Sinistral Erasure', full);
    expect(r).toHaveLength(3);
    expect(r.every(([p, s]) => s === 'P' && Math.abs((p as number) - 1 / 3) < 1e-9)).toBe(true);
  });
  it('un mod fracturado nunca se quita', () => {
    const item: Item = { ...full, mods: full.mods.map((m, i) => (i === 0 ? { ...m, frac: true } : m)) };
    expect(w.removable(item, {})).not.toContain(0);
  });
  it('no se puede profanar dos veces', () => {
    const item: Item = { rarity: 2, mods: [{ m: mod(robe, ES), des: true }] };
    expect(expand(w, use('Preserved Rib'), item)).toBeNull();
  });
  it('Fracturing Orb pide cuatro mods', () => {
    expect(expand(w, use('Fracturing Orb'), rare(robe, ES, PES, FIRE))).toBeNull();
    expect(expand(w, use('Fracturing Orb'), rare(robe, ES, PES, FIRE, COLD))).not.toBeNull();
  });
  it('los mods nuevos no repiten familia y sus probabilidades suman 1', () => {
    const c = w.candidates(rare(robe, ES), ['P', 'S'], 0);
    expect(c.reduce((t, [p]) => t + p, 0)).toBeCloseTo(1);
    expect(c.some(([, m]) => w.pool.mods[m].type === typeOf(robe, /to maximum Energy Shield$/))).toBe(false);
  });
});

it('la excepción del nivel mínimo devuelve al sorteo los mods sin tiers altos', () => {
  const p = (floorException: boolean) => {
    const w = advisor(helmet, [goal(helmet, topOf(helmet, typeOf(helmet, /to maximum Energy Shield$/)))], { floorException }).solver.item;
    return w.candidates({ rarity: 1, mods: [] }, ['P', 'S'], 70);
  };
  expect(p(true).length).toBeGreaterThan(p(false).length);
});

it('elegir entre tres ofertas multiplica las probabilidades y repetir las mejora', () => {
  const one = offerOdds([0, 10], [0.1, 0.9], null, false), two = offerOdds([0, 10], [0.1, 0.9], null, true);
  expect(one[0]).toBeCloseTo(1 - 0.9 ** 3);
  expect(two[0]).toBeCloseTo(1 - 0.9 ** 6);
  expect(offerOdds([0, 10], [0.1, 0.9], [1, 0], false)[0]).toBeCloseTo(1);
});

it('sin permiso para cambiar de base nunca lo propone', () => {
  const a = advisor(robe, [goal(robe, ES)], { allowRestart: false });
  expect(a.solver.actions.some((x) => x.effect.kind === 'restart')).toBe(false);
  expect(a.advise({ rarity: 0, mods: [] }).status).toBe('go');
});

it('avisa de objetivos imposibles', () => {
  const t = goal(robe, ES);
  expect(targetProblems(robe, 10, [t])[0]).toContain('nivel de ítem');
  expect(targetProblems(robe, 82, [t, t]).join()).toContain('misma familia');
  expect(targetProblems(robe, 82, [goal(robe, ES), goal(robe, FIRE)])).toEqual([]);
});

describe('pegar un ítem del juego', () => {
  const header = 'Item Class: Body Armours\nRarity: Rare\nGloom Shell\nVile Robe\n--------\nEnergy Shield: 300 (augmented)\n--------\nRequires: Level 65, 157 Int\n--------\nItem Level: 81\n--------\n';
  it('lee la copia avanzada con tiers y marcas', () => {
    const fire = robe.mods[mod(robe, FIRE)], text = `${header}{ Fractured Suffix Modifier "${fire.name}" (Tier: 1) — Elemental, Fire, Resistance }\n+${FIRE.match(/\d+/)![0]}${FIRE.match(/\(.*?\)/)![0]}% to Fire Resistance (fractured)\n`;
    const h = parseHeader(text, bases);
    expect(h).toMatchObject({ ilvl: 81, rarity: 2, base: { name: 'Vile Robe' } });
    expect(parseMods(text, 2, robe.mods)).toEqual({ item: { rarity: 2, mods: [{ m: mod(robe, FIRE), frac: true }] }, unknown: [] });
  });
  it('lee la copia simple y separa lo que no reconoce', () => {
    const r = parseMods(`${header}+${FIRE.match(/\d+/)![0]}% to Fire Resistance\n+7 to Nonsense`, 2, robe.mods);
    expect(r.item.mods.map((m) => robe.mods[m.m].text)).toEqual([FIRE]);
    expect(r.unknown).toEqual(['+7 to Nonsense']);
  });
  it('rechaza un único', () => expect(parseHeader('Item Class: Belts\nRarity: Unique\nHeadhunter\nHeavy Belt\n--------', bases)).toContain('únicos'));
});
