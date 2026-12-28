import type { Item, ItemMod, Side, Target } from '../engine/types';
import type { Base } from '../engine/parse';
import { actionName, flags, modLine, pct, sideName } from '../engine/explain';
import { isMark } from '../engine/pool';
import type { ItemWorld } from '../engine/world';
import { RARITIES, SIDES } from './mods';
import { isManual, type Entry } from './store';

export const Lines = ({ text }: { text: string }) => <>{text.split('\n').map((l, i) => <span className="line" key={i}>{l}</span>)}</>;
export const SideMark = ({ side }: { side: Side }) => <abbr className="side" title={sideName(side)}>{side}<span className="sr">, {sideName(side)}</span></abbr>;

/** El ítem de un vistazo: prefijos a la izquierda, sufijos a la derecha. */
export function Seal({ targets, got = [], size = 34 }: { targets: Target[]; got?: number[]; size?: number }) {
  const cells = SIDES.flatMap((side, x) => {
    const own = targets.flatMap((t, i) => (t.any[0].type[0] === side ? Array.from({ length: t.count }, (_, n) => (n < (got[i] ?? 0) ? 'got' : t.optional ? 'maybe' : 'want')) : []));
    const rows = Math.max(3, own.length), h = 24 / rows;
    return Array.from({ length: rows }, (_, y) => <rect key={`${x}${y}`} className={own[y] ?? 'none'} x={x * 12 + 1} y={y * h + 1} width={10} height={h - 2} rx={1} />);
  });
  return <svg className="seal" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">{cells}</svg>;
}

export function ItemCard({ w, base, item }: { w: ItemWorld; base: Base; item: Item }) {
  return (
    <div className={`item r${item.rarity}`}>
      <p className="item-name"><b>{base.name}</b><span>{RARITIES[item.rarity]}</span></p>
      {item.rarity === 0 ? <p className="dim blank">Ítem blanco, sin mods.</p> : SIDES.map((side) => {
        const own = item.mods.filter((m) => w.sideOf(m.m) === side);
        return (
          <div className="affixes" key={side}>
            <h3>{sideName(side)}s</h3>
            <ul>
              {own.map((m, i) => { const ok = !!w.pool.roles[m.m]?.ok, tags = flags(m); return <li key={i} className={ok ? 'ok' : ''}><Lines text={isMark(w.pool.mods[m.m]) ? 'Mark of the Abyssal Lord' : w.pool.mods[m.m].text} />{ok && <span className="sr"> (lo buscas)</span>}{tags.length > 0 && <small>{tags.join(', ')}</small>}</li>; })}
              {Array.from({ length: Math.max(0, w.cap(item, side) - own.length) }, (_, i) => <li className="free" key={`e${i}`}>Hueco libre</li>)}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

export function diff(before: Item, after: Item) {
  const same = (a: ItemMod, b: ItemMod) => a.m === b.m && !!a.frac === !!b.frac;
  return { out: before.mods.filter((m) => !after.mods.some((x) => same(x, m))), into: after.mods.filter((m) => !before.mods.some((x) => same(x, m))) };
}

export function Changes({ w, before, after }: { w: ItemWorld; before: Item; after: Item }) {
  const { out, into } = diff(before, after);
  if (!out.length && !into.length) return <span className="minus">El ítem queda igual</span>;
  return (
    <>
      {out.map((m, i) => <span className="minus" key={`o${i}`}><i>sale</i> {modLine(w, m.m)}</span>)}
      {into.map((m, i) => <span className={w.pool.roles[m.m]?.ok ? 'plus ok' : 'plus'} key={`i${i}`}><i>entra</i> {modLine(w, m.m)}{m.frac ? ' (fracturado)' : ''}</span>)}
    </>
  );
}

export function Step({ w, entry, p }: { w: ItemWorld; entry: Entry; p?: number }) {
  return (
    <>
      <strong>{actionName(entry.action)}</strong>{p !== undefined && p < 0.9995 && <em>{pct(p)}</em>}
      {(isManual(entry) || entry.action.effect.kind !== 'restart') && <Changes w={w} before={entry.before} after={entry.after} />}
    </>
  );
}
