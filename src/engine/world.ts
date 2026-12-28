import type { Action, Addition, Affix, Item, ItemMod, Rarity, Removal, Side } from './types';
import { isMark, type Pool } from './pool';
import { resistance } from './actions';

export type Dist<S> = [number, S][];

/** Lo que puede pasar tras una jugada, antes de saber el resultado. */
export type Next<S> =
  | { k: 'state'; s: S }
  | { k: 'mix'; parts: [number, Next<S>][] }
  | { k: 'add'; s: S; add: Addition }
  | { k: 'reveal'; s: S; side: Side; floor: number; lord?: string; echoes: boolean }
  | { k: 'choose'; options: { mods: number[]; next: Next<S> }[] };

/** Lo que falta por añadir tras el primer mod de una jugada. */
export const restOf = (a: Addition): Addition | null => ((a.count ?? 1) > 1 ? { ...a, count: a.count! - 1 } : a.then ?? null);

/** Cuánto multiplica Catalysing Exaltation el peso de su tipo de mod con calidad 20. Nadie ha publicado la cifra: es un supuesto. */
export const CATALYST_BOOST = 2;

export interface Facts { frac: boolean; des: boolean; /** Ya no caben más mods crafteados. */ craft: boolean; mark: Side | null }

/** Las reglas del juego se escriben una vez (`expand`) y corren sobre dos mundos: el resumido y el ítem real. */
export interface World<S> {
  rarity(s: S): Rarity;
  withRarity(s: S, r: Rarity): S;
  blank(): S;
  open(s: S, side: Side): boolean;
  facts(s: S): Facts;
  removals(s: S, r: Removal): Dist<S>;
  removeMark(s: S): S;
  adds(s: S, a: Addition): Dist<S>;
  fixed(s: S, mod: number, frac?: boolean): S | null;
  fractures(s: S): Dist<S>;
  /** Grupos de `n` mods que tiene sentido marcar para reforjar, ya quitados del ítem, con cuántos hay de cada lado. */
  marks(s: S, n: number): { mods: number[]; P: number; S: number; s: S }[];
  offers(s: S, side: Side, floor: number, lord?: string): Dist<S>;
  offerWeight(s: S, side: Side, floor: number): number;
  flux(s: S, element: string, from: string[]): Dist<S>;
}

const BOTH: Side[] = ['P', 'S'];
const mix = <S>(parts: [number, Next<S>][]): Next<S> | null => (parts.length ? { k: 'mix', parts } : null);
const states = <S>(d: Dist<S>): Next<S> | null => mix(d.map(([p, s]) => [p, { k: 'state', s }]));

