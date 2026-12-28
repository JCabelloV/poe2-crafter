import type { Action, Options, Problem, Side } from './types';
import { isMark } from './pool';

const SIDES: { side: Side; word: string }[] = [{ side: 'P', word: 'Sinistral' }, { side: 'S', word: 'Dextral' }];
const FLOOR_ORB = (name: string, greater: number, perfect: number): [string, number][] => [[name, 0], [`Greater ${name}`, greater], [`Perfect ${name}`, perfect]];
const LORDS: [string, string][] = [['Ulaman', 'Omen of the Sovereign'], ['Amanamu', 'Omen of the Liege'], ['Kurgal', 'Omen of the Blackblooded']];
const JEWELLERY = ['Ring', 'Amulet', 'Belt'];
const ARMOUR = ['Body Armour', 'Helmet', 'Gloves', 'Boots', 'Focus', 'Buckler', 'Targe', 'CrestShield', 'TowerShield'];

/** Tipo de mod que favorece la calidad de cada catalizador. */
const CATALYSTS: [string, string][] = [['Flesh', 'life'], ['Neural', 'mana'], ['Carapace', 'defences'], ["Uul-Netol's", 'physical'], ["Xoph's", 'fire'], ["Tul's", 'cold'], ["Esh's", 'lightning'], ["Chayula's", 'chaos'], ['Reaver', 'attack'], ['Sibilant', 'caster'], ['Skittering', 'speed'], ['Adaptive', 'attribute'], ['Necrotic', 'minion']];

export const NEW_BASE = 'Base nueva';

const materials = (cls: string) =>
  cls === 'Jewel' ? { bone: 'Cranium', marks: ['Raw Bloodstone'] } :
  JEWELLERY.includes(cls)
    ? { bone: 'Collarbone', marks: cls === 'Belt' ? ['Scarlet Hide', 'Incurable Hide', 'Undying Hide'] : ['Vermilion Gold', 'Auric Gold', 'Eternal Gold'] }
    : ARMOUR.includes(cls)
      ? { bone: 'Rib', marks: ['Scarlet Hide', 'Incurable Hide', 'Undying Hide'] }
      : { bone: 'Jawbone', marks: ['Crimson Iron', 'Sanguine Iron', 'Sovereign Iron'] };

