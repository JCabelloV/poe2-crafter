import { Advisor } from './engine/advisor';
import type { Request, Reply } from './client';

let advisor: Advisor;
self.onmessage = ({ data: { id, call } }: MessageEvent<{ id: number; call: Request }>) => {
  const answer = (): Reply => {
    switch (call.k) {
      case 'setup': advisor = new Advisor(call.problem); return null;
      case 'advise': return advisor.advise(call.item);
      case 'play': return advisor.play(call.item, call.limit, call.lucky ? 'lucky' : Math.random);
      case 'judge': return advisor.judge(call.node, call.offered);
    }
  };
  try { self.postMessage({ id, ok: answer() }); } catch (e) { self.postMessage({ id, error: String(e) }); }
};
