import type { Action, Item, Problem, Side } from './types';
import { buildActions, effort } from './actions';
import { Pool } from './pool';
import { expand, ItemWorld, restOf, SketchWorld, type Next, type Sketch } from './world';
import { acceleratedFixedPoint } from './anderson';

export const DEAD = 1e7;
/** Esfuerzo que merece un mod opcional, en la misma unidad que `effort`. */
const OPTIONAL_WORTH = { fast: 5, saver: 25 };
/** Jugada ficticia: dar el ítem por terminado sin los opcionales. */
const STOP = -1;

// Arrays normales: hay millones de nodos pequeños y crear un array tipado para cada uno es lento.
type Chance =
  | { k: 'mix'; ref: number[]; p: number[] }
  | { k: 'choose'; ref: number[] }
  | { k: 'reveal'; ref: number[]; p: number[]; lord: number[] | null; echoes: boolean };

/**
 * Se ofrecen tres mods y te quedas el mejor. Devuelve cuánto pesa cada resultado al elegir bien.
 * Con `echoes`, se repite la tirada cuando lo mejor ofrecido es peor que lo que se espera de repetir.
 */
export function offerOdds(values: ArrayLike<number>, p: ArrayLike<number>, first: ArrayLike<number> | null, echoes: boolean): Float64Array {
  const n = values.length, order = Array.from({ length: n }, (_, i) => i).sort((a, b) => values[a] - values[b]);
  const odds = new Float64Array(n);
  let tail = 1, tailFirst = 1, left = 1, once = 0;
  for (const i of order) {
    tail = Math.max(0, tail - p[i]); tailFirst = first ? Math.max(0, tailFirst - first[i]) : tail;
    const rest = tail * tail * tailFirst;
    odds[i] = left - rest; once += odds[i] * values[i]; left = rest;
  }
  if (!echoes) return odds;
  let reroll = 0;
  for (let i = 0; i < n; i++) if (values[i] > once) reroll += odds[i];
  return odds.map((o, i) => (values[i] > once ? 0 : o) + reroll * o);
}

export class Solver {
  readonly pool: Pool;
  readonly actions: Action[];
  readonly cost: number[];
  readonly sketch: SketchWorld;
  readonly item: ItemWorld;
  private readonly blood: number[];
  converged = false;
  rounds = 0;

  private readonly ids = new Map<string, number>();
  private readonly sketches: Sketch[] = [];
  private readonly goal: boolean[] = [];
  private readonly moves: { a: number; n: number }[][] = [];
  private readonly owned: number[][] = [];
  private readonly chances: Chance[] = [];
  private readonly memo = new Map<string, number>();
  private value = new Float64Array(0);
  private chanceValue = new Float64Array(0);
  private policy = new Int32Array(0);

  constructor(readonly problem: Problem) {
    this.pool = new Pool(problem.data, problem.ilvl, problem.targets, problem.options.floorException);
    this.actions = buildActions(problem).filter((a) => !(this.pool.heavy && a.effect.kind === 'essence' && a.effect.mark));
    this.cost = this.actions.map((a) => effort(a.uses, problem.options, problem.scarcity));
    this.sketch = new SketchWorld(this.pool);
    this.item = new ItemWorld(this.pool);
    this.blood = this.pool.groups.flatMap((g) => (this.pool.slots[g.slots[0]].optional || !g.choices.every((c) => problem.data.mods.some((m) => m.blood && m.type === c.type)) ? [] : g.slots));
  }

  get size() { return this.sketches.length; }
  isGoal(s: Sketch) { return s.st.every((x) => x === 1); }
  /** Tiene todo lo imprescindible, aunque falte algo opcional. */
  isEnough(s: Sketch) { return s.st.every((x, i) => x === 1 || this.pool.slots[i].optional); }
  /** Lo que cuesta renunciar a los opcionales que faltan. */
  settle(s: Sketch) { return OPTIONAL_WORTH[this.problem.options.mode] * s.st.filter((x) => x !== 1).length; }
  /** Un mod fracturado que ocupa un sitio necesario no se puede quitar nunca. */
  isStuck(s: Sketch) {
    if (this.isEnough(s)) return false;
    const { slots } = this.pool;
    if (s.st.some((x, i) => x === 2 && !slots[i].optional && s.frac & (1 << i))) return true;
    // Un mod fracturado puede haber dejado menos alternativas de las que hacen falta.
    if (s.dead && this.pool.groups.some((g, i) => g.choices.length > 1 && !slots[g.slots[0]].optional && g.slots.filter((x) => !(s.st[x] === 1 && s.frac & (1 << x))).length > this.pool.bits[i].filter((b) => !(b & s.dead)).length)) return true;
    // Con un mod fracturado ya no se puede usar un Bloodvial.
    if (this.blood.some((i) => s.st[i] !== 1) && this.sketch.facts(s).frac) return true;
    return (['P', 'S'] as Side[]).some((side, j) => s.fracJunk[j] + slots.filter((x, i) => x.side === side && (!x.optional || s.frac & (1 << i))).length > this.pool.cap(2, side) + slots.filter((x) => x.room === side).length);
  }

