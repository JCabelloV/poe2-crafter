import { useMemo, useState } from 'react';
import type { Item, ItemClassData, ItemMod, Rarity, Side, Target } from '../engine/types';
import { sideName } from '../engine/explain';
import { capOf, isMark } from '../engine/pool';
import { targetCap } from '../engine/validate';
import { Lines } from './Bits';
import { Combo } from './Combo';
import { choiceText, defaultChoice, groupTiers, hasNumber, levelsOf, oneLine, origin, RARITIES, SIDES, tierMatches } from './mods';

const Count = ({ side, n, of }: { side: Side; n: number; of: number }) => <h3 className="cap">{sideName(side)}s <small>{n} de {of}</small></h3>;

/** Buscador de mods agrupados por tipo. Con un número en la búsqueda, `tiers` trae solo los que encajan. */
function ModPicker({ data, ilvl, side, taken, label, autoFocus, onClose, onPick }: { data: ItemClassData; ilvl: number; side: Side; taken: Set<string>; label: string; autoFocus?: boolean; onClose?: () => void; onPick: (type: string, tiers: number[], exact: boolean) => void }) {
  const groups = useMemo(() => groupTiers(data.mods, data.mods.flatMap((m, i) => (m.side === side && !isMark(m) ? [{ m: i, p: 0 }] : [])))
    .map((g) => ({ ...g, note: g.tiers.every((t) => origin(data.mods[t.m])) ? origin(data.mods[g.tiers[0].m]) : '' })).sort((a, b) => Number(!!a.note) - Number(!!b.note)), [data, side]);
  const find = (query: string) => groups.filter((g) => !taken.has(g.type)).flatMap((g) => {
    const tiers = g.tiers.map((t) => t.m).filter((m) => tierMatches(data.mods[m], query));
    if (!tiers.length) return [];
    const show = tiers.find((m) => data.mods[m].level <= ilvl) ?? tiers[0];
    return [{ key: g.type, label: <Lines text={data.mods[show].text} />, note: g.note, tiers }];
  });
  return <Combo label={label} placeholder={label} autoFocus={autoFocus} onClose={onClose} find={find} empty={(q) => `Ningún ${sideName(side)} de esta base coincide con «${q}».`} onPick={(o, q) => onPick(o.key, o.tiers, hasNumber(q))} />;
}