export function expand<S>(w: World<S>, a: Action, from: S): Next<S> | null {
  if (w.rarity(from) !== a.from) return null;
  const s = a.from === a.to ? from : w.withRarity(from, a.to);
  const e = a.effect;
  const room = (x: S, add: Addition) => (add.side ? w.open(x, add.side) : BOTH.some((side) => w.open(x, side)));
  const f = w.facts(s);
  switch (e.kind) {
    case 'restart': return { k: 'state', s: w.blank() };
    case 'remake': return { k: 'add', s: w.withRarity(w.blank(), a.to), add: { floor: 0, count: e.count } };
    case 'add': return room(s, e.add) ? { k: 'add', s, add: e.add } : null;
    case 'remove': return e.remove.onlyDesecrated && !f.des ? null : states(w.removals(s, e.remove));
    case 'swap': return mix(w.removals(s, e.remove).map(([p, x]) => [p, { k: 'add', s: x, add: e.add }]));
    case 'fracture': return f.frac || f.mark ? null : states(w.fractures(s));
    case 'flux': return states(w.flux(s, e.element, e.from));
    case 'forge': {
      // El texto del juego solo prohíbe los fracturados. En 14 crafteos publicados se reforja con un mod crafteado y en 6 se marca el profanado.
      if (f.frac) return null;
      const options = w.marks(s, e.marks + (e.blood ? 1 : 0)).filter((o) => !e.blood || o.S > 0).map((o) => {
        const S = o.S - (e.blood ? 1 : 0);
        let add: Addition | undefined;
        if (S) add = { floor: e.floor, side: 'S', frac: true, count: S };
        if (o.P) add = { floor: e.floor, side: 'P', frac: true, count: o.P, then: add };
        if (e.blood) add = { floor: 65, side: 'S', frac: true, blood: e.blood, then: add };
        return { mods: o.mods, next: { k: 'add', s: o.s, add: add! } as Next<S> };
      });
      return options.length ? { k: 'choose', options } : null;
    }
    case 'essence': {
      if (f.craft || (e.frac && f.frac)) return null;
      if (!e.remove) { const x = w.fixed(s, e.mod, e.frac); return x === null ? null : { k: 'state', s: x }; }
      const parts: [number, Next<S>][] = [];
      for (const [p, x] of essenceRemovals(w, s, e.mod, e.remove)) {
        const y = w.fixed(x, e.mod, e.frac);
        if (y === null) return null;
        parts.push([p, { k: 'state', s: y }]);
      }
      return mix(parts);
    }
    case 'bone': {
      if (f.des) return null;
      const reveal = (x: S, side: Side): Next<S> => ({ k: 'reveal', s: x, side, floor: e.floor, lord: e.lord, echoes: e.echoes });
      if (f.mark) return e.side && e.side !== f.mark ? null : reveal(w.removeMark(s), f.mark);
      const sideOf = (x: S): Next<S> | null => {
        const sides = (e.side ? [e.side] : BOTH).filter((side) => w.open(x, side)).map((side): [number, Side] => [w.offerWeight(x, side, e.floor), side]).filter(([p]) => p > 0);
        const total = sides.reduce((t, [p]) => t + p, 0);
        return mix(sides.map(([p, side]) => [p / total, reveal(x, side)]));
      };
      const full = e.side ? !w.open(s, e.side) : BOTH.every((side) => !w.open(s, side));
      if (!full) return sideOf(s);
      const parts: [number, Next<S>][] = [];
      for (const [p, x] of w.removals(s, { side: e.side })) { const n = sideOf(x); if (n) parts.push([p, n]); }
      return mix(parts);
    }
  }
}

/** Con el lado de la essence lleno, solo puede quitar un mod de ese lado. */
function essenceRemovals<S>(w: World<S>, s: S, mod: number, r: Removal): Dist<S> {
  const side = (w as unknown as { sideOf(m: number): Side }).sideOf(mod);
  if (w.open(s, side)) return w.removals(s, r);
  return r.side && r.side !== side ? [] : w.removals(s, { side });
}

const merge = <S>(entries: [number, S, string | number][]): Dist<S> => {
  const total = entries.reduce((t, [p]) => t + p, 0);
  const by = new Map<string | number, [number, S]>();
  for (const [p, s, k] of entries) { const old = by.get(k); if (old) old[0] += p / total; else by.set(k, [p / total, s]); }
  return [...by.values()];
};

/**
 * Estado resumido. `st[i]`: 0 falta, 1 conseguido, 2 bloqueado por un tier bajo o un mod de la misma familia.
 * `des`: 0 ninguno, 1 basura prefijo, 2 basura sufijo, 3+i objetivo i. `craft` lista los crafteados con esos números y usa -1/-2 para la Marca del Abismo.
 */
export interface Sketch { r: Rarity; st: number[]; junk: [number, number]; frac: number; fracJunk: [number, number]; des: number; craft: number[]; /** Alternativas ocupadas para siempre por un mod fracturado (bits de `Pool.bits`). */ dead: number }

const boosted = (a: Affix, tag?: string) => (tag && a.tags.includes(tag) ? a.w * CATALYST_BOOST : a.w);
const without = (list: number[], x: number) => { const i = list.indexOf(x); return list.filter((_, j) => j !== i); };
const at = (side: Side) => (side === 'P' ? 0 : 1);