  private id(s: Sketch): number {
    const stuck = this.isStuck(s), key = stuck ? 'stuck' : this.sketch.key(s);
    let i = this.ids.get(key);
    if (i === undefined) { i = this.sketches.length; this.ids.set(key, i); this.sketches.push(s); this.goal.push(!stuck && this.isGoal(s)); }
    return i;
  }

  /** Referencias: un número >= 0 es un estado; uno negativo, el nodo de azar `~ref`. */
  private compileNext(n: Next<Sketch>, own: number[]): number {
    const store = (c: Chance) => { this.chances.push(c); own.push(this.chances.length - 1); return ~(this.chances.length - 1); };
    const cached = (key: string, make: () => number) => { let c = this.memo.get(key); if (c === undefined) this.memo.set(key, (c = make())); return c; };
    switch (n.k) {
      case 'state': return this.id(n.s);
      case 'mix': {
        if (n.parts.length === 1) return this.compileNext(n.parts[0][1], own);
        const ref = n.parts.map((x) => this.compileNext(x[1], own));
        return store({ k: 'mix', p: n.parts.map((x) => x[0]), ref });
      }
      case 'choose': return store({ k: 'choose', ref: n.options.map((o) => this.compileNext(o.next, own)) });
      case 'add': return cached(`${this.sketch.key(n.s)}+${JSON.stringify(n.add)}`, () => {
        const d = this.sketch.adds(n.s, n.add);
        if (!d.length) return this.id(n.s);
        const rest = restOf(n.add);
        return this.compileNext({ k: 'mix', parts: d.map(([p, s]) => [p, rest ? { k: 'add', s, add: rest } : { k: 'state', s }]) }, own);
      });
      case 'reveal': return cached(`${this.sketch.key(n.s)}?${n.side}${n.floor}${n.lord ?? ''}${n.echoes}`, () => {
        const d = this.sketch.offers(n.s, n.side, n.floor);
        if (!d.length) return this.id(n.s);
        const ref = d.map((x) => this.id(x[1]));
        const lords = n.lord ? new Map(this.sketch.offers(n.s, n.side, n.floor, n.lord).map(([p, s]) => [this.id(s), p])) : null;
        return store({ k: 'reveal', ref: ref, p: d.map((x) => x[0]), lord: lords?.size ? ref.map((r) => lords.get(r) ?? 0) : null, echoes: n.echoes });
      });
    }
  }

  /** Enumera todos los estados alcanzables desde los que se le piden. */
  private compile(seeds: Sketch[]) {
    seeds.forEach((s) => this.id(s));
    const end = this.id({ ...this.sketch.blank(), r: 2, st: this.pool.slots.map(() => 1) });
    for (let i = this.moves.length; i < this.sketches.length; i++) {
      const s = this.sketches[i], own: number[] = [], moves: { a: number; n: number }[] = [], stuck = this.isStuck(s);
      if (!this.goal[i] && this.isEnough(s)) moves.push({ a: STOP, n: end });
      if (!this.goal[i]) this.actions.forEach((a, j) => {
        if (stuck && a.effect.kind !== 'restart') return;
        const n = expand(this.sketch, a, s);
        if (n) moves.push({ a: j, n: this.compileNext(n, own) });
      });
      this.moves.push(moves);
      this.owned.push(own);
    }
    this.memo.clear();
  }

  private price(action: number, state: number) { return action === STOP ? this.settle(this.sketches[state]) : this.cost[action]; }
  private read(ref: number) { return ref >= 0 ? this.value[ref] : this.chanceValue[~ref]; }

  private sweepChances(states: number, evaluate: (c: Chance) => number) { for (const c of this.owned[states]) this.chanceValue[c] = evaluate(this.chances[c]); }

  private expected = (c: Chance): number => {
    const { ref } = c;
    let t = 0;
    if (c.k === 'mix') { for (let i = 0; i < ref.length; i++) t += c.p[i] * this.read(ref[i]); return t; }
    if (c.k === 'choose') { t = Infinity; for (let i = 0; i < ref.length; i++) t = Math.min(t, this.read(ref[i])); return t; }
    const values = ref.map((r) => this.read(r)), odds = offerOdds(values, c.p, c.lord, c.echoes);
    for (let i = 0; i < ref.length; i++) t += odds[i] * values[i];
    return t;
  };

  /** Camino con más suerte: de aquí sale una primera política que siempre puede llegar al objetivo. */
  private luckiest = (c: Chance): number => {
    let t = Infinity;
    for (let i = 0; i < c.ref.length; i++) {
      const p = c.k === 'choose' ? 1 : c.k === 'mix' ? c.p[i] : Math.min(1, 2 * c.p[i] + (c.lord ?? c.p)[i]);
      if (p > 0) t = Math.min(t, this.read(c.ref[i]) - Math.log(p));
    }
    return t;
  };

