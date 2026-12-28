import type { Action, Addition, Item, Problem } from './types';
import { expand, restOf, type Dist, type Next } from './world';
import { DEAD, offerOdds, Solver } from './solver';

/** Un resultado posible, agrupado por lo que cambia en los objetivos. */
export interface Outcome { p: number; gained: number[]; lost: number[]; example: Item }
export interface Suggestion {
  action: Action;
  /** Mods que hay que elegir a mano (índices en `item.mods`). */
  picks?: number[];
  hit: number;
  loss: number;
  /** Probabilidad de que el ítem ya no pueda llegar al objetivo, por un mod permanente. */
  ruin: number;
  outcomes: Outcome[];
  /** Solo para comparar jugadas entre sí. */
  worth: number;
}
export interface Advice {
  /** Con `done` puede haber `best`: la jugada para seguir buscando opcionales. */
  status: 'done' | 'impossible' | 'go';
  best?: Suggestion;
  others: Suggestion[];
  /** Jugada siguiente en el resultado más probable que no completa ningún objetivo. */
  recovery?: { example: Item; next: Suggestion };
  exact: boolean;
}
/** `failed`: crafteos que acabaron sin salida. `uses`: cuántas unidades de cada currency gasta un crafteo de media. */
export interface Estimate { mean: number; runs: number; failed: number; uses: Record<string, number> }
export interface RouteStep { action: Action; picks?: number[]; before: Item; after: Item; p: number }

/** Pasos tras los que un crafteo simulado se da por perdido. */
const LONGEST = 5000;

export class Advisor {
  readonly solver: Solver;
  private readonly ranked = new Map<string, Suggestion[]>();
  /** Valor corregido de los ítems donde el plan resultó demasiado optimista. */
  private readonly lifted = new Map<string, number>();
  private readonly seen = new Map<string, number>();
  constructor(readonly problem: Problem) { this.solver = new Solver(problem); }

  /** Lo que el plan ve del ítem, más qué alternativas tiene puestas o bloqueadas. */
  private sign(item: Item): string {
    const { sketch, item: w, pool } = this.solver;
    return `${sketch.key(w.sketch(item))}#${item.mods.map((m) => (pool.blocks[m.m] ? `${pool.blocks[m.m]}${!!pool.roles[m.m]?.ok}` : '')).sort().join()}`;
  }
  private worth(item: Item): number { const plan = this.solver.worth(item); return this.lifted.size ? Math.max(plan, this.lifted.get(this.sign(item)) ?? 0) : plan; }
  /**
   * El plan reparte la probabilidad entre alternativas sin saber cuáles están ya puestas, y puede creer que falta menos de lo que falta.
   * Si se vuelve varias veces al mismo punto, su valor sube hasta el de la mejor jugada real. Así ningún consejo da vueltas sin fin.
   */
  private visit(item: Item, seen: Map<string, number>): Suggestion | undefined {
    const [best] = this.rank(item);
    if (!best) return;
    const key = this.sign(item), n = (seen.get(key) ?? 0) + 1;
    seen.set(key, n);
    // Cuantas más vueltas, menor es el desajuste que se corrige: corregir obliga a recalcular los consejos guardados.
    if (n < 3 || best.worth <= this.worth(item) * (1 + 0.5 / n) + 1e-6) return best;
    this.lifted.set(key, best.worth);
    this.ranked.clear();
    return this.rank(item)[0];
  }

  /** Terminado, o con lo imprescindible y sin que compense buscar los opcionales. */
  done(item: Item) {
    const k = this.solver.item.sketch(item);
    if (this.solver.isGoal(k)) return true;
    if (!this.solver.isEnough(k)) return false;
    const best = this.rank(item)[0];
    return !best || this.solver.settle(k) <= best.worth;
  }

  private achieved(item: Item): boolean[] { return this.solver.item.sketch(item).st.map((x) => x === 1); }

