import { describe, expect, it } from 'vitest';
import { instructions, type Step } from '../src/engine/explain';
import { expand } from '../src/engine/world';
import type { Action, Item, ItemClassData, Target } from '../src/engine/types';
import type { Advisor } from '../src/engine/advisor';
import { advisor, COLD, ES, FIRE, goal, LIFE, LIGHT, load, mod, rare, robe, topOf, typeOf } from './helpers';

const rings: ItemClassData = load('Rings'), ruby: ItemClassData = load('Ruby');
const CHAOS = '+(24-27)% to Chaos Resistance';
const anyOf = (d: ItemClassData, keep: (m: ItemClassData['mods'][number]) => unknown): Target => { const m = d.mods.find(keep)!; return { any: [{ type: m.type, minLevel: 1 }], count: 1 }; };

const onRobe = advisor(robe, [goal(robe, ES), goal(robe, CHAOS), anyOf(robe, (m) => m.blood)]);
const onRing = advisor(rings, [goal(rings, topOf(rings, typeOf(rings, /to maximum Life$/))), anyOf(rings, (m) => m.des === 'Kurgal')]);
const onJewel = advisor(ruby, [anyOf(ruby, (m) => m.side === 'P' && !m.only && !m.des), ...ruby.essences.slice(0, 1).map((e): Target => ({ any: [{ type: ruby.mods[e.mod].type, minLevel: 1 }], count: 1 }))]);

const action = (a: Advisor, ...uses: string[]) => { const x = a.solver.actions.find((y) => [...y.uses].sort().join() === [...uses].sort().join()); if (!x) throw new Error(`no existe ${uses}`); return x; };
const steps = (a: Advisor, x: Action, item: Item, picks?: number[]) => instructions(a.solver.item, x, item, picks);
const at = (list: Step[], text: RegExp) => { const i = list.findIndex((s) => text.test(s.do)); if (i < 0) throw new Error(`ningún paso dice ${text}`); return i; };

describe('huesos', () => {
  const item = rare(robe, ES, FIRE), bone = ['Ancient Rib', 'Omen of Sinistral Necromancy'];
  it('Abyssal Echoes se activa después del hueso y antes de revelar', () => {
    const list = steps(onRobe, action(onRobe, ...bone, 'Omen of Abyssal Echoes'), item);
    const order = [/Sinistral Necromancy/, /Usa Ancient Rib/, /Abyssal Echoes/, /Well of Souls/, /tres opciones/].map((t) => at(list, t));
    expect(order).toEqual([0, 1, 2, 3, 4]);
    expect(list[0].how).toMatch(/hueso/);
    expect(list[0].how).toMatch(/prefijos/);
    expect(list[2].how).toMatch(/Well of Souls/);
    expect(list[4].how).toMatch(/repetir/);
  });
  it('sin Echoes no habla de repetir', () => {
    const list = steps(onRobe, action(onRobe, ...bone), item);
    expect(JSON.stringify(list)).not.toMatch(/Echoes|repit|repet/);
    expect(list[at(list, /Well of Souls/)].how).toMatch(/Mastodon Badlands.*acto 2.*waypoint/);
  });
  it('solo pregunta el lado cuando puede caer en los dos', () => {
    const last = (...uses: string[]) => steps(onRobe, action(onRobe, ...uses), item).at(-1)!.how;
    expect(last('Ancient Rib')).toMatch(/prefijos o sufijos/);
    expect(last(...bone)).not.toMatch(/prefijos o sufijos/);
  });
  it('avisa de que pierde un mod si no queda hueco', () => {
    const full = rare(robe, ES, LIFE, FIRE, COLD, LIGHT), dextral = action(onRobe, 'Ancient Rib', 'Omen of Dextral Necromancy');
    expect(steps(onRobe, dextral, full)[1].how).toMatch(/pierde/);
    expect(steps(onRobe, dextral, item)[1].how).not.toMatch(/pierde/);
  });
});