export function ItemEditor({ data, ilvl, item, onChange }: { data: ItemClassData; ilvl: number; item: Item; onChange: (i: Item) => void }) {
  const set = (i: number, m: ItemMod) => onChange({ ...item, mods: item.mods.map((x, j) => (j === i ? m : x)) });
  const on = (side: Side) => item.mods.filter((m) => data.mods[m.m].side === side).length;
  const room = (side: Side) => item.mods.filter((m) => data.mods[m.m].room === side).length;
  const add = (_: string, tiers: number[]) => {
    const m = tiers.find((t) => data.mods[t].level <= ilvl) ?? tiers[0], a = data.mods[m], rare = item.rarity === 2 || on(a.side) >= capOf(data, 1, a.side) || !!origin(a);
    onChange({ rarity: (rare ? 2 : 1) as Rarity, mods: [...item.mods, { m, ...(a.des && { des: true }), ...(a.only && { craft: true }), ...((a.blood || data.essences.some((e) => e.mod === m && e.frac)) && { frac: true }) }] });
  };
  const taken = new Set(item.mods.map((m) => data.mods[m.m].type));
  return (
    <div className="editor">
      <div className="segmented" role="group" aria-label="Rareza">
        {RARITIES.map((name, r) => <button type="button" key={name} aria-pressed={item.rarity === r} onClick={() => onChange({ rarity: r as Rarity, mods: r === 0 ? [] : item.mods })}>{name}</button>)}
      </div>
      {SIDES.map((side) => (
        <div className="slots" key={side}>
          <Count side={side} n={on(side)} of={capOf(data, item.rarity, side) + room(side)} />
          {item.mods.map((m, i) => data.mods[m.m].side === side && (
            <div className="slot" key={i}>
              <div className="row"><TierSelect data={data} ilvl={ilvl} type={data.mods[m.m].type} value={m.m} onChange={(v) => set(i, { ...m, m: v })} /><button type="button" className="x" aria-label={`Quitar ${oneLine(data.mods[m.m].text)}`} onClick={() => onChange({ ...item, mods: item.mods.filter((_, j) => j !== i) })}>×</button></div>
              <div className="flags">
                {([['frac', 'Fracturado'], ['des', 'Profanado'], ['craft', 'Crafteado']] as const).map(([k, name]) => <label key={k}><input type="checkbox" checked={!!m[k]} onChange={(e) => { const { [k]: _, ...rest } = m; set(i, e.target.checked ? { ...rest, [k]: true } : rest); }} />{name}</label>)}
              </div>
            </div>
          ))}
          {on(side) < capOf(data, 2, side) + room(side) && <ModPicker data={data} ilvl={ilvl} side={side} label={`Añadir un ${sideName(side)} que ya tiene`} taken={taken} onPick={add} />}
        </div>
      ))}
    </div>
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
  return (
    <div className="sides">
      {SIDES.map((side) => {
        const n = targets.reduce((sum, t) => sum + (t.any[0].type[0] === side ? t.count : 0), 0), max = targetCap(data, targets, side);
        return (
          <div key={side} className="slots">
            <Count side={side} n={n} of={max} />
            {targets.map((t, i) => t.any[0].type[0] === side && <TargetCard key={t.any[0].type} {...{ data, ilvl, side, taken }} target={t} room={max - n} onChange={(x) => onChange(targets.map((y, j) => (j === i ? x : y)))} onRemove={() => onChange(targets.filter((_, j) => j !== i))} />)}
            {n < max && <ModPicker data={data} ilvl={ilvl} side={side} label={`Añadir un ${sideName(side)} que quieres`} taken={taken} onPick={(type, tiers, exact) => onChange([...targets, { any: [pickChoice(data, ilvl, type, tiers, exact)], count: 1 }])} />}
          </div>
        );
      })}
    </div>
  );
}

const pickChoice = (data: ItemClassData, ilvl: number, type: string, tiers: number[], exact: boolean) => {
  // Si el nivel no permite el valor pedido, se deja puesto y la validación dice qué nivel hace falta.
  const m = tiers.find((t) => data.mods[t].level <= ilvl) ?? tiers.at(-1);
  return exact && m !== undefined ? { type, minLevel: data.mods[m].level } : defaultChoice(data, ilvl, type);
};

function TargetCard({ data, ilvl, side, taken, target, room, onChange, onRemove }: { data: ItemClassData; ilvl: number; side: Side; taken: Set<string>; target: Target; room: number; onChange: (t: Target) => void; onRemove: () => void }) {
  const [adding, setAdding] = useState(false);
  const { any, count } = target, most = Math.min(any.length, count + room);
  const drop = (type: string) => { const left = any.filter((c) => c.type !== type); if (left.length) onChange({ ...target, any: left, count: Math.min(count, left.length) }); else onRemove(); };
  return (
    <div className={`slot${target.optional ? ' optional' : ''}`}>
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
          <button type="button" className="x" aria-label={`Quitar ${choiceText(data, c)}`} onClick={() => drop(c.type)}>×</button>
        </div>
      ))}
      {adding && <ModPicker data={data} ilvl={ilvl} side={side} autoFocus label="También me vale…" taken={taken} onClose={() => setAdding(false)} onPick={(type, tiers, exact) => { onChange({ ...target, any: [...any, pickChoice(data, ilvl, type, tiers, exact)] }); setAdding(false); }} />}
      <div className="flags">
        {!adding && <button type="button" className="link" onClick={() => setAdding(true)}>También me vale otro</button>}
        <label title="La app lo busca solo si cuesta pocos pasos y no arriesga lo demás"><input type="checkbox" checked={!!target.optional} onChange={(e) => onChange({ ...target, optional: e.target.checked })} />Opcional</label>
      </div>
    </div>
  );
}
