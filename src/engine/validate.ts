import type { Item, ItemClassData, Side, Target } from './types';
import { capOf, isMark, reachable } from './pool';
import { sideName } from './explain';

/** ¿Se pueden elegir los mods de todos los objetivos sin repetir familia? */
function compatible(data: ItemClassData, ilvl: number, targets: Target[]): boolean {
  const need = targets.flatMap((t) => {
    const fams = reachable(data, ilvl, t).map((c) => [...new Set(data.mods.filter((m) => m.type === c.type && m.level <= ilvl).flatMap((m) => m.fams))]);
    return Array.from({ length: t.count }, () => fams);
  });
  const place = (i: number, taken: string[]): boolean => i === need.length || need[i].some((f) => !f.some((x) => taken.includes(x)) && place(i + 1, [...taken, ...f]));
  return place(0, []);
}

/** Mods de un lado que caben en un Raro, contando los objetivos que abren hueco. */
export const targetCap = (data: ItemClassData, targets: Target[], side: Side) => capOf(data, 2, side) + targets.filter((t) => data.mods.some((m) => m.type === t.any[0].type && m.room === side)).length;

/** Motivos por los que un objetivo no se puede conseguir. */
export function targetProblems(data: ItemClassData, ilvl: number, targets: Target[]): string[] {
  const out: string[] = [];
  const text = (type: string) => (data.mods.find((m) => m.type === type)?.text ?? type).replace(/\n/g, ' / ');
  const label = (t: Target) => `«${t.any.map((c) => text(c.type)).join('» o «')}»`;
  for (const side of ['P', 'S'] as Side[]) {
    const n = targets.filter((t) => t.any[0].type[0] === side).reduce((sum, t) => sum + t.count, 0);
    const cap = targetCap(data, targets, side);
    if (n > cap) out.push(`Has pedido ${n} ${sideName(side)}s y ${data.shift ? 'esta base' : data.cls === 'Jewel' ? 'una joya Rara' : 'un ítem Raro'} admite ${cap}.${data.mods.some((m) => m.room === side) && cap === capOf(data, 2, side) ? ' Un líquido Contempt puede abrir otro hueco: añade su mod como objetivo.' : ''}`);
  }
  const low = targets.filter((t) => reachable(data, ilvl, t).length < t.count);
  for (const t of low) {
    const levels = t.any.map((c) => Math.min(...data.mods.filter((m) => m.type === c.type && m.level >= c.minLevel).map((m) => m.level))).sort((a, b) => a - b);
    const asked = t.any.map((c) => (data.mods.find((m) => m.type === c.type && m.level === c.minLevel)?.text ?? text(c.type)).replace(/\n/g, ' / '));
    out.push(`«${asked.join('» o «')}» necesita nivel de ítem ${levels[t.count - 1]} y el tuyo es ${ilvl}.`);
  }
  const types = targets.flatMap((t) => t.any.map((c) => c.type));
  for (const type of new Set(types.filter((x, i) => types.indexOf(x) !== i))) out.push(`«${text(type)}» está en dos objetivos. Déjalo solo en uno.`);
  if (targets.length && targets.every((t) => t.optional)) out.push('Marca al menos un objetivo como imprescindible.');
  if (low.length) return out;
  const clashes = targets.flatMap((a, i) => targets.slice(0, i).filter((b) => !compatible(data, ilvl, [b, a])).map((b) => `${label(b)} y ${label(a)} son de la misma familia y no pueden ir juntos.`));
  for (const t of targets) if (!compatible(data, ilvl, [t])) out.push(`No hay ${t.count} mods de familias distintas entre ${label(t)}.`);
  out.push(...clashes);
  if (!out.length && !compatible(data, ilvl, targets)) out.push('Estos objetivos no caben juntos, porque sus mods comparten familia.');
  // Cuántos mods de un origen especial hacen falta como mínimo.
  const only = (flag: 'des' | 'only' | 'blood') => targets.reduce((n, t) => {
    const common = reachable(data, ilvl, t).filter((c) => data.mods.some((m) => m.type === c.type && m.level >= c.minLevel && m.level <= ilvl && !m[flag])).length;
    return n + Math.max(0, t.count - common);
  }, 0);
  if (only('des') > 1) out.push('Solo cabe un mod profanado por ítem y has pedido más de uno.');
  const crafts = data.crafts ?? 1;
  if (only('only') > crafts) out.push(crafts > 1 ? 'Con Astrid’s Creativity caben dos mods crafteados y has pedido más que solo da una essence.' : `Solo cabe un mod crafteado por ítem y has pedido más de uno que solo da una essence.${data.cls === 'Jewel' ? '' : ' La runa Astrid’s Creativity permite dos.'}`);
  if (only('blood') > 1) out.push('Solo cabe un mod Bloodforged por ítem y has pedido más de uno.');
  return out;
}

/** Con `ilvl` avisa también de los tiers que ese nivel no permite. Los de essence y Bloodvial no dependen de él. */
export function itemProblems(data: ItemClassData, item: Item, ilvl?: number): string[] {
  const out: string[] = [];
  for (const { m } of item.mods) { const a = data.mods[m]; if (ilvl !== undefined && !a.only && !a.blood && a.level > ilvl) out.push(`«${a.text.replace(/\n/g, ' / ')}» solo sale desde el nivel de ítem ${a.level} y el tuyo es ${ilvl}.`); }
  for (const side of ['P', 'S'] as Side[]) {
    const n = item.mods.filter((m) => data.mods[m.m].side === side).length;
    const cap = capOf(data, item.rarity, side) + (item.rarity === 2 ? item.mods.filter((m) => data.mods[m.m].room === side).length : 0);
    if (n > cap) out.push(`El ítem tiene ${n} ${sideName(side)}${n === 1 ? '' : 's'} y su rareza admite ${cap}.`);
  }
  if (item.mods.filter((m) => m.des).length > 1) out.push('Solo puede haber un mod profanado.');
  if (item.mods.filter((m) => m.craft).length > (data.crafts ?? 1)) out.push(data.crafts ? `Solo puede haber ${data.crafts} mods crafteados.` : 'Solo puede haber un mod crafteado.');
  item.mods.forEach((m, i) => item.mods.slice(0, i).forEach((o) => {
    if (!isMark(data.mods[m.m]) && data.mods[m.m].fams.some((f) => data.mods[o.m].fams.includes(f))) out.push(`«${data.mods[o.m].text}» y «${data.mods[m.m].text}» son de la misma familia.`);
  }));
  return out;
}
