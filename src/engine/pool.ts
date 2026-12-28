import type { Affix, ItemClassData, Side, Target } from './types';

export const isMark = (a: Affix) => a.text === 'Mark of the Abyssal Lord';

/** Índice del objetivo que toca un mod: `ok` si lo cumple, `low` si ocupa su sitio sin cumplirlo. */
export type Role = { target: number; ok: boolean } | null;

export class Pool {
  readonly mods: Affix[];
  readonly roles: Role[];
  readonly sides: Side[];
  private readonly best = new Map<string, number>();
  private readonly cache = new Map<string, number[]>();

  constructor(data: ItemClassData, readonly ilvl: number, readonly targets: Target[], private readonly floorException: boolean) {
    this.mods = data.mods;
    this.sides = targets.map((t) => t.type[0] as Side);
    const fams = targets.map((t) => new Set(data.mods.filter((m) => m.type === t.type).flatMap((m) => m.fams)));
    this.roles = data.mods.map((m) => {
      const exact = targets.findIndex((t) => t.type === m.type);
      if (exact >= 0) return { target: exact, ok: m.level >= targets[exact].minLevel };
      const clash = fams.findIndex((f, i) => this.sides[i] === m.side && m.fams.some((x) => f.has(x)));
      return clash >= 0 ? { target: clash, ok: false } : null;
    });
    for (const m of data.mods) if (!m.only && !m.des && !m.blood && m.level <= ilvl) this.best.set(m.type, Math.max(this.best.get(m.type) ?? 0, m.level));
  }

  /** Mods que un orbe con ese nivel mínimo puede añadir a un ítem vacío. */
  rollable(floor: number, desecrating = false, blood?: string): number[] {
    const key = `${floor}|${desecrating}|${blood}`;
    let out = this.cache.get(key);
    if (!out) {
      out = [];
      this.mods.forEach((m, i) => {
        if (m.only || m.level > this.ilvl) return;
        if (m.blood || blood) { if (blood && m.blood === blood) out!.push(i); return; }
        if (m.des) { if (desecrating) out!.push(i); return; }
        const best = this.best.get(m.type)!;
        if (m.level >= floor || (this.floorException && best < floor && m.level === best)) out!.push(i);
      });
      this.cache.set(key, out);
    }
    return out;
  }
}