export function buildActions({ data, ilvl, targets, options, scarcity }: Problem): Action[] {
  const out: Action[] = [], highest = Math.max(...data.mods.map((m) => m.level));
  const push = (a: Omit<Action, 'id'>) => {
    const known = a.uses.every((u) => u === NEW_BASE || scarcity[u] !== undefined);
    const e = a.effect;
    const floor = e.kind === 'add' || e.kind === 'swap' ? e.add.floor : e.kind === 'bone' ? e.floor : e.kind === 'forge' ? (e.blood ? 65 : e.floor) : 0;
    // Un orbe con nivel mínimo no aporta nada si ningún mod llega a él.
    if (known && floor <= ilvl && (!floor || floor <= highest)) out.push({ ...a, id: `${a.from}:${a.uses.join('+')}` });
  };

  for (const [orb, floor] of FLOOR_ORB('Orb of Transmutation', 44, 70)) push({ uses: [orb], from: 0, to: 1, effect: { kind: 'add', add: { floor } } });
  for (const [orb, floor] of FLOOR_ORB('Orb of Augmentation', 44, 70)) push({ uses: [orb], from: 1, to: 1, effect: { kind: 'add', add: { floor } } });
  for (const [orb, floor] of FLOOR_ORB('Regal Orb', 35, 50)) push({ uses: [orb], from: 1, to: 2, effect: { kind: 'add', add: { floor } } });
  for (const from of [0, 1] as const) push({ uses: ['Orb of Alchemy'], from, to: 2, effect: { kind: 'remake', count: 4 } });
  push({ uses: ['Orb of Annulment'], from: 1, to: 1, effect: { kind: 'remove', remove: {} } });

  for (const [orb, floor] of FLOOR_ORB('Exalted Orb', 35, 50)) {
    push({ uses: [orb], from: 2, to: 2, effect: { kind: 'add', add: { floor } } });
    push({ uses: [orb, 'Omen of Greater Exaltation'], from: 2, to: 2, effect: { kind: 'add', add: { floor, count: 2 } } });
    for (const { side, word } of SIDES) {
      push({ uses: [orb, `Omen of ${word} Exaltation`], from: 2, to: 2, effect: { kind: 'add', add: { floor, side } } });
      push({ uses: [orb, `Omen of ${word} Exaltation`, 'Omen of Greater Exaltation'], from: 2, to: 2, effect: { kind: 'add', add: { floor, side, count: 2 } } });
    }
  }
  for (const [orb, floor] of FLOOR_ORB('Chaos Orb', 35, 50)) {
    push({ uses: [orb], from: 2, to: 2, effect: { kind: 'swap', remove: {}, add: { floor } } });
    push({ uses: [orb, 'Omen of Whittling'], from: 2, to: 2, effect: { kind: 'swap', remove: { lowest: true }, add: { floor } } });
    for (const { side, word } of SIDES) {
      push({ uses: [orb, `Omen of ${word} Erasure`], from: 2, to: 2, effect: { kind: 'swap', remove: { side }, add: { floor } } });
      push({ uses: [orb, `Omen of ${word} Erasure`, 'Omen of Whittling'], from: 2, to: 2, effect: { kind: 'swap', remove: { side, lowest: true }, add: { floor } } });
    }
  }
  push({ uses: ['Orb of Annulment'], from: 2, to: 2, effect: { kind: 'remove', remove: {} } });
  for (const { side, word } of SIDES) push({ uses: ['Orb of Annulment', `Omen of ${word} Annulment`], from: 2, to: 2, effect: { kind: 'remove', remove: { side } } });
  push({ uses: ['Orb of Annulment', 'Omen of Light'], from: 2, to: 2, effect: { kind: 'remove', remove: { onlyDesecrated: true } } });

  const choices = targets.flatMap((t) => t.any);
  const wanted = (i: number) => choices.some((t) => t.type === data.mods[i].type && data.mods[i].level >= t.minLevel);
  const seen = new Set<string>();
  for (const e of data.essences) {
    const mark = isMark(data.mods[e.mod]);
    if ((!mark && !wanted(e.mod)) || seen.has(`${e.name}|${e.mod}`)) continue;
    seen.add(`${e.name}|${e.mod}`);
    if (!e.onRare) { push({ uses: [e.name], from: 1, to: 2, effect: { kind: 'essence', mod: e.mod } }); continue; }
    const side = data.mods[e.mod].side;
    // La marca puede ir a cualquier lado: solo es útil cuando el omen fija cuál.
    if (!mark) push({ uses: [e.name], from: 2, to: 2, effect: { kind: 'essence', mod: e.mod, remove: {}, frac: e.frac } });
    if (!e.liquid) for (const s of SIDES) if (!mark || s.side === side) push({ uses: [e.name, `Omen of ${s.word} Crystallisation`], from: 2, to: 2, effect: { kind: 'essence', mod: e.mod, remove: { side: s.side }, mark, frac: e.frac } });
  }

  const { bone, marks } = materials(data.cls);
  for (const [grade, floor] of [['Gnawed', 0], ['Preserved', 0], ['Ancient', 40]] as const) {
    // Los Gnawed solo se aplican hasta nivel de ítem 64.
    if (grade === 'Gnawed' && ilvl > 64) continue;
    const sides: { side?: Side; omen?: string }[] = [{}, ...SIDES.map(({ side, word }) => ({ side, omen: `Omen of ${word} Necromancy` }))];
    const lords: { lord?: string; omen?: string }[] = [{}];
    if (!ARMOUR.includes(data.cls))
      for (const [lord, omen] of LORDS) if (choices.some((t) => data.mods.some((m) => m.type === t.type && m.des === lord))) lords.push({ lord, omen });
    for (const s of sides) for (const l of lords) for (const echoes of [false, true])
      push({ uses: [`${grade} ${bone}`, s.omen, l.omen, echoes ? 'Omen of Abyssal Echoes' : undefined].filter((x): x is string => !!x), from: 2, to: 2, effect: { kind: 'bone', floor, side: s.side, lord: l.lord, echoes } });
  }

  push({ uses: ['Fracturing Orb'], from: 2, to: 2, effect: { kind: 'fracture' } });
  // El juego admite más marcas. Medido: la segunda ahorra un 8 % de esfuerzo; la tercera, menos del 1 %.
  const grades = marks.map((name, i) => ({ name, floor: [0, 35, 50][i] })).filter((_, i) => i > 0 || ilvl <= 64 || data.cls === 'Jewel');
  const forge = (vial: string[], blood?: string) => {
    for (const { name, floor } of grades) for (const n of [1, 2]) push({ uses: [...vial, ...Array<string>(n).fill(name)], from: 2, to: 2, effect: { kind: 'forge', floor, marks: n, blood } });
  };
  forge([]);
  // Un mod Bloodforged que no buscas ocupa un sufijo para siempre: solo interesa el vial que puede dar un objetivo.
  for (const blood of new Set(data.mods.flatMap((m, i) => (m.blood && wanted(i) ? [m.blood] : [])))) {
    push({ uses: [`Bloodvial of ${blood}`], from: 2, to: 2, effect: { kind: 'forge', floor: 0, marks: 0, blood } });
    forge([`Bloodvial of ${blood}`], blood);
  }

  const tags = new Set(data.mods.flatMap((m, i) => (wanted(i) && !m.only && !m.des && !m.blood ? m.tags : [])));
  // Solo con los orbes altos y el lado fijado. El resto de combinaciones mejoraba el plan menos de un 1 % y duplicaba el cálculo.
  if (['Ring', 'Amulet', 'Jewel'].includes(data.cls)) for (const [name, boost] of CATALYSTS) if (tags.has(boost)) for (const [orb, floor] of FLOOR_ORB('Exalted Orb', 35, 50).slice(data.cls === 'Jewel' ? 0 : 1))
    for (const { side, word } of SIDES) push({ uses: [`${data.cls === 'Jewel' ? 'Refined ' : ''}${name} Catalyst`, orb, 'Omen of Catalysing Exaltation', `Omen of ${word} Exaltation`], from: 2, to: 2, effect: { kind: 'add', add: { floor, side, boost } } });

  const ELEMENTS: [string, string][] = [['Blazing Flux', 'Fire'], ['Chilling Flux', 'Cold'], ['Crackling Flux', 'Lightning'], ['Void Flux', 'Chaos']];
  for (const [flux, element] of ELEMENTS)
    if (choices.some((t) => t.type === resistance(element))) for (const r of [1, 2] as const) push({ uses: [flux], from: r, to: r, effect: { kind: 'flux', element, from: ELEMENTS.map(([, e]) => e).filter((e) => e !== element && e !== 'Chaos') } });

  if (options.allowRestart) for (const from of [1, 2] as const) push({ uses: [NEW_BASE], from, to: 0, effect: { kind: 'restart' } });
  return out;
}

export const resistance = (element: string) => `S:+#% to ${element.toLowerCase()} resistance`;

/** Peso interno para comparar jugadas. No es un precio y la app no lo muestra. */
export function effort(uses: string[], options: Options, scarcity: Record<string, number>): number {
  const rare = uses.map((u) => (u === NEW_BASE ? 40 : scarcity[u] ?? 1));
  if (options.mode === 'saver') return rare.reduce((a, b) => a + b, 0) + 0.5;
  return uses.includes(NEW_BASE) ? 4 : 1 + rare.reduce((a, b) => a + 0.12 * Math.log10(1 + b), 0);
}
