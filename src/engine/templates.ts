import type { ItemClassData, Target } from './types';

/** Un ítem de partida sacado de builds de la comunidad. Los mods van por su texto, que no cambia al regenerar los datos. */
export interface Template {
  id: string;
  name: string;
  build: string;
  slot: string;
  /** Nombre exacto de la base. */
  base: string;
  ilvl: number;
  /** Con qué frecuencia se usa, ya redactado. */
  usage: string;
  /** `texts`: el tier mínimo de cada alternativa. */
  targets: { texts: string[]; count: number; optional: boolean }[];
}

/** Objetivos de una plantilla. Lanza un error si un mod ya no existe. */
export function templateTargets(data: ItemClassData, t: Template): Target[] {
  return t.targets.map(({ texts, count, optional }) => ({
    any: texts.map((text) => {
      const m = data.mods.find((x) => x.text === text && !x.only) ?? data.mods.find((x) => x.text === text);
      if (!m) throw new Error(`${t.id}: no existe el mod «${text}» en ${t.base}`);
      return { type: m.type, minLevel: m.level };
    }),
    count,
    ...(optional && { optional: true }),
  }));
}
