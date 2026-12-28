import type { Item, ItemClassData, ItemMod, Rarity } from './types';
import { capOf } from './pool';

export interface Base { name: string; cls: string; file: string; drop: number; req: number; implicits: string[]; es?: number; ar?: number; ev?: number }
export interface Header { base: Base; ilvl: number; rarity: Rarity }
export interface Parsed { item: Item; unknown: string[] }

const RARITY: Record<string, Rarity> = { Normal: 0, Magic: 1, Rare: 2 };
const lines = (text: string) => text.split(/\r?\n/).map((l) => l.trim());

/** Cabecera de un ítem copiado del juego (cliente en inglés). */
export function parseHeader(text: string, bases: Base[]): Header | string {
  const all = lines(text), rarityLine = all.findIndex((l) => l.startsWith('Rarity:'));
  if (rarityLine < 0) return 'No parece un ítem copiado del juego. El cliente tiene que estar en inglés.';
  const rarity = RARITY[all[rarityLine].slice(7).trim()];
  if (/Currency/.test(all[rarityLine])) return 'Eso es una currency. Copia el ítem que quieres craftear.';
  if (rarity === undefined) return 'Solo se pueden craftear ítems Normales, Mágicos o Raros. Los únicos no admiten estos mods.';
  // Si tu personaje no cumple los requisitos, el juego mete un aviso y una línea antes del nombre.
  const warned = all[rarityLine + 1]?.startsWith('You cannot use this item'), from = warned ? all.indexOf('--------', rarityLine) + 1 : rarityLine + 1;
  const names = all.slice(from, all.indexOf('--------', from)).join('\n');
  const base = bases.filter((b) => new RegExp(`(^|\\s)${b.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`, 'm').test(names)).sort((a, b) => b.name.length - a.name.length)[0];
  if (!base) return 'No reconozco la base de ese ítem. Los frascos y los charms no están incluidos.';
  const sealed = ([['Corrupted', 'corrupto'], ['Sanctified', 'santificado'], ['Mirrored', 'reflejado']] as const).find(([word]) => all.includes(word));
  if (sealed) return `El ítem está ${sealed[1]} y ya no admite crafteo.`;
  if (all.some((l) => /^(Unrevealed )?Desecrated (Prefix|Suffix)/.test(l))) return 'El ítem tiene un mod profanado sin revelar. Revélalo en el Well of Souls y vuelve a copiarlo.';
  return { base, rarity, ilvl: Number(all.find((l) => l.startsWith('Item Level:'))?.slice(11) ?? 82) };
}

const NUMBER = /[+-]?\d+(?:\.\d+)?/g;
const clean = (l: string) => l.replace(/\(-?[\d.]+--?[\d.]+\)/g, '').replace(/\s*\((?:fractured|desecrated|crafted|rune|enchant|implicit|augmented)\)/g, '').replace(/ — Unscalable Value/, '').trim();

/** ¿Encaja «+45 to maximum Life» en «+(40-59) to maximum Life»? */
function fits(range: string, actual: string): boolean {
  const spans: [number, number][] = [];
  const shape = range.replace(/\((-?[\d.]+)-(-?[\d.]+)\)|(\d+(?:\.\d+)?)/g, (_, a, b, c) => { spans.push(c === undefined ? [Math.min(+a, +b), Math.max(+a, +b)] : [+c, +c]); return '#'; }).replace(/(^|\s)-#/g, '$1#');
  const values: number[] = [];
  const seen = actual.replace(NUMBER, (n) => { values.push(Math.abs(+n)); return (n.startsWith('+') ? '+' : '') + '#'; });
  return shape.toLowerCase() === seen.toLowerCase() && values.length === spans.length && values.every((v, i) => v >= spans[i][0] && v <= spans[i][1]);
}

export function parseMods(text: string, rarity: Rarity, data: ItemClassData): Parsed {
  const { mods } = data;
  const out: ItemMod[] = [], unknown: string[] = [], all = lines(text);
  const pickBest = (hits: number[], des: boolean) => hits.sort((a, b) => Number(!!mods[a].only) - Number(!!mods[b].only) || (des ? 0 : Number(!!mods[a].des) - Number(!!mods[b].des)))[0];
  const add = (m: number, tag: string) => out.push({ m, ...((mods[m].blood || /fractured/i.test(tag)) && { frac: true }), ...(/desecrated/i.test(tag) && { des: true }), ...(/crafted/i.test(tag) && { craft: true }) });

  if (all.some((l) => /^\{.*(Prefix|Suffix) Modifier/.test(l))) {
    all.forEach((l, i) => {
      const head = l.match(/^\{(.*?)(Prefix|Suffix) Modifier(?: "(.*?)")?/);
      if (!head) return;
      const body: string[] = [];
      for (let j = i + 1; j < all.length && all[j] && !/^(\{|-----)/.test(all[j]); j++) if (!all[j].startsWith('(')) body.push(clean(all[j]));
      const side = head[2] === 'Prefix' ? 'P' : 'S', same = mods.map((_, k) => k).filter((k) => mods[k].side === side);
      const matches = same.filter((k) => { const t = mods[k].text.split('\n'); return t.length === body.length && t.every((x) => body.some((b) => fits(x, b))); });
      const named = matches.filter((k) => mods[k].name === head[3]);
      const hit = pickBest(named.length ? named : matches, /desecrated/i.test(head[1]));
      if (hit === undefined) unknown.push(body.join(' / ')); else add(hit, `${head[1]} ${all[i + 1]}`);
    });
    return { item: { rarity, mods: out }, unknown };
  }

  // Copia simple: los mods van tras el nivel de ítem y no dicen si son prefijo o sufijo.
  const from = all.findIndex((l) => l.startsWith('Item Level:'));
  const wordy = new Set(mods.flatMap((m) => m.text.split('\n')).filter((l) => !/\d/.test(l)).map((l) => l.toLowerCase()));
  const raw = all.slice(from + 1).filter((l) => (/\d/.test(l) || /\((fractured|desecrated|crafted)\)$/.test(l) || wordy.has(clean(l).toLowerCase())) && !/\((implicit|rune|enchant)\)$/.test(l) && !/^(Requires|Sockets|Note|Item Level|\()/.test(l));
  const left = new Set(raw);
  const byLines = mods.map((_, k) => k).sort((a, b) => Number(!!mods[b].room) - Number(!!mods[a].room) || mods[b].text.split('\n').length - mods[a].text.split('\n').length);
  for (const k of byLines) {
    const parts = mods[k].text.split('\n');
    const found = parts.map((x) => [...left].find((l) => fits(x, clean(l))));
    if (found.some((f) => !f) || new Set(found).size !== parts.length) continue;
    const m = mods[k];
    if (out.some((o) => mods[o.m].fams.some((f) => m.fams.includes(f))) || out.filter((o) => mods[o.m].side === m.side).length >= capOf(data, rarity, m.side) + out.filter((o) => mods[o.m].room === m.side).length) continue;
    const twins = byLines.filter((j) => mods[j].type === m.type && mods[j].text === m.text);
    add(pickBest(twins, found.some((f) => /desecrated/.test(f!))), found.join(' '));
    found.forEach((f) => left.delete(f!));
  }
  return { item: { rarity, mods: out }, unknown: [...left] };
}
