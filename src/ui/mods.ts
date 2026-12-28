import type { Affix, Choice, ItemClassData, Side, Target } from '../engine/types';
import { sideName } from '../engine/explain';

export const SIDES: Side[] = ['P', 'S'];
export const RARITIES = ['Normal', 'Mágico', 'Raro'];
export const CLASSES: Record<string, string> = {
  'One Hand Sword': 'Espada de una mano', 'Two Hand Sword': 'Espada a dos manos', 'One Hand Axe': 'Hacha de una mano', 'Two Hand Axe': 'Hacha a dos manos', 'One Hand Mace': 'Maza de una mano', 'Two Hand Mace': 'Maza a dos manos',
  Dagger: 'Daga', Claw: 'Garra', Flail: 'Mangual', Spear: 'Lanza', Bow: 'Arco', Crossbow: 'Ballesta', Quiver: 'Carcaj', Wand: 'Varita', Staff: 'Báculo', Warstaff: 'Bastón de combate', Sceptre: 'Cetro', Talisman: 'Talismán', TrapTool: 'Trampa',
  'Body Armour': 'Armadura de cuerpo', Helmet: 'Casco', Gloves: 'Guantes', Boots: 'Botas', Focus: 'Foco', Buckler: 'Broquel', Targe: 'Tarja', CrestShield: 'Escudo blasonado', TowerShield: 'Escudo de torre', Ring: 'Anillo', Amulet: 'Amuleto', Belt: 'Cinturón', Jewel: 'Joya',
};

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Palabras que la gente busca en español sobre el texto en inglés del juego. */
const WORDS: Record<string, string> = {
  vida: 'life', mana: 'mana', escudo: 'energy shield', energia: 'energy', fuego: 'fire', frio: 'cold', hielo: 'cold', rayo: 'lightning', caos: 'chaos',
  resistencia: 'resistance', resistencias: 'resistance', dano: 'damage', ataque: 'attack', hechizo: 'spell', hechizos: 'spell', critico: 'critical', velocidad: 'speed',
  movimiento: 'movement', fuerza: 'strength', destreza: 'dexterity', inteligencia: 'intelligence', atributos: 'attributes', armadura: 'armour', evasion: 'evasion',
  fisico: 'physical', espiritu: 'spirit', rareza: 'rarity', precision: 'accuracy', nivel: 'level', esbirros: 'minion', regeneracion: 'regeneration', aumentado: 'increased', maximo: 'maximum', maxima: 'maximum', reducido: 'reduced', flecha: 'arrow', flechas: 'arrow', alcance: 'range', aturdimiento: 'stun', veneno: 'poison', sangrado: 'bleed',
  espinas: 'thorns', duracion: 'duration', requisitos: 'requirements', recarga: 'recharge', robo: 'leech', probabilidad: 'chance', luz: 'light',
  todos: 'all', todas: 'all', elemental: 'elemental', lanzamiento: 'cast', objeto: 'item', matar: 'kill', habilidad: 'skill', golpe: 'hit', umbral: 'threshold', proyectil: 'projectile', trampa: 'trap', calidad: 'quality', dureza: 'armour',
  yelmo: 'casco', collar: 'amuleto', pechera: 'armadura de cuerpo', peto: 'armadura de cuerpo', aljaba: 'carcaj', baculo: 'baculo', baston: 'baston',
};
const LINKS = new Set(['de', 'del', 'a', 'al', 'el', 'la', 'los', 'las', 'con', 'por']);
const words = (query: string) => plain(query).split(/\s+/).filter((w) => w && !LINKS.has(w));
/** La palabra y sus posibles singulares. */
const forms = (w: string) => [w, ...(w.length > 4 && w.endsWith('s') ? [w.slice(0, -1)] : []), ...(w.length > 6 && w.endsWith('es') ? [w.slice(0, -2)] : [])];
const has = (t: string, w: string) => forms(w).some((f) => t.includes(f) || (WORDS[f] !== undefined && t.includes(WORDS[f])));
export const matches = (text: string, query: string) => { const t = plain(text); return words(query).every((w) => has(t, w)); };

export const oneLine = (text: string) => text.replace(/\n/g, ' / ');
export function origin(m: Affix) { return m.des ? 'solo profanando' : m.only ? 'solo con essence, alloy o líquido' : m.blood ? `solo con Bloodvial of ${m.blood}` : ''; }

