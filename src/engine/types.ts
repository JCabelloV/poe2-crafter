export type Side = 'P' | 'S';
export type Rarity = 0 | 1 | 2;

export interface Affix {
  id: string;
  side: Side;
  name: string;
  text: string;
  /** Mismo valor para todos los tiers de un mismo mod. */
  type: string;
  /** Dos mods que comparten familia no pueden convivir. */
  fams: string[];
  level: number;
  w: number;
  /** El peso no está medido en esta clase. */
  est?: boolean;
  tags: string[];
  /** Solo sale al profanar; indica el señor del Abismo. */
  des?: string;
  /** Solo lo da una essence o alloy. */
  only?: boolean;
  /** Mod Bloodforged: solo lo da este Bloodvial. */
  blood?: string;
  /** Permite un mod más en ese lado. */
  room?: Side;
}

export interface Essence { name: string; mod: number; onRare: boolean; level: number; /** El mod queda fracturado. */ frac?: boolean; /** Líquido de joya: los omens de Crystallisation no le afectan. */ liquid?: boolean }
export interface ItemClassData { cls: string; /** Mods por lado en un Raro; 3 si no se indica. */ limit?: number; /** Mods de más o de menos que permite la base en cada lado. */ shift?: Record<Side, number>; /** Mods crafteados que caben; 1 si no se indica. */ crafts?: number; mods: Affix[]; essences: Essence[] }
export interface ItemMod { m: number; frac?: boolean; des?: boolean; craft?: boolean }
export interface Item { rarity: Rarity; mods: ItemMod[] }
export interface Choice { type: string; minLevel: number }
/** Un objetivo: `count` mods distintos entre los de `any`, todos del mismo lado. */
export interface Target { any: Choice[]; count: number; optional?: boolean }

export type RuneName = 'Astrid’s Creativity' | 'Serle’s Triumph';
export type Mode = 'saver' | 'fast';
export interface Options {
  mode: Mode;
  /** Un mod sin tier sobre el nivel mínimo todavía puede salir con su mejor tier (texto del juego). */
  floorException: boolean;
  allowRestart: boolean;
  /** Runas puestas en el ítem que cambian sus reglas. */
  runes?: RuneName[];
}

export interface Problem {
  data: ItemClassData;
  ilvl: number;
  targets: Target[];
  options: Options;
  scarcity: Record<string, number>;
}

/** Qué mod se quita. Sin `side` ni `pick`, cualquiera al azar. */
export interface Removal { side?: Side; lowest?: boolean; onlyDesecrated?: boolean }
export interface Addition {
  floor: number; side?: Side; count?: number; frac?: boolean; blood?: string;
  /** Tag que favorece Omen of Catalysing Exaltation. */
  boost?: string;
  /** Lo que se añade después, en la misma jugada. */
  then?: Addition;
}

/** Una jugada: una currency con sus omens. Declarativa para que el solver y el ítem real usen la misma regla. */
export interface Action {
  id: string;
  uses: string[];
  from: Rarity;
  to: Rarity;
  effect:
    | { kind: 'add'; add: Addition }
    | { kind: 'remove'; remove: Removal }
    | { kind: 'swap'; remove: Removal; add: Addition }
    | { kind: 'essence'; mod: number; remove?: Removal; mark?: boolean; frac?: boolean }
    | { kind: 'bone'; floor: number; side?: Side; lord?: string; echoes: boolean }
    | { kind: 'fracture' }
    | { kind: 'forge'; floor: number; /** Forgemarks, sin contar la del Bloodvial. */ marks: number; blood?: string }
    | { kind: 'flux'; element: string; from: string[] }
    /** Sustituye todos los mods por `count` nuevos. */
    | { kind: 'remake'; count: number }
    | { kind: 'restart' };
}
