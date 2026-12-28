import { describe, expect, it } from 'vitest';
import { expand } from '../src/engine/world';
import { explain, instructions } from '../src/engine/explain';
import { targetProblems } from '../src/engine/validate';
import type { Item, Target } from '../src/engine/types';
import { advisor, COLD, dice, ES, FIRE, goal, LIFE, rare, robe } from './helpers';

const blood = robe.mods.flatMap((m, i) => (m.blood ? [i] : []));
const target: Target = { any: [{ type: robe.mods[blood[0]].type, minLevel: 65 }], count: 1 };

describe('Bloodvials', () => {
  const a = advisor(robe, [goal(robe, ES), target]), w = a.solver.item;
  const vial = a.solver.actions.find((x) => x.uses[0] === 'Bloodvial of Eldra')!;
  const next = (item: Item) => expand(w, vial, item);

  it('solo marca sufijos y da un mod Bloodforged fracturado', () => {
    const item = rare(robe, ES, LIFE, FIRE, COLD), n = next(item);
    if (n?.k !== 'choose') throw new Error('debe dejar elegir el sufijo');
    expect(n.options.map((o) => robe.mods[item.mods[o.mods[0]].m].side)).toEqual(['S', 'S']);
    const add = n.options[0].next;
    if (add.k !== 'add') throw new Error('debe añadir un mod');
    const results = w.adds(add.s, add.add);
    expect(results.map(([, s]) => s.mods.at(-1)!.m).sort()).toEqual([...blood].sort());
    expect(results.every(([, s]) => s.mods.at(-1)!.frac)).toBe(true);
  });
  it('no se usa en un ítem que ya tiene un mod fracturado', () => {
    const item = rare(robe, ES, FIRE);
    item.mods[0].frac = true;
    expect(next(item)).toBeNull();
  });
  it('ningún otro orbe da mods Bloodforged', () => {
    for (const desecrating of [false, true]) expect(w.candidates({ rarity: 2, mods: [] }, ['P', 'S'], 0, desecrating).some(([, m]) => robe.mods[m].blood)).toBe(false);
  });
  it('si sale el mod equivocado recomienda otra base', () => {
    const item = rare(robe, ES);
    item.mods.push({ m: blood[1], frac: true });
    const best = a.advise(item).best!;
    expect(best.action.effect.kind).toBe('restart');
    expect(explain(w, best, item)).toContain('es permanente');
  });
  it('avisa de cuánto riesgo hay de dejar el ítem inservible', () => {
    const s = a.rank(rare(robe, ES, FIRE)).find((x) => x.action === vial)!;
    expect(s.hit).toBeCloseTo(1 / blood.length);
    expect(s.ruin).toBeCloseTo(1 - 1 / blood.length);
  });
  it('sin otra base, el contador reconoce los crafteos sin salida', () => {
    const only = advisor(robe, [target], { allowRestart: false });
    let last = { mean: 0, runs: 0, failed: 0 };
    for (const e of only.estimate(rare(robe, FIRE), dice(9))) { last = e; if (e.runs >= 60) break; }
    expect(last.failed / last.runs).toBeGreaterThan(0.6);
    expect(last.failed).toBeLessThan(last.runs);
  });
  it('un crafteo completo consigue el mod y pasa por el vial', () => {
    const route = a.play({ rarity: 0, mods: [] }, 3000, dice(3)), used = route.filter((s) => s.action === vial);
    expect(a.done(route.at(-1)!.after)).toBe(true);
    expect(used.length).toBeGreaterThan(0);
    const s = used[0];
    expect(instructions(w, vial, s.before, s.picks).map((x) => x.do).join(' ')).toContain('Reforging Bench');
    expect(explain(w, a.rank(s.before)[0], s.before)).toContain('un intento por ítem');
  });
  it('avisa si pides dos o si el nivel de ítem no llega', () => {
    const other = { any: [{ type: robe.mods[blood[1]].type, minLevel: 65 }], count: 1 };
    expect(targetProblems(robe, 82, [target, other]).join()).toContain('Bloodforged');
    expect(targetProblems(robe, 60, [target]).join()).toContain('nivel de ítem 65');
  });
});

