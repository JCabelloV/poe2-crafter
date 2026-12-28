import { appendFileSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Advisor } from '../src/engine/advisor';
import { actionName } from '../src/engine/explain';
import { withBase, withRunes } from '../src/engine/pool';
import { templateTargets, type Template } from '../src/engine/templates';
import type { Item, ItemClassData } from '../src/engine/types';
import { bases, dice, load } from './helpers';

/** Crafteos publicados. Los pasos son los del autor; ver docs/investigacion/guias.md. */
interface Guide { id: string; base: string; ilvl: number; objetivos: { textos: string[]; cuantos: number; opcional: boolean }[]; partida: { rareza: 0 | 1 | 2; mods: string[] }; pasos: { uso: string[]; opcional?: boolean }[] }
const guides: Guide[] = JSON.parse(readFileSync('docs/investigacion/guias.json', 'utf8'));

/** Clase de jugada, sin grado ni omens: «hueso», «essence», «reforja» o el orbe. */
const kind = (uses: string[]) => {
  const main = uses.find((u) => !u.startsWith('Omen') && !u.includes('Catalyst')) ?? uses[0];
  if (/Essence|Alloy/.test(main)) return 'essence';
  if (/ (Rib|Jawbone|Collarbone|Cranium)$/.test(main)) return 'hueso';
  if (/(Iron|Hide|Gold)$|Bloodvial/.test(main)) return 'reforja';
  return main.replace(/^(Greater|Perfect) /, '');
};

/** Jugadas del autor. Poner una runa, subir la calidad y el Divine final no cambian qué mods hay. */
const kinds = (g: Guide) => [...new Set(g.pasos.filter((p) => p.uso.some((u) => !/^(Omen|Astrid|Divine)|Catalyst$/.test(u))).map((p) => kind(p.uso)))];

function craft(g: Guide, runs: number) {
  const base = bases.find((b: { name: string }) => b.name === g.base), astrid = g.pasos.some((p) => p.uso.some((u) => u.startsWith('Astrid')));
  const data: ItemClassData = withRunes(withBase(load(base.file.replace('.json', '')), base.implicits), astrid ? ['Astrid’s Creativity'] : []);
  const targets = templateTargets(data, { id: g.id, base: g.base, targets: g.objetivos.map((o) => ({ texts: o.textos, count: o.cuantos, optional: o.opcional })) } as Template);
  const find = (t: string) => { const i = data.mods.findIndex((m) => m.text === t && !m.only); return i < 0 ? data.mods.findIndex((m) => m.text === t) : i; };
  const start: Item = { rarity: g.partida.rareza, mods: g.partida.mods.map((t) => ({ m: find(t) })) };
  const a = new Advisor({ data, ilvl: g.ilvl, targets, options: { mode: 'fast', floorException: true, allowRestart: true }, scarcity: load('currency').scarcity });
  const random = dice(11), used = new Set<string>();
  for (let i = 0; i < runs; i++) {
    const route = a.play(start, 1000, random);
    expect(a.done(route.at(-1)!.after)).toBe(true);
    for (const s of route) used.add(kind(s.action.uses));
  }
  return { used, lucky: a.play(start, 60, 'lucky').map((s) => actionName(s.action)) };
}

/** Con `GUIAS=<archivo>` se comparan todas y se escribe una línea JSON por guía. Lo usa `npm run guides`. */
const out = process.env.GUIAS;
describe('los pasos se parecen a los de una guía publicada', () => {
  // La app usa todas las clases de jugada que usó el autor.
  it.each(['casco-es-500-soulgaming', 'arco-fisico-budget-soulgaming', 'amuleto-mas3-facil-diztoh', 'botas-es-doble-fractura-captainlance'])('%s', (id) => {
    const g = guides.find((x) => x.id === id)!, { used } = craft(g, 25);
    expect(kinds(g).filter((k) => !used.has(k))).toEqual([]);
  }, 90000);
  it.runIf(out).each(guides.map((g) => [g.id, g] as const))('todas: %s', (id, g) => {
    const { used, lucky } = craft(g, 15);
    appendFileSync(out!, `${JSON.stringify({ id, used: [...used], kinds: kinds(g), lucky })}\n`);
  }, 300000);
});
