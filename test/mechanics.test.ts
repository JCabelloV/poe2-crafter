import { describe, expect, it } from 'vitest';
import { instructions } from '../src/engine/explain';
import { withBase } from '../src/engine/pool';
import { itemProblems, targetProblems } from '../src/engine/validate';
import { CATALYST_BOOST, expand } from '../src/engine/world';
import type { Item } from '../src/engine/types';
import { advisor, blank, COLD, dice, ES, FIRE, goal, LIFE, load, mod, rare, robe } from './helpers';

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
  const n = expand(w, a.solver.actions.find((x) => x.uses[0] === 'Void Flux' && x.from === 2)!, rare(robe, FIRE, COLD));
  if (n?.k !== 'mix') throw new Error('debe convertir una de las dos');
  expect(n.parts).toHaveLength(2);
  for (const [p, x] of n.parts) { expect(p).toBe(0.5); expect(x.k === 'state' && x.s.mods.some((m) => robe.mods[m.m].text === chaos)).toBe(true); }
});

it('los huesos Gnawed solo se ofrecen hasta nivel de ítem 64', () => {
  const gnawed = (ilvl: number) => advisor(robe, [goal(robe, '+(26-30)% to Fire Resistance')], {}, ilvl).solver.actions.some((x) => x.uses[0] === 'Gnawed Rib');
  expect(gnawed(64)).toBe(true);
  expect(gnawed(65)).toBe(false);
});

it.each([[5, 4], [16, 12], [26, 16], [31, 20], [36, 20], [41, 24]])('Void Flux: fuego desde %i %% da caos desde %i %%', (fire, chaos) => {
  const a = advisor(robe, [goal(robe, '+(24-27)% to Chaos Resistance')]), w = a.solver.item;
  const from = robe.mods.find((m) => m.text.startsWith(`+(${fire === 5 ? 6 : fire}-`) && m.text.endsWith('to Fire Resistance'))!;
  const n = expand(w, a.solver.actions.find((x) => x.uses[0] === 'Void Flux' && x.from === 2)!, rare(robe, from.text));
  expect(JSON.stringify(n)).toContain(`"m":${robe.mods.findIndex((m) => m.text.startsWith(`+(${chaos}-`) && m.text.endsWith('to Chaos Resistance'))}`);
});

describe('bases que cambian el número de mods', () => {
  const dusk = withBase(rings, ['+1 Prefix Modifier allowed\n-1 Suffix Modifier allowed']), penumbra = withBase(rings, ['+2 Prefix Modifiers allowed\n-2 Suffix Modifiers allowed']);
  const suffixes = ['Fire', 'Cold', 'Lightning'].map((e) => goal(rings, `+(36-40)% to ${e} Resistance`));
  it('Dusk Ring admite dos sufijos y Penumbra uno', () => {
    expect(targetProblems(rings, 82, suffixes)).toEqual([]);
    expect(targetProblems(dusk, 82, suffixes).join()).toContain('admite 2');
    expect(targetProblems(penumbra, 82, suffixes).join()).toContain('admite 1');
  });
  it('un crafteo entero nunca se pasa del límite de la base', () => {
    const a = advisor(dusk, suffixes.slice(0, 2)), route = a.play(blank, 3000, dice(4));
    expect(a.done(route.at(-1)!.after)).toBe(true);
    for (const s of route) expect(itemProblems(dusk, s.after)).toEqual([]);
  });
});

describe('varias marcas en la misma reforja', () => {
  const blood = robe.mods.find((m) => m.blood)!;
  const a = advisor(robe, [goal(robe, ES), { any: [{ type: blood.type, minLevel: 65 }], count: 1 }]), w = a.solver.item;
  const forge = a.solver.actions.find((x) => x.effect.kind === 'forge' && !!x.effect.blood && x.effect.marks === 2)!;
  const item = rare(robe, ES, LIFE, FIRE, COLD);
  it('cambia cada mod marcado por otro fracturado del mismo lado y conserva el resto', () => {
    const s = a.rank(item).find((x) => x.action === forge)!;
    expect([...s.picks!].sort()).toEqual([1, 2, 3]);
    for (const { example } of s.outcomes) {
      expect(example.mods[0]).toEqual(item.mods[0]);
      const fresh = example.mods.slice(1);
      expect(fresh.every((m) => m.frac)).toBe(true);
      expect(fresh.map((m) => robe.mods[m.m].side).sort()).toEqual(['P', 'S', 'S']);
      expect(fresh.filter((m) => robe.mods[m.m].blood)).toHaveLength(1);
    }
    expect(s.outcomes.reduce((t, o) => t + o.p, 0)).toBeCloseTo(1);
  });
  it('las instrucciones ponen el vial en un sufijo', () => {
    const text = instructions(w, forge, item, [1, 2, 3]);
    expect(text[0].do).toMatch(/^Usa Bloodvial of Eldra y marca «.*Resistance»/);
    expect(text).toHaveLength(4);
  });
});

it('Catalysing Exaltation favorece su tipo y no el resto', () => {
  const life = rings.mods.find((m: { text: string }) => /^\+\(\d+-\d+\) to maximum Life$/.test(m.text));
  const a = advisor(rings, [{ any: [{ type: life.type, minLevel: 1 }], count: 1 }]), w = a.solver.item, s = rare(rings, '+(36-40)% to Fire Resistance');
  const share = (boost?: string) => { const d = w.adds(s, { floor: 0, boost }).map(([p, x]) => [p, rings.mods[x.mods[1].m]] as const); const on = d.filter(([, m]) => m.tags.includes('life')).reduce((t, [p]) => t + p, 0); return on / (1 - on); };
  expect(share('life') / share()).toBeCloseTo(CATALYST_BOOST);
  expect(a.solver.actions.some((x) => x.uses[0] === 'Flesh Catalyst')).toBe(true);
  expect(advisor(robe, [goal(robe, LIFE)]).solver.actions.some((x) => /Catalyst/.test(x.uses[0]))).toBe(false);
});

it('se puede reforjar con un mod crafteado y marcar el profanado, pero no con uno fracturado', () => {
  const a = advisor(robe, [goal(robe, ES)]), w = a.solver.item, iron = a.solver.actions.find((x) => x.uses.join() === 'Undying Hide')!;
  const item = rare(robe, ES, FIRE, COLD);
  item.mods[0].craft = true; item.mods[1].des = true;
  const n = expand(w, iron, item);
  expect(n?.k === 'choose' && n.options.map((o) => o.mods)).toEqual([[1], [2]]);
  // El resumen que usa el plan tiene que ver las mismas opciones.
  expect(expand(a.solver.sketch, iron, w.sketch(item))?.k).toBe('choose');
  item.mods[2].frac = true;
  expect(expand(w, iron, item)).toBeNull();
});