export class SketchWorld implements World<Sketch> {
  /** Pesos por grupo de objetivos y, en `junk`, por lado. */
  private readonly weights = new Map<string, { ok: number[][]; low: number[]; junk: Map<number, number>[] }>();
  constructor(readonly pool: Pool) {}

  /** Dos estados que solo cambian el orden dentro de un grupo son el mismo. */
  key(s: Sketch): string {
    const code = (i: number) => String.fromCharCode(97 + s.st[i] + (s.frac & (1 << i) ? 3 : 0) + (s.des === 3 + i ? 6 : 0) + (s.craft.includes(3 + i) ? 12 : 0));
    let slots = '';
    for (const { slots: own } of this.pool.groups) slots += own.length === 1 ? code(own[0]) : own.map(code).sort().join('');
    return `${s.r}${slots}${s.junk[0]}${s.junk[1]}${s.fracJunk[0]}${s.fracJunk[1]}|${Math.min(s.des, 3)}|${s.craft.map((c) => Math.min(c, 3)).sort()}${s.dead ? this.lost(s.dead) : ''}`;
  }
  /** Para el plan cuenta cuántas alternativas se han perdido en cada grupo, no cuáles: con cada una por separado los estados se duplican. */
  private lost(dead: number): string { return `|${this.pool.bits.map((bits) => bits.filter((b) => b & dead).length).join('')}`; }
  sideOf(m: number): Side { return this.pool.mods[m].side; }
  blank(): Sketch { return { r: 0, st: this.pool.slots.map(() => 0), junk: [0, 0], frac: 0, fracJunk: [0, 0], des: 0, craft: [], dead: 0 }; }
  rarity(s: Sketch) { return s.r; }
  withRarity(s: Sketch, r: Rarity): Sketch { return { ...s, r }; }
  private used(s: Sketch, side: Side) { let n = s.junk[at(side)]; s.st.forEach((x, i) => { if (x && this.pool.slots[i].side === side) n++; }); return n; }
  open(s: Sketch, side: Side) {
    const extra = s.r === 2 ? this.pool.slots.filter((x, i) => x.room === side && s.st[i] === 1).length : 0;
    return this.used(s, side) < this.pool.cap(s.r, side) + extra;
  }
  facts(s: Sketch): Facts { return { frac: s.frac > 0 || s.fracJunk[0] + s.fracJunk[1] > 0, des: s.des !== 0, craft: s.craft.length >= this.pool.crafts, mark: s.craft.includes(-1) ? 'P' : s.craft.includes(-2) ? 'S' : null }; }

  private units(s: Sketch, keep: (side: Side, des: boolean) => boolean): [number, Sketch, string][] {
    const out: [number, Sketch, string][] = [];
    s.st.forEach((x, i) => {
      if (!x || s.frac & (1 << i) || !keep(this.pool.slots[i].side, s.des === 3 + i)) return;
      const st = s.st.slice(); st[i] = 0;
      out.push([1, { ...s, st, des: s.des === 3 + i ? 0 : s.des, craft: s.craft.filter((c) => c !== 3 + i) }, `t${i}`]);
    });
    for (const j of [0, 1] as const) {
      const side: Side = j ? 'S' : 'P', isDes = s.des === j + 1, crafted = s.craft.filter((c) => c === j + 1 || c === -(j + 1));
      const junk: [number, number] = [s.junk[0] - (j ? 0 : 1), s.junk[1] - (j ? 1 : 0)];
      const free = s.junk[j] - s.fracJunk[j] - (isDes ? 1 : 0) - crafted.length;
      if (isDes && keep(side, true)) out.push([1, { ...s, junk, des: 0 }, `d${j}`]);
      if (keep(side, false)) for (const c of crafted.slice(0, Math.max(0, s.junk[j] - s.fracJunk[j] - (isDes ? 1 : 0)))) out.push([1, { ...s, junk, craft: without(s.craft, c) }, `c${j}${c}`]);
      if (free > 0 && keep(side, false)) out.push([free, { ...s, junk }, `j${j}`]);
    }
    return out;
  }
  removals(s: Sketch, r: Removal): Dist<Sketch> {
    // El resumen no guarda niveles, así que Whittling lo valora solo el asesor, sobre el ítem exacto.
    // Repartir aquí la probabilidad de ser el más bajo crea bucles: el plan espera otro sorteo y el ítem real no cambia.
    if (r.lowest) return [];
    return merge(this.units(s, (side, des) => (!r.side || r.side === side) && (!r.onlyDesecrated || des)));
  }
  removeMark(s: Sketch): Sketch { const j = s.craft.includes(-1) ? 0 : 1; return { ...s, craft: without(s.craft, -(j + 1)), junk: [s.junk[0] - (j ? 0 : 1), s.junk[1] - (j ? 1 : 0)] }; }

