import { useState } from 'react';
import type { Choice, Item, ItemClassData, ItemMod, Rarity, Side, Target } from '../engine/types';
import { sideName } from '../engine/explain';
import { capOf } from '../engine/pool';
import { ModPicker, origin } from './ModPicker';

export const RARITIES = ['Normal', 'Mágico', 'Raro'];
export const SIDES: Side[] = ['P', 'S'];

const levelsOf = (data: ItemClassData, type: string) => [...new Map(data.mods.filter((m) => m.type === type).sort((a, b) => b.level - a.level).map((m) => [m.level, m])).values()];
export const oneLine = (text: string) => text.replace(/\n/g, ' / ');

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

const Count = ({ side, n, of }: { side: Side; n: number; of: number }) => <h3>{sideName(side)}s <small>{n} de {of}</small></h3>;

export function ItemEditor({ data, ilvl, item, onChange }: { data: ItemClassData; ilvl: number; item: Item; onChange: (i: Item) => void }) {
  const set = (i: number, m: ItemMod) => onChange({ ...item, mods: item.mods.map((x, j) => (j === i ? m : x)) });
  const on = (side: Side) => item.mods.filter((m) => data.mods[m.m].side === side).length;
  const add = (_: string, tiers: number[]) => {
    const m = tiers.find((t) => data.mods[t].level <= ilvl) ?? tiers[0], a = data.mods[m], rare = item.rarity === 2 || on(a.side) >= 1 || !!origin(a);
    onChange({ rarity: (rare ? 2 : 1) as Rarity, mods: [...item.mods, { m, ...(a.des && { des: true }), ...(a.only && { craft: true }), ...(a.blood && { frac: true }) }] });
  };
  const taken = new Set(item.mods.map((m) => data.mods[m.m].type));
  return (
    <>
      <div className="segmented" role="group" aria-label="Rareza">
        {RARITIES.map((name, r) => <button type="button" key={name} aria-pressed={item.rarity === r} onClick={() => onChange({ rarity: r as Rarity, mods: r === 0 ? [] : item.mods })}>{name}</button>)}
      </div>
      {SIDES.map((side) => (
        <div className="slots" key={side}>
          <Count side={side} n={on(side)} of={capOf(data, item.rarity, side)} />
          <ul className="mods">
            {item.mods.map((m, i) => data.mods[m.m].side === side && (
              <li key={i}>
                <div className="row"><TierSelect data={data} ilvl={ilvl} type={data.mods[m.m].type} value={m.m} onChange={(v) => set(i, { ...m, m: v })} /><button type="button" className="x" aria-label="Quitar este mod" onClick={() => onChange({ ...item, mods: item.mods.filter((_, j) => j !== i) })}>×</button></div>
                <div className="flags">
                  {([['frac', 'Fracturado'], ['des', 'Profanado'], ['craft', 'Crafteado']] as const).map(([k, name]) => <label key={k}><input type="checkbox" checked={!!m[k]} onChange={(e) => { const { [k]: _, ...rest } = m; set(i, e.target.checked ? { ...rest, [k]: true } : rest); }} />{name}</label>)}
                </div>
              </li>
            ))}
            {Array.from({ length: Math.max(0, capOf(data, item.rarity, side) - on(side)) }, (_, i) => <li className="empty-slot" key={`e${i}`}>Hueco de {sideName(side)} libre</li>)}
          </ul>
          {on(side) < capOf(data, 2, side) && <ModPicker data={data} ilvl={ilvl} side={side} label={`Añadir un ${sideName(side)} que ya tiene`} taken={taken} onPick={add} />}
        </div>
      ))}
    </>
  );
}