const SPAN = /\((-?[\d.]+)-(-?[\d.]+)\)|\d+(?:\.\d+)?/g;
const spans = (text: string) => [...text.matchAll(SPAN)].map((x) => (x[1] === undefined ? [+x[0], +x[0]] : [Math.min(+x[1], +x[2]), Math.max(+x[1], +x[2])]));
const NUMERIC = /^\d+(?:[.,]\d+)?$/;
export const hasNumber = (query: string) => words(query).some((w) => NUMERIC.test(w));

export const withoutNumbers = (query: string) => query.split(/\s+/).filter((w) => !NUMERIC.test(w)).join(' ');

/** «vida 87» encaja con el tier de vida cuyo rango contiene 87. */
export function tierMatches(m: Affix, query: string): boolean {
  const all = words(query), t = plain(`${m.text} ${m.name} ${sideName(m.side)}s ${origin(m)}`), ranges = spans(m.text);
  return all.every((w) => { if (!NUMERIC.test(w)) return has(t, w); const n = +w.replace(',', '.'); return ranges.some(([a, b]) => n >= a && n <= b); });
}

export interface Tier { m: number; p: number; rank: number; label: string }
export interface Group { type: string; side: Side; title: string; p: number; tiers: Tier[] }

/** Junta los tiers de un mismo mod. El título deja en «#» solo los números que cambian de un tier a otro. */
export function groupTiers(mods: Affix[], list: { m: number; p: number }[]): Group[] {
  const by = new Map<string, { m: number; p: number }[]>();
  for (const x of list) { const g = by.get(mods[x.m].type); if (g) g.push(x); else by.set(mods[x.m].type, [x]); }
  return [...by].map(([type, own]) => {
    own.sort((a, b) => mods[b.m].level - mods[a.m].level);
    const texts = own.map(({ m }) => mods[m].text.match(SPAN) ?? []), first = texts[0];
    const varies = first.map((v, i) => texts.some((t) => t[i] !== v));
    const every = mods.filter((x) => x.type === type && !origin(x)).sort((a, b) => b.level - a.level);
    let i = 0;
    return {
      type, side: mods[own[0].m].side, p: own.reduce((t, x) => t + x.p, 0),
      title: mods[own[0].m].text.replace(SPAN, (v) => (varies[i++] ? '#' : v)),
      tiers: own.map(({ m, p }, k) => ({ m, p, rank: every.indexOf(mods[m]) + 1, label: texts[k].filter((_, j) => varies[j]).map((v) => v.replace(/[()]/g, '').replace(/(\d)-/, '$1–')).join(' / ') })),
    };
  });
}

export const levelsOf = (data: ItemClassData, type: string) => [...new Map(data.mods.filter((m) => m.type === type).sort((a, b) => b.level - a.level).map((m) => [m.level, m])).values()];

/** Texto de una alternativa: «+(36-40)% to Fire Resistance o mejor». */
export function choiceText(data: ItemClassData, c: Choice) {
  const levels = levelsOf(data, c.type), m = levels.find((x) => x.level === c.minLevel);
  return `${oneLine(m?.text ?? c.type)}${m && m !== levels[0] ? ' o mejor' : ''}`;
}

/** Segundo mejor tier posible: pedir el mejor suele multiplicar los pasos. */
export function defaultChoice(data: ItemClassData, ilvl: number, type: string): Choice {
  const all = levelsOf(data, type), levels = all.filter((m) => m.level <= ilvl);
  return { type, minLevel: (levels[Math.min(1, levels.length - 1)] ?? all.at(-1)!).level };
}

/** Une alternativas parecidas: «+(36-40)% to Fire / Cold / Lightning Resistance». */
export function joinTexts(texts: string[]): string {
  const parts = texts.map((t) => oneLine(t).split(' ')), [a] = parts, least = Math.min(...parts.map((p) => p.length));
  if (texts.length < 2) return texts.map(oneLine).join('');
  let head = 0, tail = 0;
  while (head < least - 1 && parts.every((p) => p[head] === a[head])) head++;
  while (tail < least - head - 1 && parts.every((p) => p.at(-1 - tail) === a.at(-1 - tail))) tail++;
  if (!head || !tail) return texts.map(oneLine).join(' o ');
  return [...a.slice(0, head), parts.map((p) => p.slice(head, p.length - tail).join(' ')).join(' / '), ...a.slice(a.length - tail)].join(' ');
}
export const targetText = (data: ItemClassData, t: Target) => joinTexts(t.any.map((c) => choiceText(data, c)));

export const count = (n: number, one: string, many: string) => `${n.toLocaleString('es')} ${n === 1 ? one : many}`;
export const amount = (n: number) => (n < 0.05 ? 'casi 0' : n.toLocaleString('es', { maximumFractionDigits: n < 10 ? 1 : 0 }));
