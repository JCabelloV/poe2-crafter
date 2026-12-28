import { useMemo, useState } from 'react';
import type { Affix, ItemClassData, Side } from '../engine/types';
import { sideName } from '../engine/explain';

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Palabras que la gente busca en español sobre el texto en inglés del juego. */
const WORDS: Record<string, string> = {
  vida: 'life', mana: 'mana', escudo: 'energy shield', energia: 'energy', fuego: 'fire', frio: 'cold', hielo: 'cold', rayo: 'lightning', caos: 'chaos',
  resistencia: 'resistance', resistencias: 'resistance', dano: 'damage', ataque: 'attack', hechizo: 'spell', hechizos: 'spell', critico: 'critical', velocidad: 'speed',
  movimiento: 'movement', fuerza: 'strength', destreza: 'dexterity', inteligencia: 'intelligence', atributos: 'attributes', armadura: 'armour', evasion: 'evasion',
  fisico: 'physical', espiritu: 'spirit', rareza: 'rarity', precision: 'accuracy', nivel: 'level', esbirros: 'minion', regeneracion: 'regeneration', aumentado: 'increased', maximo: 'maximum', maxima: 'maximum', reducido: 'reduced', flecha: 'arrow', flechas: 'arrow', alcance: 'range', aturdimiento: 'stun', veneno: 'poison', sangrado: 'bleed',
};
const LINKS = new Set(['de', 'del', 'a', 'al', 'el', 'la', 'los', 'las', 'con', 'por']);
export const matches = (text: string, query: string) => {
  const t = plain(text);
  return plain(query).split(/\s+/)
    .filter((w) => w && !LINKS.has(w)).every((w) => t.includes(w) || (WORDS[w] !== undefined && t.includes(WORDS[w])));
};

export function ModText({ text }: { text: string }) { return <>{text.split('\n').map((l, i) => <span className="line" key={i}>{l}</span>)}</>; }
export function SideTag({ side }: { side: Side }) { return <span className={`side side-${side}`}>{sideName(side)}</span>; }

export function origin(m: Affix) { return m.des ? 'solo profanando' : m.only ? 'solo con essence' : m.blood ? `solo con Bloodvial of ${m.blood}` : ''; }

interface Group { type: string; side: Side; tiers: number[]; text: string; origin: string }

/** Lista de mods agrupados por tipo. */
export function ModPicker({ data, ilvl, side: only, taken, label, autoFocus, onClose, onPick }: { data: ItemClassData; ilvl: number; side: Side; taken: Set<string>; label: string; autoFocus?: boolean; onClose?: () => void; onPick: (type: string, tiers: number[]) => void }) {
  const [query, setQuery] = useState(''), [open, setOpen] = useState(false);
  const groups = useMemo(() => {
    const by = new Map<string, Group>();
    data.mods.forEach((m, i) => {
      if (m.text === 'Mark of the Abyssal Lord') return;
      const g = by.get(m.type);
      if (g) { g.tiers.push(i); if (!origin(m)) g.origin = ''; } else by.set(m.type, { type: m.type, side: m.side, tiers: [i], text: '', origin: origin(m) });
    });
    for (const g of by.values()) { g.tiers.sort((a, b) => data.mods[b].level - data.mods[a].level); g.text = data.mods[g.tiers.find((i) => data.mods[i].level <= ilvl) ?? g.tiers[0]].text; }
    return [...by.values()].sort((a, b) => Number(!!a.origin) - Number(!!b.origin));
  }, [data, ilvl]);
  const close = () => { setOpen(false); onClose?.(); };
  const shown = groups.filter((g) => g.side === only && !taken.has(g.type) && matches(`${g.text} ${sideName(g.side)} ${g.origin}`, query));
  return (
    <div className="picker" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }} onKeyDown={(e) => { if (e.key === 'Escape') close(); }}>
      <input type="search" autoFocus={autoFocus} value={query} placeholder={label} aria-label={label} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} />
      {open && (
        <div className="options" tabIndex={-1}>
          {shown.map((g) => (
            <button type="button" key={g.type} onClick={() => { onPick(g.type, g.tiers); setQuery(''); setOpen(false); }}>
              <span><ModText text={g.text} /></span>{g.origin && <small>{g.origin}</small>}
            </button>
          ))}
          {!shown.length && <p className="empty">Ningún {sideName(only)} de esta base coincide con «{query}».</p>}
        </div>
      )}
    </div>
  );
}
