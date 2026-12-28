import type { Advice, Estimate, RouteStep } from './engine/advisor';
import type { Item, Problem } from './engine/types';
import type { Next } from './engine/world';

export type Reveal = Extract<Next<Item>, { k: 'reveal' }>;
export type Request =
  | { k: 'setup'; problem: Problem }
  | { k: 'advise'; item: Item }
  | { k: 'play'; item: Item; limit: number; lucky: boolean }
  | { k: 'estimate'; item: Item }
  | { k: 'judge'; node: Reveal; offered: number[] };
export type Reply = Advice | RouteStep[] | { best: number; reroll: boolean } | null;

/** Un worker por problema. `close` cancela lo que esté calculando. */
export class Client {
  private readonly worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' });
  private readonly waiting = new Map<number, { ok: (r: never) => void; no: (e: Error) => void }>();
  private next = 0;
  private onEstimate: (e: Estimate, final: boolean) => void = () => undefined;
  constructor(problem: Problem) {
    this.worker.onmessage = ({ data }) => {
      if (data.estimate) { this.onEstimate(data.estimate, data.final); return; }
      const w = this.waiting.get(data.id)!;
      this.waiting.delete(data.id);
      if (data.error) w.no(new Error(data.error)); else w.ok(data.ok as never);
    };
    this.worker.onerror = (e) => { for (const w of this.waiting.values()) w.no(new Error(e.message)); this.waiting.clear(); };
    this.call({ k: 'setup', problem }).catch(() => undefined);
  }
  private call<T extends Reply>(call: Request): Promise<T> {
    const id = this.next++;
    return new Promise<T>((ok, no) => { this.waiting.set(id, { ok: ok as (r: never) => void, no }); this.worker.postMessage({ id, call }); });
  }
  advise(item: Item) { this.onEstimate = () => undefined; return this.call<Advice>({ k: 'advise', item }); }
  play(item: Item, limit: number, lucky: boolean) { return this.call<RouteStep[]>({ k: 'play', item, limit, lucky }); }
  judge(node: Reveal, offered: number[]) { return this.call<{ best: number; reroll: boolean }>({ k: 'judge', node, offered }); }
  /** Va afinando la media de pasos en segundo plano. Pedir otro consejo la detiene. */
  estimate(item: Item, listener: (e: Estimate, final: boolean) => void) { this.onEstimate = listener; void this.call({ k: 'estimate', item }); }
  close() { this.worker.terminate(); }
}