  private table(floor: number, des: boolean, lord?: string, blood?: string, boost?: string) {
    const key = `${floor}|${des}|${lord}|${blood}|${boost}`;
    let t = this.weights.get(key);
    if (!t) {
      t = { ok: this.pool.groups.map((g) => g.choices.map(() => 0)), low: this.pool.groups.map(() => 0), junk: [new Map(), new Map()] };
      for (const m of this.pool.rollable(floor, des, blood)) {
        const a = this.pool.mods[m], role = this.pool.roles[m];
        if (lord && a.des !== lord) continue;
        const weight = boosted(a, boost);
        if (!role) { const j = t.junk[at(a.side)], b = this.pool.blocks[m]; j.set(b, (j.get(b) ?? 0) + weight); }
        else if (role.ok) t.ok[role.group][this.pool.groups[role.group].choices.findIndex((c) => c.type === a.type)] += weight;
        else t.low[role.group] += weight;
      }
      this.weights.set(key, t);
    }
    return t;
  }
  /** Qué puede entrar en un lado: un objetivo (`slot`, `v` 1 o 2) o basura (`slot` -1). `block`: alternativas que ocupa. */
  private entries(s: Sketch, side: Side, t: ReturnType<SketchWorld['table']>): { slot: number; v: number; w: number; block: number }[] {
    const out: { slot: number; v: number; w: number; block: number }[] = [...t.junk[at(side)]].map(([block, w]) => ({ slot: -1, v: 0, w, block }));
    this.pool.groups.forEach(({ slots, choices }, g) => {
      if (this.pool.slots[slots[0]].side !== side) return;
      const free = slots.find((i) => !s.st[i]) ?? -1;
      if (choices.length === 1) { if (free >= 0) out.push({ slot: free, v: 1, w: t.ok[g][0], block: 0 }, { slot: free, v: 2, w: t.low[g], block: 0 }); return; }
      // Las fracturadas se conocen. De las demás no se sabe cuáles salieron ya: se descuenta su parte media.
      const bits = this.pool.bits[g], alive = bits.filter((b) => !(b & s.dead)).length;
      const left = 1 - slots.filter((i) => s.st[i] && !(s.frac & (1 << i))).length / alive;
      if (left > 0) bits.forEach((block, k) => { if (!(block & s.dead)) out.push({ slot: free, v: free >= 0 ? 1 : 0, w: t.ok[g][k] * left, block }); });
    });
    return out.filter((x) => x.w > 0);
  }
  private roll(s: Sketch, floor: number, sides: Side[], tag: 'none' | 'frac' | 'des', lord?: string, blood?: string, boost?: string): Dist<Sketch> {
    const t = this.table(floor, tag === 'des', lord, blood, boost), out: [number, Sketch, string][] = [];
    for (const side of sides) {
      const j = at(side) as 0 | 1, frac = tag === 'frac';
      for (const { slot, v, w, block } of this.entries(s, side, t)) {
        if (slot >= 0) {
          const st = s.st.slice(); st[slot] = v;
          out.push([w, { ...s, st, frac: frac ? s.frac | (1 << slot) : s.frac, des: tag === 'des' ? 3 + slot : s.des, dead: frac ? s.dead | block : s.dead }, `${v}${slot}|${frac ? block : 0}`]);
        } else {
          const plus = (x: [number, number]): [number, number] => [x[0] + (j ? 0 : 1), x[1] + (j ? 1 : 0)];
          out.push([w, { ...s, junk: plus(s.junk), fracJunk: frac ? plus(s.fracJunk) : s.fracJunk, des: tag === 'des' ? j + 1 : s.des, dead: frac ? s.dead | block : s.dead }, `j${j}|${frac ? block : 0}`]);
        }
      }
    }
    return merge(out);
  }
  adds(s: Sketch, a: Addition) { return this.roll(s, a.floor, BOTH.filter((x) => (!a.side || a.side === x) && this.open(s, x)), a.frac ? 'frac' : 'none', undefined, a.blood, a.boost); }
  offers(s: Sketch, side: Side, floor: number, lord?: string) { return this.roll(s, floor, [side], 'des', lord); }
  offerWeight(s: Sketch, side: Side, floor: number) {
    return this.entries(s, side, this.table(floor, true)).reduce((n, x) => n + x.w, 0);
  }
  fixed(s: Sketch, m: number, frac = false): Sketch | null {
    const a = this.pool.mods[m], role = this.pool.roles[m], j = at(a.side);
    if (!this.open(s, a.side) || this.pool.blocks[m] & s.dead) return null;
    const dead = frac ? s.dead | this.pool.blocks[m] : s.dead;
    if (role) {
      const slot = this.pool.groups[role.group].slots.find((i) => !s.st[i]);
      if (slot === undefined) return null;
      const st = s.st.slice(); st[slot] = role.ok ? 1 : 2;
      return { ...s, st, craft: [...s.craft, 3 + slot], dead, frac: frac ? s.frac | (1 << slot) : s.frac };
    }
    return { ...s, junk: [s.junk[0] + (j ? 0 : 1), s.junk[1] + j], craft: [...s.craft, isMark(a) ? -(j + 1) : j + 1], dead, ...(frac && { fracJunk: (j ? [0, 1] : [1, 0]) as [number, number] }) };
  }
  fractures(s: Sketch): Dist<Sketch> {
    const out: [number, Sketch, string][] = [];
    s.st.forEach((x, i) => { if (x && s.des !== 3 + i) out.push([1, { ...s, frac: s.frac | (1 << i) }, `t${i}`]); });
    for (const j of [0, 1] as const) {
      const n = s.junk[j] - (s.des === j + 1 ? 1 : 0);
      if (n > 0) out.push([n, { ...s, fracJunk: j ? [0, 1] : [1, 0]}, `j${j}`]);
    }
    return out.reduce((n, [c]) => n + c, 0) >= 4 ? merge(out) : [];
  }
  marks(s: Sketch, n: number) {
    let layer = [{ mods: [] as number[], P: 0, S: 0, s }];
    for (let i = 0; i < n; i++) {
      const next = new Map<string, (typeof layer)[number]>();
      for (const o of layer) for (const [, x, k] of this.units(o.s, () => true)) {
        const junk = k[0] !== 't', at = junk ? +k[1] : +k.slice(1);
        if (junk ? k[0] === 'c' && k[2] === '-' : o.s.st[at] !== 2) continue;
        const side = junk ? BOTH[at] : this.pool.slots[at].side;
        const one = { ...o, s: x, [side]: o[side] + 1 };
        next.set(`${this.key(x)}|${one.P}`, one);
      }
      layer = [...next.values()];
    }
    return layer;
  }
  flux(): Dist<Sketch> { return []; }
}

