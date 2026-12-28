import { Advisor } from './engine/advisor';
import type { Item } from './engine/types';
import type { Request, Reply } from './client';

let advisor: Advisor;
let current = 0;

const RUNS = 150, BUDGET = 20000, SLICE = 40;
/** Simula a ratos cortos para que las demás peticiones no esperen. */
function estimate(item: Item) {
  const token = ++current, walk = advisor.estimate(item, Math.random), begin = performance.now();
  let told = 0;
  const slice = () => {
    if (token !== current) return;
    const start = performance.now();
    let e = walk.next().value;
    while (e.runs < RUNS && performance.now() - start < SLICE) e = walk.next().value;
    const final = e.runs >= RUNS || performance.now() - begin > BUDGET;
    if (final || performance.now() - told > 400) { told = performance.now(); self.postMessage({ estimate: { ...e }, final }); }
    if (!final) setTimeout(slice);
  };
  setTimeout(slice);
}
self.onmessage = ({ data: { id, call } }: MessageEvent<{ id: number; call: Request }>) => {
  const answer = (): Reply => {
    switch (call.k) {
      case 'setup': advisor = new Advisor(call.problem); return null;
      case 'estimate': estimate(call.item); return null;
      case 'advise': current++; return advisor.advise(call.item);
      case 'play': return advisor.play(call.item, call.limit, call.lucky ? 'lucky' : Math.random);
      case 'judge': return advisor.judge(call.node, call.offered);
    }
  };
  try { self.postMessage({ id, ok: answer() }); } catch (e) { self.postMessage({ id, error: String(e) }); }
};