describe('omens', () => {
  it.each([
    ['Exalted Orb', onRobe, ['Perfect Exalted Orb', 'Omen of Dextral Exaltation', 'Omen of Greater Exaltation']],
    ['Chaos Orb', onRobe, ['Greater Chaos Orb', 'Omen of Dextral Erasure', 'Omen of Whittling']],
    ['Orb of Annulment', onRobe, ['Orb of Annulment', 'Omen of Light']],
    ['Orb of Annulment', onRobe, ['Orb of Annulment', 'Omen of Sinistral Annulment']],
    ['Perfect Essence, essence corrompida o alloy', onRobe, ['Essence of the Abyss', 'Omen of Dextral Crystallisation']],
    ['hueso', onRing, ['Preserved Collarbone', 'Omen of Sinistral Necromancy', 'Omen of the Blackblooded']],
  ] as [string, Advisor, string[]][])('cada omen dice que se gasta con %s y va antes de usarlo', (trigger, a, uses) => {
    const x = action(a, ...uses), list = steps(a, x, a === onRobe ? rare(robe, ES, FIRE, COLD) : rare(rings, FIRE, COLD));
    const omens = list.filter((s) => s.do.includes('Omen of'));
    expect(omens).toHaveLength(uses.length - 1);
    for (const s of omens) expect(s.how).toContain(trigger);
    expect(list.slice(0, omens.length)).toEqual(omens);
    expect(list[omens.length].how).toMatch(/ningún otro omen/);
  });
  it('Whittling nombra el mod de menor nivel del lado que toca, no otro', () => {
    const low = robe.mods.filter((m) => m.type === typeOf(robe, /to Fire Resistance$/)).sort((x, y) => x.level - y.level)[0].text;
    const item = rare(robe, robe.mods.find((m) => m.level === 1 && m.side === 'P' && !m.only)!.text, low, COLD, LIGHT);
    const how = (...omens: string[]) => { const list = steps(onRobe, action(onRobe, 'Chaos Orb', ...omens), item); return list[at(list, /Whittling/)].how!; };
    expect(how('Omen of Dextral Erasure', 'Omen of Whittling')).toContain(`«${low}»`);
    expect(how('Omen of Dextral Erasure', 'Omen of Whittling')).not.toContain(COLD);
    expect(how('Omen of Dextral Erasure', 'Omen of Whittling')).toMatch(/menor nivel.*tier/);
  });
  it('el catalizador va primero, hasta el máximo, y el omen lo gasta', () => {
    const list = steps(onRing, action(onRing, 'Flesh Catalyst', 'Perfect Exalted Orb', 'Omen of Catalysing Exaltation', 'Omen of Sinistral Exaltation'), rare(rings, FIRE));
    expect(list[0].do).toMatch(/Flesh Catalyst.*máximo/);
    expect(list[0].how).toMatch(/otro tipo.*borra/);
    expect(list[at(list, /Catalysing/)].how).toMatch(/Gasta toda la calidad/);
    expect(at(list, /Usa Perfect Exalted Orb/)).toBe(3);
  });
});

it('Fracturing Orb dice que elige el juego y que luego hay que apuntarlo', () => {
  const list = steps(onRobe, action(onRobe, 'Fracturing Orb'), rare(robe, ES, LIFE, FIRE, COLD));
  expect(list[0].how).toMatch(/El juego elige/);
  expect(list[0].how).toMatch(/cuatro mods o más, sin contar el profanado/);
  expect(list[1].do).toMatch(/fracturado.*apúntalo/);
  expect(list[1].how).toMatch(/no admite marcas/);
});

it('un flux dice que la resistencia la elige el juego', () => {
  expect(steps(onRobe, action(onRobe, 'Void Flux'), rare(robe, FIRE, COLD))[0].how).toMatch(/el juego elige cuál cambia/);
});

