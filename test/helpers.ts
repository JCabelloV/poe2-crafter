import { readFileSync } from 'node:fs';
import { Advisor } from '../src/engine/advisor';
import type { Item, ItemClassData, Options, Target } from '../src/engine/types';

export const load = (f: string): any => JSON.parse(readFileSync(`public/data/${f}.json`, 'utf8'));
const { scarcity } = load('currency');
export const { bases } = load('index');
export const robe: ItemClassData = load('Body_Armours_int');
export const helmet: ItemClassData = load('Helmets_int');
const base: Options = { mode: 'fast', floorException: true, allowRestart: true };

export const mod = (d: ItemClassData, text: string) => { const i = d.mods.findIndex((m) => m.text === text && !m.only); if (i < 0) throw new Error(`no existe ${text}`); return i; };
export const goal = (d: ItemClassData, text: string): Target => { const m = d.mods[mod(d, text)]; return { any: [{ type: m.type, minLevel: m.level }], count: 1 }; };
export const advisor = (d: ItemClassData, targets: Target[], options: Partial<Options> = {}, ilvl = 82) => new Advisor({ data: d, ilvl, targets, options: { ...base, ...options }, scarcity });
export const topOf = (d: ItemClassData, type: string) => d.mods.filter((m) => m.type === type && !m.only && m.level <= 82).sort((a, b) => b.level - a.level)[0].text;
export const typeOf = (d: ItemClassData, sample: RegExp) => d.mods.find((m) => sample.test(m.text) && !m.text.includes('\n') && !m.only && !m.des)!.type;

export const ES = topOf(robe, typeOf(robe, /to maximum Energy Shield$/)), PES = topOf(robe, typeOf(robe, /^\(\d+-\d+\)% increased Energy Shield$/)), LIFE = topOf(robe, typeOf(robe, /to maximum Life$/));
export const FIRE = topOf(robe, typeOf(robe, /to Fire Resistance$/)), COLD = topOf(robe, typeOf(robe, /to Cold Resistance$/)), LIGHT = topOf(robe, typeOf(robe, /to Lightning Resistance$/));
export const rare = (d: ItemClassData, ...texts: string[]): Item => ({ rarity: 2, mods: texts.map((t) => ({ m: mod(d, t) })) });
export const dice = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;
/** Media de pasos desde una base blanca. */
export const average = (targets: Target[], runs = 60) => {
  const a = advisor(robe, targets);
  let last = { mean: 0, runs: 0 };
  for (const e of a.estimate(blank, dice(21))) { last = e; if (e.runs >= runs) break; }
  return last.mean;
};
export const blank: Item = { rarity: 0, mods: [] };
export const optional = (t: string): Target => ({ ...goal(robe, t), optional: true });