  /** Desarrolla todos los resultados. Donde hay que elegir, elige lo mejor. */
  private results(n: Next<Item>, scale = 1): { d: Dist<Item>; picks?: number[] } {
    const w = this.solver.item;
    switch (n.k) {
      case 'state': return { d: [[scale, n.s]] };
      case 'mix': return { d: n.parts.flatMap(([p, x]) => this.results(x, p * scale).d) };
      case 'add': {
        const d = w.adds(n.s, n.add);
        if (!d.length) return { d: [[scale, n.s]] };
        return { d: (restOf(n.add) ? this.several(n) : this.alike(d)).map(([p, s]) => [p * scale, s]) };
      }
      case 'choose': {
        // Marcar una basura u otra del mismo lado da lo mismo para el plan: se mira una de cada.
        const kinds = new Map(n.options.map((o) => [o.next.k === 'add' ? `${this.solver.sketch.key(w.sketch(o.next.s))}|${JSON.stringify(o.next.add)}` : `${o.mods}`, o]));
        const all = [...kinds.values()].map((o) => ({ picks: o.mods, d: this.results(o.next, scale).d }));
        return all.reduce((a, b) => (this.mean(b.d) < this.mean(a.d) ? b : a));
      }
      case 'reveal': {
        const d = this.alike(w.offers(n.s, n.side, n.floor));
        if (!d.length) return { d: [[scale, n.s]] };
        const lord = n.lord ? new Map(this.alike(w.offers(n.s, n.side, n.floor, n.lord)).map(([p, s]) => [this.part(s), p])) : null;
        const odds = offerOdds(d.map(([, s]) => this.worth(s)), d.map(([p]) => p), lord?.size ? d.map(([, s]) => lord.get(this.part(s)) ?? 0) : null, n.echoes);
        return { d: d.map(([, s], i): [number, Item] => [odds[i] * scale, s]).filter(([p]) => p > 0) };
      }
    }
  }
  /** Papel del último mod que ha entrado: el plan no distingue dos mods con el mismo. */
  private part(s: Item): string {
    const { m } = s.mods.at(-1)!, role = this.solver.pool.roles[m], a = this.solver.pool.mods[m];
    return role ? `${role.group}${role.ok}` : `${a.side}${a.room ?? ''}`;
  }
  /** Junta los resultados que solo cambian en qué basura ha entrado. Se queda como ejemplo el más probable. */
  private alike(d: Dist<Item>): Dist<Item> {
    const by = new Map<string, { p: number; top: number; s: Item }>();
    for (const [p, s] of d) {
      const key = this.part(s), old = by.get(key);
      if (!old) by.set(key, { p, top: p, s });
      else { old.p += p; if (p > old.top) { old.top = p; old.s = s; } }
    }
    return [...by.values()].map(({ p, s }) => [p, s]);
  }
  /** Varios mods seguidos dan demasiadas combinaciones: tras cada uno se juntan los ítems que el plan ve iguales. */
  private several(n: Extract<Next<Item>, { k: 'add' }>): Dist<Item> {
    const w = this.solver.item;
    let layer: Dist<Item> = [[1, n.s]];
    for (let add: Addition | null = n.add; add; add = restOf(add)) {
      const by = new Map<string, { p: number; top: number; s: Item }>();
      for (const [q, from] of layer) {
        const d = w.adds(from, add);
        for (const [p, s] of d.length ? this.alike(d) : ([[1, from]] as Dist<Item>)) {
          const key = this.solver.sketch.key(w.sketch(s)), old = by.get(key), x = p * q;
          if (!old) by.set(key, { p: x, top: x, s });
          else { old.p += x; if (x > old.top) { old.top = x; old.s = s; } }
        }
      }
      layer = [...by.values()].map(({ p, s }) => [p, s]);
    }
    return layer;
  }
  /** Tira los dados de una jugada, mod a mod. */
  private toss(n: Next<Item>, random: () => number): { p: number; s: Item; picks?: number[] } {
    switch (n.k) {
      case 'state': return { p: 1, s: n.s };
      case 'mix': {
        let r = random();
        const [p, x] = n.parts.find(([q]) => (r -= q) <= 0) ?? n.parts.at(-1)!, t = this.toss(x, random);
        return { p: p * t.p, s: t.s };
      }
      case 'choose': {
        const { picks } = this.results(n), o = n.options.find((x) => x.mods === picks)!;
        return { ...this.toss(o.next, random), picks };
      }
      case 'add': {
        let p = 1, { s } = n;
        for (let add: Addition | null = n.add; add; add = restOf(add)) {
          const d = this.solver.item.adds(s, add);
          if (d.length) { const [q, x] = draw(d, random()); p *= q; s = x; }
        }
        return { p, s };
      }
      case 'reveal': {
        // Se sortea el papel del mod elegido y después cuál de los que lo cumplen.
        const [p, x] = draw(this.results(n).d, random()), kind = this.part(x);
        const same = this.solver.item.offers(n.s, n.side, n.floor).filter(([, s]) => this.part(s) === kind), total = same.reduce((t, [q]) => t + q, 0);
        const [q, s] = draw(same, random() * total);
        return { p: (p * q) / total, s };
      }
    }
  }
  /**
   * Coste esperado de una jugada, contando que se repite mientras el plan vea el mismo estado.
   * Sin esto, cambiar una basura por otra parece un avance y el consejo entra en bucle.
   */
  private retry(cost: number, d: Dist<Item>, here: string): number {
    let same = 0, rest = 0;
    for (const [p, s] of d) if (this.solver.sketch.key(this.solver.item.sketch(s)) === here) same += p; else rest += p * this.worth(s);
    return same > 1 - 1e-9 ? DEAD : Math.min(DEAD, (cost + rest) / (1 - same));
  }
  private mean(d: Dist<Item>) { return d.reduce((t, [p, s]) => t + p * this.worth(s), 0); }

