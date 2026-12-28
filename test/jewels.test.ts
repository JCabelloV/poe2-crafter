import { describe, expect, it } from 'vitest';
import { targetProblems } from '../src/engine/validate';
import type { ItemClassData, Target } from '../src/engine/types';
import { advisor, blank, dice, load } from './helpers';

const ruby: ItemClassData = load('Ruby');
const want = (text: string): Target => { const m = ruby.mods.find((x) => x.text === text)!; return { any: [{ type: m.type, minLevel: m.level }], count: 1 }; };
const suffixes = ['(6-9)% increased Life Regeneration rate', '(12-18)% increased Critical Damage Bonus', 'Gain 1 Rage on Melee Hit'].map(want);
const armour = want('(12-18)% increased Armour');

describe('joyas', () => {
  it('admiten dos mods por lado y se craftean hasta el final', () => {
    const a = advisor(ruby, [armour, suffixes[0], suffixes[1]]), route = a.play(blank, 3000, dice(8));
    expect(a.done(route.at(-1)!.after)).toBe(true);
    for (const { after } of route) for (const side of ['P', 'S'] as const) expect(after.mods.filter((m) => ruby.mods[m.m].side === side).length).toBeLessThanOrEqual(2 + after.mods.filter((m) => ruby.mods[m.m].room === side).length);
  }, 60000);
  it('tres sufijos solo caben con el mod que abre hueco', () => {
    expect(targetProblems(ruby, 82, suffixes).join()).toContain('admite 2');
    const room = want('+1 Suffix Modifier allowed');
    expect(targetProblems(ruby, 82, [room, ...suffixes])).toEqual([]);
    const a = advisor(ruby, [room, ...suffixes]), end = a.play(blank, 5000, dice(2)).at(-1)!.after;
    expect(a.done(end)).toBe(true);
    expect(end.mods.filter((m) => ruby.mods[m.m].side === 'S')).toHaveLength(3);
  }, 60000);
  it('usan huesos y marcas de joya, no los de otras clases', () => {
    const uses = advisor(ruby, [armour]).solver.actions.flatMap((x) => x.uses);
    expect(uses).toContain('Preserved Cranium');
    expect(uses).toContain('Raw Bloodstone');
    expect(uses.some((u) => /Rib|Jawbone|Collarbone|Hide|Iron|Gold/.test(u))).toBe(false);
    expect(advisor(ruby, [armour]).solver.actions.some((x) => /Liquid/.test(x.uses[0]) && x.uses.some((u) => /Crystallisation/.test(u)))).toBe(false);
  });
});