/** Tier de resistencia al caos que da Void Flux para cada tier elemental, del peor al mejor. */
const CHAOS_TIER = [0, 1, 2, 3, 3, 4, 4, 5];

export class ItemWorld implements World<Item> {
  constructor(readonly pool: Pool) {}
  private a(m: ItemMod) { return this.pool.mods[m.m]; }
  sideOf(m: number): Side { return this.pool.mods[m].side; }
  blank(): Item { return { rarity: 0, mods: [] }; }
  rarity(s: Item) { return s.rarity; }
  withRarity(s: Item, r: Rarity): Item { return { ...s, rarity: r }; }
  /** Mods que caben ahora en ese lado. */
  cap(s: Item, side: Side) { return this.pool.cap(s.rarity, side) + (s.rarity === 2 ? s.mods.filter((m) => this.a(m).room === side).length : 0); }
  open(s: Item, side: Side) { return s.mods.filter((m) => this.a(m).side === side).length < this.cap(s, side); }
  facts(s: Item): Facts {
    const mark = s.mods.find((m) => isMark(this.a(m)));
    return { frac: s.mods.some((m) => m.frac), des: s.mods.some((m) => m.des), craft: s.mods.filter((m) => m.craft).length >= this.pool.crafts, mark: mark ? this.a(mark).side : null };
  }
  /** Índices (en `s.mods`) de los mods que esa jugada puede quitar. */
  removable(s: Item, r: Removal): number[] {
    let idx = s.mods.map((_, i) => i).filter((i) => { const m = s.mods[i]; return !m.frac && (!r.side || this.a(m).side === r.side) && (!r.onlyDesecrated || m.des); });
    if (r.lowest && idx.length) { const min = Math.min(...idx.map((i) => this.a(s.mods[i]).level)); idx = idx.filter((i) => this.a(s.mods[i]).level === min); }
    return idx;
  }
  without(s: Item, i: number): Item { return { ...s, mods: s.mods.filter((_, j) => j !== i) }; }
  removals(s: Item, r: Removal): Dist<Item> { const idx = this.removable(s, r); return idx.map((i) => [1 / idx.length, this.without(s, i)]); }
  removeMark(s: Item): Item { return { ...s, mods: s.mods.filter((m) => !isMark(this.a(m))) }; }

