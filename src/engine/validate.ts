import type { Item, ItemClassData, Side, Target } from './types';
import { isMark } from './pool';
import { sideName } from './explain';

export const LIMIT = 3;

/** Motivos por los que un objetivo no se puede conseguir. */
export function targetProblems(data: ItemClassData, ilvl: number, targets: Target[]): string[] {
  const out: string[] = [], tiers = targets.map((t) => data.mods.filter((m) => m.type === t.type && m.level >= t.minLevel));
  const label = (i: number) => `«${(data.mods.find((m) => m.type === targets[i].type)?.text ?? targets[i].type).replace(/\n/g, ' / ')}»`;
  for (const side of ['P', 'S'] as Side[]) {
    const n = targets.filter((t) => t.type[0] === side).length;
    if (n > LIMIT) out.push(`Has pedido ${n} ${sideName(side)}s y un ítem Raro admite ${LIMIT}.`);
  }
  tiers.forEach((list, i) => { if (!list.some((m) => m.level <= ilvl)) out.push(`${label(i)} necesita nivel de ítem ${Math.min(...list.map((m) => m.level))} y el tuyo es ${ilvl}.`); });
  targets.forEach((_, i) => targets.slice(0, i).forEach((__, j) => {
    if (tiers[i].some((a) => a.fams.some((f) => tiers[j].some((b) => b.fams.includes(f))))) out.push(`${label(j)} y ${label(i)} son de la misma familia y no pueden ir juntos.`);
  }));
  const only = (flag: 'des' | 'only' | 'blood') => tiers.filter((l) => l.length && l.every((m) => m[flag])).length;
  if (only('des') > 1) out.push('Solo cabe un mod profanado por ítem y has pedido más de uno.');
  if (only('only') > 1) out.push('Solo cabe un mod crafteado por ítem y has pedido más de uno que solo da una essence.');
  if (only('blood') > 1) out.push('Solo cabe un mod Bloodforged por ítem y has pedido más de uno.');
  return out;
}

export function itemProblems(data: ItemClassData, item: Item): string[] {
  const out: string[] = [], cap = [0, 1, LIMIT][item.rarity];
  for (const side of ['P', 'S'] as Side[]) {
    const n = item.mods.filter((m) => data.mods[m.m].side === side).length;
    if (n > cap) out.push(`El ítem tiene ${n} ${sideName(side)}s y su rareza admite ${cap}.`);
  }
  for (const [flag, name] of [['frac', 'fracturado'], ['des', 'profanado'], ['craft', 'crafteado']] as const)
    if (item.mods.filter((m) => m[flag]).length > 1) out.push(`Solo puede haber un mod ${name}.`);
  item.mods.forEach((m, i) => item.mods.slice(0, i).forEach((o) => {
    if (!isMark(data.mods[m.m]) && data.mods[m.m].fams.some((f) => data.mods[o.m].fams.includes(f))) out.push(`«${data.mods[o.m].text}» y «${data.mods[m.m].text}» son de la misma familia.`);
  }));
  return out;
}
