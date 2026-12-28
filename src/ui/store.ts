import { useCallback, useEffect, useRef, useState } from 'react';
import type { Action, Item, Options, Target } from '../engine/types';

export interface Entry { action: Action; picks?: number[]; before: Item; after: Item }
export interface Craft {
  id: string;
  /** Sin nombre propio se muestra la base. */
  name?: string;
  base: string;
  ilvl: number;
  start: Item;
  targets: Target[];
  options: Options;
  history: Entry[];
  phase: 'setup' | 'craft';
  /** Cuántos mods de cada objetivo tiene ya. Solo para el resumen de la lista. */
  got: number[];
  done: boolean;
  built: string;
  touched: number;
  /** Los datos del juego cambiaron y hubo que vaciar el ítem. */
  stale?: boolean;
}

export const BLANK: Item = { rarity: 0, mods: [] };
export const OPTIONS: Options = { mode: 'fast', floorException: true, allowRestart: true };
export const itemOf = (c: Craft): Item => c.history.at(-1)?.after ?? c.start;
export const nameOf = (c: Craft) => c.name ?? c.base;
/** Cambia la base. El nombre de una plantilla deja de valer si nombra la base anterior. */
export const rebase = (c: Craft, b: { name: string }): Partial<Craft> => ({ base: b.name, ...(b.name !== c.base && c.name?.includes(c.base) && { name: undefined }) });
export const isManual = (h: Entry) => h.action.id === 'manual';
/** Pasos dados en el juego: las correcciones a mano no cuentan. */
export const stepsOf = (c: Craft) => c.history.filter((h) => !isManual(h)).length;

/** Anota un cambio a mano como un paso más, para poder deshacerlo. */
export function correct(history: Entry[], before: Item, after: Item): Entry[] {
  return [...history, { action: { id: 'manual', uses: ['Corrección a mano'], from: before.rarity, to: after.rarity, effect: { kind: 'restart' } }, before, after }];
}

/** «Vile Robe», «Vile Robe 2»… */
export function nextName(name: string, crafts: Craft[]): string {
  const root = name.replace(/ \d+$/, '');
  let n = 2;
  while (crafts.some((c) => nameOf(c) === `${root} ${n}`)) n++;
  return `${root} ${n}`;
}

/** Edita el ítem mientras se prepara el crafteo. Con jugadas hechas, todos los retoques quedan en una sola corrección. */
export function withItem(c: Craft, item: Item): Pick<Craft, 'start' | 'history'> {
  if (!c.history.length) return { start: item, history: [] };
  const past = isManual(c.history.at(-1)!) ? c.history.slice(0, -1) : c.history;
  return { start: c.start, history: correct(past, past.at(-1)?.after ?? c.start, item) };
}

const hashId = () => location.hash.match(/^#\/(\w+)$/)?.[1] ?? null;
const PREFIX = 'poe2-crafter:crafteo:', CURRENT = 'poe2-crafter:actual', OLD = 'poe2-crafter-2';
const read = (key: string) => { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } };

export function create(built: string, from: Partial<Craft> & { base: string }): Craft {
  return { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, ilvl: 82, start: BLANK, targets: [], options: OPTIONS, history: [], phase: 'setup', got: [], done: false, built, touched: Date.now(), ...from };
}

/** Los índices de mods cambian al regenerar los datos: se conservan los objetivos y se vacía el ítem. */
const refresh = (c: Craft, built: string): Craft => (c.built === built ? c : { ...c, built, start: BLANK, history: [], phase: 'setup', got: [], done: false, stale: true });

function load(built: string): { crafts: Craft[]; kept: Craft[]; migrated?: string } {
  const kept = Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).map(read).filter((c): c is Craft => !!c?.id && !!c.base && Array.isArray(c.targets) && Array.isArray(c.history) && !!c.start && !!c.options);
  const crafts = kept.map((c) => refresh(c, built)), old = read(OLD);
  if (!old?.targets || (!old.targets.length && !old.item?.mods.length)) return { crafts, kept };
  const c = refresh(create(old.built, { base: old.base, ilvl: old.ilvl, start: old.item, targets: old.targets, options: old.options, history: old.history ?? [], phase: old.history ? 'craft' : 'setup' }), built);
  return { crafts: [c, ...crafts], kept, migrated: old.history ? c.id : undefined };
}

/** Cada crafteo va en su propia clave para que dos pestañas no se pisen. */
export function useCrafts(built: string) {
  const [first] = useState(() => load(built));
  const [crafts, setCrafts] = useState(first.crafts), [current, open] = useState<string | null>(() => first.migrated ?? hashId() ?? read(CURRENT)), [full, setFull] = useState(false);
  const stored = useRef(new Map(first.kept.map((c) => [c.id, c])));

  useEffect(() => {
    try {
      for (const c of crafts) if (stored.current.get(c.id) !== c) { localStorage.setItem(PREFIX + c.id, JSON.stringify(c)); stored.current.set(c.id, c); }
      for (const id of [...stored.current.keys()]) if (!crafts.some((c) => c.id === id)) { localStorage.removeItem(PREFIX + id); stored.current.delete(id); }
      localStorage.removeItem(OLD);
      setFull(false);
    } catch { setFull(true); }
  }, [crafts]);
  // Cada crafteo tiene su dirección, para que «atrás» y recargar funcionen.
  const placed = useRef(false);
  useEffect(() => {
    if (hashId() !== current) history[placed.current ? 'pushState' : 'replaceState'](null, '', current ? `#/${current}` : location.pathname + location.search);
    placed.current = true;
  }, [current]);
  useEffect(() => {
    const move = () => open(hashId());
    window.addEventListener('popstate', move);
    return () => window.removeEventListener('popstate', move);
  }, []);
  useEffect(() => { try { localStorage.setItem(CURRENT, JSON.stringify(current)); } catch { /* ya se avisa con `full` */ } }, [current]);
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (!e.key?.startsWith(PREFIX)) return;
      const id = e.key.slice(PREFIX.length), next = read(e.key) as Craft | null;
      if (next && next.built !== built) return;
      if (next) stored.current.set(id, next); else stored.current.delete(id);
      setCrafts((all) => (next ? (all.some((c) => c.id === id) ? all.map((c) => (c.id === id ? next : c)) : [next, ...all]) : all.filter((c) => c.id !== id)));
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [built]);

  const update = useCallback((id: string, change: (c: Craft) => Partial<Craft>) => setCrafts((all) => all.map((c) => (c.id === id ? { ...c, touched: Date.now(), ...change(c) } : c))), []);
  const add = useCallback((c: Craft) => { setCrafts((all) => [c, ...all]); open(c.id); }, []);
  const remove = useCallback((id: string) => { setCrafts((all) => all.filter((c) => c.id !== id)); open((now) => (now === id ? null : now)); }, []);
  /** Vuelve al inicio y descarta los crafteos que nadie llegó a rellenar. */
  const home = useCallback(() => { setCrafts((all) => all.filter((c) => c.id !== current || c.name || c.targets.length || c.start.mods.length || c.history.length)); open(null); }, [current]);
  return { crafts, current: crafts.find((c) => c.id === current), full, open, update, add, remove, home };
}
export type Store = ReturnType<typeof useCrafts>;
