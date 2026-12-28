import { useEffect, useRef } from 'react';
import type { Action, Item, ItemClassData, ItemMod } from '../engine/types';
import { parseHeader, parseMods, type Base } from '../engine/parse';
import { expand, restOf, type ItemWorld, type Next } from '../engine/world';

export type Move = { action: Action; picks?: number[] };
export type Pasted = { k: 'error'; text: string } | { k: 'match'; move: Move; item: Item } | { k: 'other'; item: Item; unknown: string[] };

/** Escucha Ctrl+V en toda la página cuando lo copiado es un ítem del juego. */
export function useItemPaste(handler: (text: string) => void) {
  const latest = useRef(handler);
  useEffect(() => { latest.current = handler; });
  useEffect(() => {
    const listen = (e: ClipboardEvent) => {
      const text = e.clipboardData?.getData('text/plain') ?? '';
      if (!/^Rarity:/m.test(text) && !text.includes('--------')) return;
      e.preventDefault();
      latest.current(text);
    };
    window.addEventListener('paste', listen);
    return () => window.removeEventListener('paste', listen);
  }, []);
}

/** Resultados de la jugada que dejan el ítem con los mismos mods que el copiado. */
function reach(w: ItemWorld, n: Next<Item>, goal: Item): Item[] {
  const id = (m: ItemMod) => `${w.pool.mods[m.m].type}|${w.pool.mods[m.m].text}`, wanted = goal.mods.map(id);
  const same = (s: Item) => s.rarity === goal.rarity && s.mods.map(id).sort().join('\n') === [...wanted].sort().join('\n');
  const walk = (x: Next<Item>): Item[] => {
    switch (x.k) {
      case 'state': return same(x.s) ? [x.s] : [];
      case 'mix': return x.parts.flatMap(([, y]) => walk(y));
      case 'choose': return x.options.flatMap((o) => walk(o.next));
      case 'reveal': return w.offers(x.s, x.side, x.floor).map(([, s]) => s).filter(same);
      case 'add': {
        const next = w.adds(x.s, x.add).map(([, s]) => s);
        if (!next.length) return same(x.s) ? [x.s] : [];
        const fits = next.filter((s) => wanted.includes(id(s.mods.at(-1)!)));
        const rest = restOf(x.add);
        return rest ? fits.flatMap((s) => walk({ k: 'add', s, add: rest })) : fits.filter(same);
      }
    }
  };
  const all = new Map(walk(n).map((s) => [JSON.stringify([...s.mods].sort((a, b) => a.m - b.m)), s]));
  if (all.size < 2) return [...all.values()];
  const frac = (s: Item) => s.mods.filter((m) => m.frac).map(id).join();
  return [...all.values()].filter((s) => frac(s) === frac(goal));
}

/** Compara el ítem copiado con lo que podía salir de cada jugada. */
export function readPaste(text: string, bases: Base[], base: Base, w: ItemWorld, data: ItemClassData, item: Item, moves: Move[]): Pasted {
  const head = parseHeader(text, bases);
  if (typeof head === 'string') return { k: 'error', text: head };
  if (head.base.file !== base.file) return { k: 'error', text: `Has copiado una base distinta (${head.base.name}). Este crafteo usa ${base.name}.` };
  if (head.base.name !== base.name) return { k: 'error', text: `Has copiado otra base (${head.base.name}). Este crafteo usa ${base.name}.` };
  if (head.ilvl !== w.pool.ilvl) return { k: 'error', text: `El ítem copiado es de nivel ${head.ilvl} y este crafteo usa nivel ${w.pool.ilvl}. Si el nivel del crafteo está mal, corrígelo en «Cambiar objetivos».` };
  const { item: read, unknown } = parseMods(text, head.rarity, data);
  // Antes de buscar una jugada: un Chaos Orb que repone el mismo mod también explicaría un ítem que no ha cambiado.
  const kind = (m: ItemMod) => `${data.mods[m.m].type}|${data.mods[m.m].text}`, key = (s: Item) => s.mods.map(kind).sort().join('\n');
  const locked = (s: Item) => s.mods.filter((m) => m.frac).map(kind), before = locked(item);
  if (!unknown.length && read.rarity === item.rarity && key(read) === key(item) && locked(read).every((x) => before.includes(x))) return { k: 'error', text: 'El ítem copiado sigue igual que antes de la jugada.' };
  for (const move of moves) {
    const n = expand(w, move.action, item), found = n ? reach(w, n, read) : [];
    if (found.length === 1) return { k: 'match', move, item: found[0] };
    if (found.length > 1) return { k: 'error', text: 'El texto copiado no dice qué mod quedó fracturado. Márcalo en la lista.' };
  }
  // La copia simple no trae las marcas: se conservan las que ya se sabían.
  return { k: 'other', unknown, item: { ...read, mods: read.mods.map((m) => ({ ...item.mods.find((x) => x.m === m.m), ...m })) } };
}