  /** Pone valor a todo lo que puede salir de este ítem, por si el resumen no lo había visto. */
  private learn(item: Item) {
    this.solver.solve([item]);
    const unknown: Item[] = [];
    for (const a of this.solver.actions) {
      const n = expand(this.solver.item, a, item);
      if (n) for (const [, s] of this.results(n).d) if (!this.solver.knows(s)) unknown.push(s);
    }
    if (unknown.length) this.solver.solve(unknown);
  }

  rank(item: Item): Suggestion[] {
    // Sin ordenar los mods: `pick` apunta a su posición en el ítem.
    const key = JSON.stringify(item), known = this.ranked.get(key);
    if (known) return known;
    if (this.ranked.size > 5000) this.ranked.clear();
    const list = this.analyse(item);
    if (this.solver.converged) this.ranked.set(key, list);
    return list;
  }

  private analyse(item: Item): Suggestion[] {
    this.learn(item);
    const here = this.solver.sketch.key(this.solver.item.sketch(item)), now = this.achieved(item), list: Suggestion[] = [];
    this.solver.actions.forEach((action, i) => {
      const n = expand(this.solver.item, action, item);
      if (!n) return;
      const { d, picks } = this.results(n), groups = new Map<string, Outcome & { top: number }>();
      let hit = 0, loss = 0, ruin = 0;
      for (const [p, s] of d) {
        const then = this.achieved(s);
        const gained = then.flatMap((x, t) => (x && !now[t] ? [t] : [])), lost = now.flatMap((x, t) => (x && !then[t] ? [t] : []));
        if (gained.length) hit += p;
        if (lost.length) loss += p;
        if (this.solver.isStuck(this.solver.item.sketch(s))) ruin += p;
        const key = `${gained}|${lost}`, g = groups.get(key);
        if (!g) groups.set(key, { p, gained, lost, example: s, top: p });
        else { g.p += p; if (p > g.top) { g.top = p; g.example = s; } }
      }
      const outcomes = [...groups.values()].sort((a, b) => b.p - a.p).map(({ top: _, ...o }) => o);
      list.push({ action, picks, hit, loss, ruin, outcomes, worth: this.retry(this.solver.cost[i], d, here) });
    });
    return list.sort((a, b) => a.worth - b.worth);
  }

