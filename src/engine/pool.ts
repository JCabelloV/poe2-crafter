import type { Affix, Choice, ItemClassData, Side, Target } from './types';

export const isMark = (a: Affix) => a.text === 'Mark of the Abyssal Lord';

/** Un sitio del ítem reservado para un objetivo. Los sitios de un mismo grupo son intercambiables. */
export interface Slot { target: number; group: number; side: Side; optional: boolean }
/** Grupo que toca un mod: `ok` si lo cumple; si no, ocupa su sitio sin cumplirlo. */
export type Role = { group: number; ok: boolean } | null;

/** Alternativas que el nivel del ítem permite. */
export const reachable = (data: ItemClassData, ilvl: number, t: Target): Choice[] => t.any.filter((c) => data.mods.some((m) => m.type === c.type && m.level >= c.minLevel && m.level <= ilvl));

export class Pool {
  readonly mods: Affix[];
  readonly roles: Role[];
  readonly slots: Slot[] = [];
  readonly groups: { slots: number[]; choices: Choice[] }[] = [];
  private readonly best = new Map<string, number>();
  private readonly cache = new Map<string, number[]>();

  constructor(data: ItemClassData, readonly ilvl: number, readonly targets: Target[], private readonly floorException: boolean) {
    this.mods = data.mods;
    targets.forEach((t, target) => {
      const choices = reachable(data, ilvl, t), optional = !!t.optional;
      // Si hacen falta todas las alternativas, cada una es un objetivo fijo.
      const groups = choices.length <= t.count ? choices.map((c) => ({ choices: [c], count: 1 })) : [{ choices, count: t.count }];
      for (const g of groups) {
        const slots = Array.from({ length: g.count }, () => this.slots.push({ target, group: this.groups.length, side: g.choices[0].type[0] as Side, optional }) - 1);
        this.groups.push({ slots, choices: g.choices });
      }
    });
    const fams = this.groups.map((g) => new Set(data.mods.filter((m) => m.type === g.choices[0].type).flatMap((m) => m.fams)));
    this.roles = data.mods.map((m) => {
      const group = this.groups.findIndex((g) => g.choices.some((c) => c.type === m.type && m.level >= c.minLevel));
      if (group >= 0) return { group, ok: true };
      // Con alternativas, un tier bajo no bloquea el objetivo: todavía vale otra.
      const clash = this.groups.findIndex((g, i) => g.choices.length === 1 && g.choices[0].type[0] === m.side && m.fams.some((x) => fams[i].has(x)));
      return clash >= 0 ? { group: clash, ok: false } : null;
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