it('las essences distinguen el ítem Mágico del Raro', () => {
  const essence = (a: Advisor, onRare: boolean) => { const x = a.solver.actions.find((y) => y.effect.kind === 'essence' && !!y.effect.remove === onRare && !y.effect.mark)!; return steps(a, x, { rarity: x.from, mods: rare(robe, FIRE).mods }).at(-1)!.how; };
  expect(essence(advisor(robe, [anyOf(robe, (m) => m.type === typeOf(robe, /to maximum Life$/))]), false)).toMatch(/de Mágico a Raro/);
  expect(essence(onJewel, true)).toMatch(/sigue siendo Raro.*Mira cuál falta/);
  expect(steps(onRobe, action(onRobe, 'Essence of the Abyss', 'Omen of Dextral Crystallisation'), rare(robe, ES, FIRE)).at(-1)!.how).toMatch(/próximo hueso.*no uses otra currency/);
});

describe('marcas', () => {
  const blood = robe.mods.find((m) => m.blood)!.blood!, item = rare(robe, ES, LIFE, FIRE, COLD);
  it('se ponen todas antes de ir al banco, y el vial en un sufijo', () => {
    const list = steps(onRobe, action(onRobe, `Bloodvial of ${blood}`, 'Undying Hide', 'Undying Hide'), item, [1, 2, 3]);
    const bench = at(list, /Reforging Bench/), marks = list.filter((s) => /marca «/.test(s.do));
    expect(marks).toHaveLength(3);
    expect(list.indexOf(marks.at(-1)!)).toBeLessThan(bench);
    expect(bench).toBe(list.length - 1);
    for (const text of [LIFE, FIRE, COLD]) expect(marks.filter((s) => s.do.includes(text))).toHaveLength(1);
    expect(marks[0].do).toMatch(/Bloodvial.*Resistance/);
    expect(marks[0].how).toMatch(/solo se puede poner en un sufijo/);
  });
  it('el banco dice dónde está y que solo hay una reforja', () => {
    const list = steps(onRobe, action(onRobe, 'Undying Hide', 'Undying Hide'), item, [2, 3]);
    expect(at(list, /Reforging Bench/)).toBe(2);
    expect(list[2].how).toMatch(/Clearfell Encampment.*acto 1.*Forged in Blood/);
    expect(list[2].how).toMatch(/solo puedes reforjar una vez/);
    expect(JSON.stringify(list)).not.toMatch(/vial/);
  });
});

it.each([
  ['túnica', onRobe, robe, [ES, LIFE, FIRE, COLD]],
  ['anillo', onRing, rings, [FIRE, COLD, LIGHT, topOf(rings, typeOf(rings, /to maximum Mana$/))]],
  ['joya', onJewel, ruby, ruby.mods.filter((m) => !m.only && !m.des).filter((m, i, all) => all.findIndex((x) => x.type === m.type) === i).slice(0, 4).map((m) => m.text)],
] as [string, Advisor, ItemClassData, string[]][])('todas las jugadas de %s tienen pasos completos', (_, a, d, texts) => {
  const seen = new Set<string>();
  for (const x of a.solver.actions) {
    const item: Item = { rarity: x.from, mods: texts.slice(0, [0, 2, 4][x.from]).map((t) => ({ m: mod(d, t) })) };
    const n = expand(a.solver.item, x, item), picks = n?.k === 'choose' ? n.options[0].mods : undefined;
    const list = steps(a, x, item, picks);
    seen.add(x.effect.kind);
    expect(list.length, x.id).toBeGreaterThan(0);
    for (const s of list) { expect(s.do.trim(), x.id).not.toBe(''); expect(`${s.do} ${s.how ?? ''}`, x.id).not.toMatch(/undefined|«»|null/); }
    for (const u of new Set(x.uses)) if (x.effect.kind !== 'restart') expect(list.filter((s) => s.do.includes(u)).length, `${x.id}: ${u}`).toBeGreaterThan(0);
  }
  expect([...seen]).toEqual(expect.arrayContaining(['add', 'remake', 'remove', 'swap', 'essence', 'bone', 'fracture', 'forge', 'restart']));
});