function TierSelect({ data, ilvl, type, value, onChange }: { data: ItemClassData; ilvl: number; type: string; value: number; onChange: (m: number) => void }) {
  const tiers = data.mods.map((_, i) => i).filter((i) => data.mods[i].type === type).sort((a, b) => data.mods[b].level - data.mods[a].level);
  return (
    <select value={value} aria-label="Tier" onChange={(e) => onChange(Number(e.target.value))}>
      {tiers.map((i) => <option key={i} value={i} disabled={data.mods[i].level > ilvl}>{oneLine(data.mods[i].text)} (nivel {data.mods[i].level}{origin(data.mods[i]) && `, ${origin(data.mods[i])}`})</option>)}
    </select>
  );
}

export function TargetEditor({ data, ilvl, targets, onChange }: { data: ItemClassData; ilvl: number; targets: Target[]; onChange: (t: Target[]) => void }) {
  const taken = new Set(targets.flatMap((t) => t.any.map((c) => c.type)));
  const set = (i: number, t: Target) => onChange(targets.map((x, j) => (j === i ? t : x)));
  return (
    <>
      {SIDES.map((side) => {
        const n = targets.reduce((sum, t) => sum + (t.any[0].type[0] === side ? t.count : 0), 0);
        return (
          <div key={side} className="slots">
            <Count side={side} n={n} of={capOf(data, 2, side)} />
            {targets.map((t, i) => t.any[0].type[0] === side && <TargetCard key={t.any[0].type} {...{ data, ilvl, side, taken }} target={t} room={capOf(data, 2, side) - n} onChange={(x) => set(i, x)} onRemove={() => onChange(targets.filter((_, j) => j !== i))} />)}
            {n < capOf(data, 2, side) + 1 && <ModPicker data={data} ilvl={ilvl} side={side} label={`Añadir un ${sideName(side)} que quieres`} taken={taken} onPick={(type) => onChange([...targets, { any: [defaultChoice(data, ilvl, type)], count: 1 }])} />}
          </div>
        );
      })}
    </>
  );
}

function TargetCard({ data, ilvl, side, taken, target, room, onChange, onRemove }: { data: ItemClassData; ilvl: number; side: Side; taken: Set<string>; target: Target; room: number; onChange: (t: Target) => void; onRemove: () => void }) {
  const [adding, setAdding] = useState(false);
  const { any, count } = target, most = Math.min(any.length, count + room);
  const drop = (type: string) => { const left = any.filter((c) => c.type !== type); if (left.length) onChange({ ...target, any: left, count: Math.min(count, left.length) }); else onRemove(); };
  return (
    <div className={`target${target.optional ? ' optional' : ''}`}>
      {any.length > 1 && (
        <label className="need">Me basta con
          <select value={count} aria-label="Cuántos de estos" onChange={(e) => onChange({ ...target, count: Number(e.target.value) })}>{Array.from({ length: most }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
          de estos
        </label>
      )}
      {any.map((c) => (
        <div className="row" key={c.type}>
          <select value={c.minLevel} aria-label="Tier mínimo" onChange={(e) => onChange({ ...target, any: any.map((x) => (x === c ? { ...x, minLevel: Number(e.target.value) } : x)) })}>
            {levelsOf(data, c.type).map((m) => <option key={m.level} value={m.level} disabled={m.level > ilvl}>{choiceText(data, { type: c.type, minLevel: m.level })}</option>)}
          </select>
          <button type="button" className="x" aria-label="Quitar este objetivo" onClick={() => drop(c.type)}>×</button>
        </div>
      ))}
      {adding && <ModPicker data={data} ilvl={ilvl} side={side} autoFocus label="También me vale…" taken={taken} onClose={() => setAdding(false)} onPick={(type) => { onChange({ ...target, any: [...any, defaultChoice(data, ilvl, type)] }); setAdding(false); }} />}
      <div className="flags">
        {!adding && <button type="button" className="link" onClick={() => setAdding(true)}>También me vale otro</button>}
        <label title="La app lo buscará solo si cuesta pocos pasos y no pone en riesgo lo demás"><input type="checkbox" checked={!!target.optional} onChange={(e) => onChange({ ...target, optional: e.target.checked })} />Opcional</label>
      </div>
    </div>
  );
}