  advise(item: Item): Advice {
    const sketch = this.solver.item.sketch(item);
    if (this.solver.isGoal(sketch)) return { status: 'done', others: [], exact: true };
    this.visit(item, this.seen);
    const [best, ...rest] = this.rank(item);
    if (!best || best.worth >= DEAD * 0.99) return { status: this.solver.isEnough(sketch) ? 'done' : 'impossible', others: [], exact: true };
    const miss = best.outcomes.filter((o) => !o.gained.length || o.lost.length)[0];
    const next = miss && !this.done(miss.example) ? this.rank(miss.example)[0] : undefined;
    const family = (s: Suggestion) => s.action.uses[0].replace(/^(Greater|Perfect|Preserved|Ancient) /, '');
    const kinds = new Set([family(best)]), others: Suggestion[] = [];
    for (const s of rest) if (others.length < 3 && s.worth < DEAD * 0.99 && !kinds.has(family(s))) { kinds.add(family(s)); others.push(s); }
    return { status: this.done(item) ? 'done' : 'go', best, others, recovery: next && { example: miss.example, next }, exact: this.solver.converged };
  }

  /**
   * Media de pasos jugando sobre el ítem real. Se detiene tras cada paso para no bloquear a quien la llama.
   * Divide todos los pasos dados entre los crafteos cerrados: contar solo los cerrados favorecería a los cortos.
   */
  *estimate(item: Item, random: () => number): Generator<Estimate> {
    let steps = 0, done = 0, failed = 0;
    const spent: Record<string, number> = {};
    for (;;) {
      const seen = new Map<string, number>();
      for (let s = item, own = 0; ; own++) {
        if (this.done(s)) { done++; break; }
        const best = this.visit(s, seen);
        if (!best || best.worth >= DEAD * 0.99 || own >= LONGEST) { failed++; break; }
        s = this.toss(expand(this.solver.item, best.action, s)!, random).s;
        steps++;
        for (const u of best.action.uses) spent[u] = (spent[u] ?? 0) + 1;
        const runs = Math.max(1, done + failed);
        yield { mean: steps / runs, runs: done + failed, failed, get uses() { return Object.fromEntries(Object.entries(spent).map(([u, n]) => [u, n / runs])); } };
      }
    }
  }

  /** Un crafteo completo. `lucky` toma siempre el mejor resultado razonable; si no, tira los dados. */
  play(item: Item, limit: number, random: (() => number) | 'lucky'): RouteStep[] {
    const route: RouteStep[] = [], seen = new Map<string, number>();
    for (let s = item; route.length < limit && !this.done(s); ) {
      const best = this.visit(s, seen);
      if (!best || best.worth >= DEAD * 0.99) break;
      const n = expand(this.solver.item, best.action, s)!;
      let p: number, after: Item, { picks } = best;
      if (random === 'lucky') [p, after] = this.favourable(best, this.results(n).d);
      else ({ p, s: after, picks } = this.toss(n, random));
      route.push({ action: best.action, picks, before: s, after, p });
      s = after;
    }
    return route;
  }
  private favourable(best: Suggestion, d: Dist<Item>): [number, Item] {
    const good = best.outcomes.filter((o) => o.gained.length && !o.lost.length);
    if (good.length) return [best.hit, good[0].example];
    const top = d.reduce((a, b) => (this.worth(b[1]) < this.worth(a[1]) ? b : a));
    const same = d.filter(([, s]) => this.worth(s) <= this.worth(top[1]) * 1.001);
    return [same.reduce((t, [p]) => t + p, 0), top[1]];
  }

  /** Pozo de las Almas: cuál de los mods ofrecidos conviene, o si compensa repetir. */
  judge(n: Extract<Next<Item>, { k: 'reveal' }>, offered: number[]): { best: number; reroll: boolean } {
    const items = offered.map((m): Item => ({ ...n.s, mods: [...n.s.mods, { m, des: true }] }));
    this.solver.solve(items);
    const values = items.map((s) => this.worth(s)), best = values.indexOf(Math.min(...values));
    return { best: offered[best], reroll: n.echoes && this.mean(this.results({ ...n, echoes: false }).d) < values[best] };
  }
}

function draw(d: Dist<Item>, r: number): [number, Item] {
  for (const x of d) { r -= x[0]; if (r <= 0) return x; }
  return d.at(-1)!;
}

