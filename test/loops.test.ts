import { describe, expect, it } from 'vitest';
import { withBase } from '../src/engine/pool';
import type { Item, Target } from '../src/engine/types';
import { advisor, bases, COLD, dice, ES, FIRE, goal, LIFE, load, PES, rare, robe } from './helpers';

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

describe('con objetivos de «esto o aquello»', () => {
  const T1 = { fire: '+(41-45)% to Fire Resistance', cold: '+(41-45)% to Cold Resistance' };
  const either: Target = { any: [goal(robe, T1.fire).any[0], goal(robe, T1.cold).any[0]], count: 1 };
  it('sabe que el ítem ya no sirve si las dos alternativas quedaron bloqueadas por mods fracturados', () => {
    const a = advisor(robe, [either]), item = rare(robe, '+(16-20)% to Fire Resistance', '+(16-20)% to Cold Resistance');
    item.mods.forEach((m) => { m.frac = true; });
    expect(a.advise(item).best!.action.effect.kind).toBe('restart');
  });
  it('va a por la alternativa que queda si una está bloqueada', () => {
    const a = advisor(robe, [either]), item = rare(robe, '+(16-20)% to Fire Resistance');
    item.mods[0].frac = true;
    expect(a.done(a.play(item, 1500, dice(3)).at(-1)!.after)).toBe(true);
  });
  it('todas las partidas acaban y la media de pasos es la real', () => {
    const a = advisor(robe, [goal(robe, LIFE), either]);
    let last = { mean: 0, runs: 0, failed: 0 };
    for (const e of a.estimate({ rarity: 0, mods: [] }, dice(5))) { last = e; if (e.runs >= 1200) break; }
    expect(last.failed).toBe(0);
    expect(last.mean).toBeLessThan(20);
  }, 60000);
  it('no pone y quita un mod sin fin cuando ya tiene una de las dos que hacen falta', () => {
    const base = bases.find((b: { name: string }) => b.name === 'Gloam Amulet'), d = withBase(load('Amulets'), base.implicits);
    const pick = (re: RegExp) => { const m = d.mods.filter((x) => re.test(x.text) && !x.text.includes('\n') && !x.only && !x.des && x.level <= 82).sort((x, y) => y.level - x.level); return { any: { type: m[0].type, minLevel: m[1].level }, text: m[0].text }; };
    const all = [/Damage taken Recouped as Life/, /to Strength$/, /to Dexterity$/].map(pick), a = advisor(d, [{ any: all.map((x) => x.any), count: 2 }]);
    for (let seed = 1; seed < 9; seed++) expect(a.done(a.play(rare(d, all[0].text), 400, dice(seed)).at(-1)!.after)).toBe(true);
  }, 60000);
});