  /** Mods que pueden entrar ahora mismo, con su probabilidad. */
  candidates(s: Item, sides: Side[], floor: number, desecrating = false, lord?: string, blood?: string, boost?: string): [number, number][] {
    const taken = s.mods.flatMap((m) => this.a(m).fams), into = sides.filter((x) => this.open(s, x));
    const list = this.pool.rollable(floor, desecrating, blood).filter((i) => { const a = this.pool.mods[i]; return into.includes(a.side) && (!lord || a.des === lord) && !a.fams.some((f) => taken.includes(f)); });
    const total = list.reduce((t, i) => t + boosted(this.pool.mods[i], boost), 0);
    return list.map((i) => [boosted(this.pool.mods[i], boost) / total, i]);
  }
  private plus(s: Item, m: ItemMod): Item { return { ...s, mods: [...s.mods, m] }; }
  adds(s: Item, a: Addition): Dist<Item> { return this.candidates(s, a.side ? [a.side] : BOTH, a.floor, false, undefined, a.blood, a.boost).map(([p, m]) => [p, this.plus(s, a.frac ? { m, frac: true } : { m })]); }
  offers(s: Item, side: Side, floor: number, lord?: string): Dist<Item> { return this.candidates(s, [side], floor, true, lord).map(([p, m]) => [p, this.plus(s, { m, des: true })]); }
  offerWeight(s: Item, side: Side, floor: number) { return this.candidates(s, [side], floor, true).reduce((t, [, m]) => t + this.pool.mods[m].w, 0); }
  fixed(s: Item, m: number, frac = false): Item | null {
    const a = this.pool.mods[m];
    if (!this.open(s, a.side) || s.mods.some((x) => this.a(x).fams.some((f) => a.fams.includes(f)))) return null;
    return this.plus(s, { m, craft: true, ...(frac && { frac: true }) });
  }
  fractures(s: Item): Dist<Item> {
    const idx = s.mods.map((_, i) => i).filter((i) => !s.mods[i].des);
    return idx.length < 4 ? [] : idx.map((i) => [1 / idx.length, { ...s, mods: s.mods.map((m, j) => (j === i ? { ...m, frac: true } : m)) }]);
  }
  /** Sitio que ocupa cada mod, o -1 si no cuenta para ningún objetivo. Los fracturados eligen primero porque no se pueden quitar. */
  assign(s: Item): number[] {
    const out = s.mods.map(() => -1), used = new Set<number>();
    for (const frac of [true, false]) s.mods.forEach((m, i) => {
      const role = this.pool.roles[m.m];
      if (!role || !!m.frac !== frac) return;
      const slot = this.pool.groups[role.group].slots.find((x) => !used.has(x));
      if (slot !== undefined) { used.add(slot); out[i] = slot; }
    });
    return out;
  }
  marks(s: Item, n: number) {
    const slots = this.assign(s), free = s.mods.map((_, i) => i).filter((i) => !isMark(this.a(s.mods[i])) && (slots[i] < 0 || !this.pool.roles[s.mods[i].m]!.ok));
    const pick = (from: number, left: number): number[][] => (left ? free.flatMap((m, i) => (i < from ? [] : pick(i + 1, left - 1).map((x) => [m, ...x]))) : [[]]);
    return pick(0, n).map((mods) => {
      const P = mods.filter((i) => this.a(s.mods[i]).side === 'P').length;
      return { mods, P, S: n - P, s: { ...s, mods: s.mods.filter((_, i) => !mods.includes(i)) } };
    });
  }
  flux(s: Item, element: string, from: string[]): Dist<Item> {
    const goal = resistance(element);
    if (s.mods.some((m) => this.a(m).type === goal)) return [];
    const idx = s.mods.map((_, i) => i).filter((i) => !s.mods[i].frac && from.some((e) => this.a(s.mods[i]).type === resistance(e)));
    if (!idx.length) return [];
    const tiers = (type: string) => this.pool.mods.map((_, i) => i).filter((i) => this.pool.mods[i].type === type && !this.pool.mods[i].only).sort((x, y) => this.pool.mods[x].level - this.pool.mods[y].level);
    const to = tiers(goal);
    return idx.map((i) => {
      const own = tiers(this.a(s.mods[i]).type), rank = own.indexOf(s.mods[i].m);
      return [1 / idx.length, { ...s, mods: s.mods.map((m, j) => (j === i ? { ...m, m: to[to.length === 6 && own.length === 8 ? CHAOS_TIER[rank] : rank] } : m)) }];
    });
  }

  sketch(s: Item): Sketch {
    const k: Sketch = { r: s.rarity, st: this.pool.slots.map(() => 0), junk: [0, 0], frac: 0, fracJunk: [0, 0], des: 0, craft: [], dead: 0 };
    const slots = this.assign(s);
    for (const [i, m] of s.mods.entries()) {
      const a = this.a(m), role = this.pool.roles[m.m], j = at(a.side);
      const slot = slots[i];
      if (slot >= 0) { k.st[slot] = role!.ok ? 1 : 2; if (m.frac) k.frac |= 1 << slot; } else { k.junk[j]++; if (m.frac) k.fracJunk[j]++; }
      const ref = slot >= 0 ? 3 + slot : j + 1;
      if (m.frac) k.dead |= this.pool.blocks[m.m];
      if (m.des) k.des = ref;
      if (m.craft) k.craft.push(isMark(a) ? -(j + 1) : ref);
    }
    return k;
  }
}
