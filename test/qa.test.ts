import { describe, expect, it } from 'vitest';
import { parseHeader, parseMods } from '../src/engine/parse';
import { withBase } from '../src/engine/pool';
import { itemProblems, targetProblems } from '../src/engine/validate';
import { matches, tierMatches } from '../src/ui/mods';
import { readPaste } from '../src/ui/paste';
import { explain } from '../src/engine/explain';
import { advisor, bases, COLD, ES, FIRE, goal, LIFE, LIGHT, load, mod, rare, robe } from './helpers';

const item = (extra: string, name = 'Vile Robe', ilvl = 82) => `Item Class: X\nRarity: Rare\nBrood Shell\n${name}\n--------\nItem Level: ${ilvl}\n--------\n${extra}`;

describe('copiar un ítem', () => {
  it.each([['Corrupted', 'corrupto'], ['Sanctified', 'santificado'], ['Mirrored', 'reflejado'], ['Desecrated Prefix', 'sin revelar']])('rechaza %s', (line, why) => expect(parseHeader(item(`+45 to maximum Life\n--------\n${line}`), bases)).toContain(why));
  it('lee los mods sin números de la copia simple', () => {
    const d = load('Talismans'), { item: read, unknown } = parseMods(item('Strikes deal Splash Damage (fractured)', 'Maji Talisman'), 2, d);
    expect(unknown).toEqual([]);
    expect(read.mods).toHaveLength(1);
    expect(read.mods[0].frac).toBe(true);
  });
  it('en una joya con +1 sufijo lee los tres sufijos', () => {
    const d = withBase(load('Ruby'), []), own = d.mods.filter((m, i) => m.side === 'S' && !m.only && !m.des && !m.text.includes('\n') && /^\(\d+-\d+\)%/.test(m.text) && d.mods.findIndex((x) => x.text === m.text) === i);
    const three: string[] = [], fams = new Set<string>();
    for (const m of own) if (three.length < 3 && !m.fams.some((f) => fams.has(f))) { three.push(m.text.replace(/\((\d+)-\d+\)/, '$1')); m.fams.forEach((f) => fams.add(f)); }
    const { item: read, unknown } = parseMods(item([...three, '+1 Suffix Modifier allowed (fractured)'].join('\n'), 'Ruby'), 2, d);
    expect(unknown).toEqual([]);
    expect(read.mods).toHaveLength(4);
  });
});

it('el aviso de nivel nombra el tier pedido', () => {
  const m = robe.mods[mod(robe, LIFE)];
  const [said] = targetProblems(robe, 40, [{ any: [{ type: m.type, minLevel: m.level }], count: 1 }]);
  expect(said).toContain(`«${m.text}» necesita nivel de ítem ${m.level}`);
  expect(itemProblems(robe, { rarity: 1, mods: [{ m: robe.mods.indexOf(m) }] }, 40)[0]).toContain('solo sale desde');
});

it('no hay bases internas del juego', () => expect(bases.filter((b: { name: string }) => b.name.startsWith('['))).toEqual([]));

it.each([['todas las resistencias', '+#% to all Elemental Resistances'], ['resistencias elementales', '+#% to all Elemental Resistances'], ['velocidad de lanzamiento', '#% increased Cast Speed'], ['todos los atributos', '+# to all Attributes'], ['golpe crítico', '#% increased Critical Hit Chance'], ['anillos', 'Gold Ring Anillo'], ['yelmo', 'Kamasan Tiara Casco'], ['caos', 'Chaos Resistance']])('la búsqueda «%s» encuentra «%s»', (q, text) => expect(matches(text, q)).toBe(true));
it('buscar por origen sigue funcionando', () => expect(tierMatches({ ...robe.mods[0], only: true }, 'essence')).toBe(true));

describe('pegar el resultado de una jugada', () => {
  const a = advisor(robe, [goal(robe, ES), goal(robe, FIRE)]), base = bases.find((b: { name: string }) => b.name === 'Vile Robe');
  const before = rare(robe, ES, LIFE, COLD), chaos = a.solver.actions.filter((x) => x.uses[0].endsWith('Chaos Orb'));
  const said = (...texts: string[]) => item(texts.map((t) => t.replace(/\((\d+)-\d+\)/, '$1')).join('\n'));
  it('el mismo ítem no cuenta como un Chaos Orb', () => expect(readPaste(said(ES, LIFE, COLD), bases, base, a.solver.item, robe, before, chaos.map((action) => ({ action })))).toEqual({ k: 'error', text: 'El ítem copiado sigue igual que antes de la jugada.' }));
  it('un cambio real sí', () => expect(readPaste(said(ES, LIFE, FIRE), bases, base, a.solver.item, robe, before, chaos.map((action) => ({ action }))).k).toBe('match'));
  it('otra base u otro nivel avisa', () => {
    expect(readPaste(item('+45 to maximum Life', 'Vile Robe', 70), bases, base, a.solver.item, robe, before, [])).toMatchObject({ k: 'error' });
  });
});

it('un Flux nombra las resistencias que puede cambiar, también las que buscas', () => {
  const a = advisor(robe, [goal(robe, FIRE), goal(robe, COLD)]), it0 = rare(robe, FIRE, LIGHT, LIFE);
  const s = a.rank(it0).find((x) => x.action.uses[0] === 'Chilling Flux')!, text = explain(a.solver.item, s, it0);
  expect(text).toContain(FIRE); expect(text).toContain(LIGHT); expect(text).toContain('al azar');
});