  private sweep(evaluate: (c: Chance) => number, scale: number, choose: 'always' | 'if-better', from = 0): number {
    let changed = 0;
    for (let i = this.moves.length - 1; i >= from; i--) {
      this.sweepChances(i, evaluate);
      if (this.goal[i]) continue;
      const old = this.policy[i];
      let best = DEAD, pick = -1, current = Infinity;
      this.moves[i].forEach((m, j) => {
        const v = this.price(m.a, i) * scale + this.read(m.n);
        if (j === old) current = v;
        if (v < best) { best = v; pick = j; }
      });
      // Cambiar por una mejora mínima puede crear un ciclo: se conserva la jugada actual.
      if (choose === 'if-better' && old >= 0 && best >= current - 1e-7 * current) { best = current; pick = old; }
      if (pick !== old || (choose === 'always' && Math.abs(best - this.value[i]) > 1e-9)) changed++;
      this.policy[i] = pick;
      if (choose === 'always') this.value[i] = best;
    }
    return changed;
  }

  /** Con la política fija, el valor es un sistema lineal disperso. */
  private evaluatePolicy(late: () => boolean) {
    const n = this.moves.length, start = new Int32Array(n + 1), refs: number[] = [], probs: number[] = [], base = new Float64Array(n), self = new Float64Array(n);
    const row = new Map<number, number>();
    const walk = (ref: number, p: number) => {
      if (ref >= 0) { row.set(ref, (row.get(ref) ?? 0) + p); return; }
      const c = this.chances[~ref];
      if (c.k === 'choose') { let b = c.ref[0]; for (const r of c.ref) if (this.read(r) < this.read(b)) b = r; walk(b, p); return; }
      const odds = c.k === 'mix' ? c.p : offerOdds(c.ref.map((r) => this.read(r)), c.p, c.lord, c.echoes);
      for (let i = 0; i < c.ref.length; i++) if (odds[i] > 0) walk(c.ref[i], p * odds[i]);
    };
    for (let i = 0; i < n; i++) {
      start[i] = refs.length;
      if (this.goal[i]) continue;
      const m = this.moves[i][this.policy[i]];
      if (!m) { base[i] = DEAD; continue; }
      base[i] = this.price(m.a, i);
      row.clear(); walk(m.n, 1);
      for (const [r, p] of row) { if (r === i) self[i] = Math.min(p, 1 - 1e-9); else if (!this.goal[r]) { refs.push(r); probs.push(p); } }
    }
    start[n] = refs.length;
    const R = Int32Array.from(refs), P = Float64Array.from(probs);
    acceleratedFixedPoint(this.value, (x) => {
      for (let i = n - 1; i >= 0; i--) {
        let t = base[i];
        for (let k = start[i]; k < start[i + 1]; k++) t += P[k] * x[R[k]];
        x[i] = Math.min(DEAD, t / (1 - self[i]));
      }
    }, late);
  }

  /** Asegura que esos ítems tienen valor. Repetir la llamada parte de lo ya calculado. */
  solve(items: Item[], budgetMs = 60000): void {
    const seeds = [this.sketch.blank(), ...items.map((x) => this.item.sketch(x))], known = this.moves.length;
    if (this.converged && items.every((x) => this.knows(x))) return;
    this.compile(seeds);
    const n = this.moves.length, begin = performance.now(), late = () => performance.now() - begin > budgetMs;
    this.chanceValue = new Float64Array(this.chances.length);
    const extend = <A extends Float64Array | Int32Array>(old: A, next: A) => { next.set(old); return next; };
    if (n > known) {
      // Los estados viejos no llevan a los nuevos: su valor sigue siendo válido y hacen de meta provisional.
      const solved = this.value;
      this.value = new Float64Array(n).fill(DEAD, known).map((v, i) => (this.goal[i] ? 0 : v));
      this.policy = extend(this.policy, new Int32Array(n).fill(-1));
      this.chanceValue.fill(DEAD);
      for (let i = 0; i < known; i++) this.sweepChances(i, this.luckiest);
      for (let i = 0; i < 60 && this.sweep(this.luckiest, 0.005, 'always', known); i++);
      for (let i = 0; i < known; i++) this.value[i] = solved[i];
    }
    this.converged = false;
    while (!late()) {
      this.evaluatePolicy(late);
      this.rounds++;
      // Los nodos compartidos se refrescan antes, porque su dueño puede ir después en la pasada.
      for (let i = 0; i < n; i++) this.sweepChances(i, this.expected);
      if (!this.sweep(this.expected, 1, 'if-better')) { this.converged = true; break; }
    }
  }

  private find(s: Item) { const k = this.item.sketch(s); return this.ids.get(this.isStuck(k) ? 'stuck' : this.sketch.key(k)); }
  knows(s: Item) { return this.find(s) !== undefined; }
  worth(s: Item): number { const i = this.find(s); return i === undefined ? DEAD : this.value[i]; }
}
