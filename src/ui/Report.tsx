import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import type { Client, Reveal } from '../client';
import type { Action, Item, Side } from '../engine/types';
import { expand, restOf, type ItemWorld, type Next } from '../engine/world';
import { modLine, pct, sideName } from '../engine/explain';
import { Lines, SideMark } from './Bits';
import { groupTiers, hasNumber, SIDES, tierMatches, withoutNumbers, type Group, type Tier } from './mods';

type Node = Next<Item>;
type Rest = Exclude<Node, { k: 'state' } | { k: 'choose' }>;

/** En el móvil no se abre el teclado sin pedirlo. */
const KEYS = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const inner = (n: Node): Item => (n.k === 'mix' ? inner(n.parts[0][1]) : n.k === 'choose' ? inner(n.options[0].next) : n.s);

/** Avanza por todo lo que no necesita preguntarse. */
function settle(n: Node, w: ItemWorld, picks?: number[]): Item | Rest {
  if (n.k === 'state') return n.s;
  if (n.k === 'choose') return settle((n.options.find((o) => `${o.mods}` === `${picks}`) ?? n.options[0]).next, w, picks);
  if (n.k === 'mix' && n.parts.length === 1) return settle(n.parts[0][1], w, picks);
  if (n.k === 'add') { const d = w.adds(n.s, n.add); if (!d.length) return n.s; }
  return n;
}

function partLabel(w: ItemWorld, before: Item, n: Node): { title: string; mod?: number; side?: Side } {
  const after = inner(n), changed = before.mods.findIndex((m) => !after.mods.includes(m));
  if (changed < 0) return { title: '', side: n.k === 'reveal' ? n.side : undefined };
  return { title: modLine(w, before.mods[changed].m), mod: before.mods[changed].m };
}

export function Report({ w, client, action, picks, item, targets, onDone }: { w: ItemWorld; client: Client; action: Action; picks?: number[]; item: Item; targets: Set<number>; onDone: (after: Item) => void }) {
  const [trail, setTrail] = useState<Rest[]>([]);
  const start = useMemo(() => { const n = expand(w, action, item); return n && settle(n, w, picks); }, [w, action, item, picks]);
  if (!start) return null;
  const go = (n: Node) => { const r = settle(n, w, picks); if ('k' in r) setTrail([...trail, r]); else onDone(r); };
  if (!('k' in start)) return (
    <>
      <h2>Resultado seguro</h2>
      <p className="dim">Aquí no hay azar. Hazlo en el juego y sigue.</p>
      <button type="button" className="primary big" autoFocus={KEYS} onKeyDown={(e) => { if (e.repeat) e.preventDefault(); }} onClick={() => onDone(start)}>Hecho, siguiente <kbd>Enter</kbd></button>
    </>
  );
  const node = trail.at(-1) ?? start, back = () => setTrail(trail.slice(0, -1));
  const undo = (e: KeyboardEvent) => { if (trail.length && (e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); e.stopPropagation(); back(); } };
  return (
    <div className="ask" onKeyDown={undo}>
      {node.k === 'mix' && <Parts key={trail.length} w={w} before={trail.length > 1 ? inner(trail.at(-2)!) : item} node={node} kind={action.effect.kind} onPick={go} />}
      {node.k === 'add' && <Entered key={trail.length} w={w} node={node} turn={start.k === 'add' ? trail.length + 1 : 1} targets={targets} onPick={(s) => { const rest = restOf(node.add); if (rest) go({ k: 'add', s, add: rest }); else onDone(s); }} />}
      {node.k === 'reveal' && <Offers key={trail.length} w={w} client={client} node={node} targets={targets} onReroll={() => setTrail([...trail, { ...node, echoes: false }])} onPick={onDone} />}
      {trail.length > 0 && <button type="button" className="link" onClick={back}>Corregir la respuesta anterior</button>}
    </div>
  );
}

function Parts({ w, before, node, kind, onPick }: { w: ItemWorld; before: Item; node: Extract<Node, { k: 'mix' }>; kind: string; onPick: (n: Node) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const labels = node.parts.map(([p, n]) => ({ p, n, ...partLabel(w, before, n) }));
  const question = labels[0].side ? '¿En qué lado ha caído?' : kind === 'fracture' ? '¿Qué mod ha quedado fracturado?' : kind === 'flux' ? '¿Qué resistencia ha cambiado?' : '¿Qué mod se ha quitado?';
  useEffect(() => { if (KEYS) box.current?.focus({ preventScroll: true }); }, []);
  const keys = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const all = [...box.current!.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement);
    if (labels[+e.key - 1]) { e.preventDefault(); onPick(labels[+e.key - 1].n); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); all[Math.min(all.length - 1, i + 1)].focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); all[Math.max(0, i - 1)].focus(); }
  };
  return (
    <>
      <h2 id="ask">{question}</h2>
      <div className="answers" ref={box} role="group" aria-labelledby="ask" tabIndex={-1} onKeyDown={keys}>
        {labels.map(({ p, n, title, side, mod }, i) => (
          <button type="button" key={i} onClick={() => onPick(n)}>
            <kbd>{i + 1}</kbd><span>{side ? `Un ${sideName(side)}` : title}</span>{mod !== undefined && <SideMark side={w.sideOf(mod)} />}<em>{pct(p)}</em>
          </button>
        ))}
      </div>
      <p className="tip keys">Pulsa el número de la respuesta.</p>
    </>
  );
}

const likely = (g: Group) => g.tiers.reduce((a, b) => (b.p > a.p ? b : a));

/** Lista de mods posibles agrupados por tipo. Arriba y abajo cambian de mod; izquierda y derecha, de tier. */
function ModSearch({ w, list, targets, label, onPick }: { w: ItemWorld; list: { m: number; p: number }[]; targets: Set<number>; label: string; onPick: (m: number) => void }) {
  const id = useId(), box = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(''), [side, setSide] = useState<Side>(), [active, setActive] = useState<number>(), [sure, setSure] = useState(false);
  const sided = SIDES.filter((s) => list.some(({ m }) => w.sideOf(m) === s));
  const find = (q: string, only = side): Group[] => {
    const wanted = (g: Group) => g.tiers.some((t) => targets.has(t.m));
    return groupTiers(w.pool.mods, list).map((g) => ({ ...g, tiers: g.tiers.filter((t) => tierMatches(w.pool.mods[t.m], q)) }))
      .filter((g) => g.tiers.length && (!only || g.side === only)).sort((a, b) => Number(wanted(b)) - Number(wanted(a)) || b.p - a.p);
  };
  // Si ningún tier tiene ese valor, se enseñan los que sí pueden salir.
  const words = withoutNumbers(query).trim();
  const [shown, loose] = useMemo(() => { const exact = find(query); return exact.length || !words || !hasNumber(query) ? [exact, false] : [find(words), true]; }, [w, list, targets, query, side]);
  const at = shown.findIndex((g) => g.tiers.some((t) => t.m === active)), group = shown[at];
  const move = (g?: Group, t: Tier | undefined = g && likely(g)) => {
    if (!t) return;
    setActive(t.m); setSure(true);
    requestAnimationFrame(() => document.getElementById(`${id}${t.m}`)?.scrollIntoView({ block: 'nearest' }));
  };
  // Se puede escribir sin volver a pulsar en el buscador.
  useEffect(() => {
    const listen = (e: globalThis.KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !/^[\p{L}\p{N}]$/u.test(e.key) || (e.target as Element).closest('input, textarea, select, dialog, .switch')) return;
      input.current?.focus();
    };
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);
  const search = (q: string) => { setQuery(q); setSure(false); const best = find(q)[0]; setActive(q.trim() && best ? likely(best).m : undefined); box.current?.scrollTo(0, 0); };
  const keys = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const tier = group?.tiers.findIndex((t) => t.m === active);
    if (e.key === 'ArrowDown') { e.preventDefault(); move(shown[Math.min(shown.length - 1, at + 1)]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(shown[Math.max(0, at - 1)]); }
    else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && group && group.tiers.length > 1) { e.preventDefault(); move(group, group.tiers[Math.max(0, Math.min(group.tiers.length - 1, tier + (e.key === 'ArrowRight' ? 1 : -1)))]); }
    else if (e.key === 'Enter') { e.preventDefault(); if (active === undefined || e.repeat) return; if (sure || group?.tiers.length === 1) onPick(active); else setSure(true); }
    else if (e.key === 'Escape') search('');
  };
  return (
    <>
      <div className="search">
        <input ref={input} type="text" role="combobox" autoComplete="off" spellCheck={false} enterKeyHint="done" autoFocus={KEYS} aria-label={label} aria-expanded aria-controls={`${id}list`} aria-autocomplete="list" aria-activedescendant={active !== undefined ? `${id}${active}` : undefined}
          value={query} placeholder="vida, fire 38…" onKeyDown={keys} onChange={(e) => search(e.target.value)} />
        {sided.length > 1 && SIDES.map((s) => <button type="button" key={s} className="toggle" aria-pressed={side === s} onClick={() => { setSide(side === s ? undefined : s); setActive(undefined); }}>{s === 'P' ? 'Prefijos' : 'Sufijos'}</button>)}
      </div>
      <div className="mods" role="listbox" id={`${id}list`} aria-label={label} ref={box} tabIndex={-1}>
        {loose && shown.length > 0 && <p className="dim">Ningún tier posible tiene ese valor. Estos sí pueden salir.</p>}
        {shown.map((g) => {
          const wanted = g.tiers.some((t) => targets.has(t.m)), one = g.tiers.length === 1, open = !one && (wanted || g === group || shown.length <= 3 || hasNumber(query));
          const head = <><SideMark side={g.side} /><span className="mod-text"><Lines text={one ? w.pool.mods[g.tiers[0].m].text : g.title} /></span>{wanted && <b className="tag">Lo buscas</b>}<em>{pct(g.p)}</em></>;
          if (!open) {
            const m = one ? g.tiers[0].m : likely(g).m;
            return <div key={g.type} id={`${id}${m}`} role="option" className={`mod-row${wanted ? ' wanted' : ''}`} aria-selected={active === m} aria-label={one ? undefined : `${g.title}, ${g.tiers.length} tiers`} onMouseDown={(e) => e.preventDefault()} onClick={() => (one ? onPick(m) : move(g))}>{head}</div>;
          }
          return (
            <div key={g.type} role="group" aria-label={g.title} className={`mod-open${wanted ? ' wanted' : ''}`}>
              <div className="mod-row" aria-hidden="true">{head}</div>
              <div className="tiers">
                {g.tiers.map((t) => (
                  <span key={t.m} id={`${id}${t.m}`} role="option" aria-selected={t.m === active} aria-label={`${w.pool.mods[t.m].text}${targets.has(t.m) ? ', lo buscas' : ''}`} title={`${w.pool.mods[t.m].text}\n${pct(t.p)}`} className={`tier${targets.has(t.m) ? ' good' : ''}`} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(t.m)}>
                    {t.rank > 0 && <small>T{t.rank}</small>}{t.label || w.pool.mods[t.m].name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        {!shown.length && <p className="dim">Con esta jugada no puede salir nada que coincida. Prueba con otra palabra.</p>}
      </div>
      {sure && query && group && group.tiers.length > 1 && <p className="tip good" role="status">Enter apunta «{modLine(w, active!)}». Cambia de tier con ← → o escribe el valor.</p>}
      <p className="tip keys"><kbd>↑</kbd><kbd>↓</kbd> mod <kbd>←</kbd><kbd>→</kbd> tier <kbd>Enter</kbd> apuntar. Añade el valor para acertar el tier: «fire 38».</p>
    </>
  );
}

function Entered({ w, node, targets, turn, onPick }: { w: ItemWorld; node: Extract<Node, { k: 'add' }>; targets: Set<number>; turn: number; onPick: (s: Item) => void }) {
  const adds = useMemo(() => w.adds(node.s, node.add).map(([p, s]) => ({ p, s, m: s.mods.at(-1)!.m })), [w, node]);
  const more = !!restOf(node.add), kind = node.add.blood ? 'mod Bloodforged' : node.add.side && (more || turn > 1) ? `${sideName(node.add.side)}` : 'mod';
  const title = turn > 1 ? `¿Y el siguiente ${kind}?` : more ? `¿Qué ${kind} ha entrado primero?` : `¿Qué ${kind} ha entrado?`;
  return <><h2>{title}</h2><ModSearch w={w} list={adds} targets={targets} label={title} onPick={(m) => onPick(adds.find((x) => x.m === m)!.s)} /></>;
}

function Offers({ w, client, node, targets, onReroll, onPick }: { w: ItemWorld; client: Client; node: Reveal; targets: Set<number>; onReroll: () => void; onPick: (s: Item) => void }) {
  const [offered, setOffered] = useState<number[]>([]), [verdict, setVerdict] = useState<{ best: number; reroll: boolean } | null>(null), [failed, setFailed] = useState(false);
  const all = useMemo(() => w.offers(node.s, node.side, node.floor).map(([p, s]) => ({ p, m: s.mods.at(-1)!.m })), [w, node]);
  const list = useMemo(() => all.filter((x) => !offered.includes(x.m)), [all, offered]), need = Math.min(3, all.length), full = offered.length >= need;
  useEffect(() => {
    setVerdict(null); setFailed(false);
    if (!full) return;
    let live = true;
    client.judge(node, offered).then((v) => live && setVerdict(v), () => live && setFailed(true));
    return () => { live = false; };
  }, [offered, full, node, client]);
  const take = (m: number) => onPick({ ...node.s, mods: [...node.s.mods, { m, des: true }] });
  const best = verdict && !verdict.reroll ? verdict.best : undefined;
  const undo = (e: KeyboardEvent) => {
    if (!offered.length || !(e.ctrlKey || e.metaKey) || e.key !== 'z' || (e.target instanceof HTMLInputElement && e.target.value)) return;
    e.preventDefault(); e.stopPropagation(); setOffered(offered.slice(0, -1));
  };
  return (
    <div className="ask" onKeyDown={undo}>
      <h2>{full ? 'Well of Souls: tus opciones' : `Well of Souls: opción ${offered.length + 1} de ${need}`}</h2>
      {offered.length > 0 && (
        <ul className="offers">
          {offered.map((m) => (
            <li key={m} className={best === m ? 'best' : ''}>
              <span><Lines text={w.pool.mods[m].text} /></span>
              {verdict || failed ? <button key="take" type="button" className={best === m ? 'primary' : ''} autoFocus={KEYS && best === m} onClick={() => take(m)}>{best === m ? 'Elige esta' : 'He elegido esta'}</button>
                : <button key="drop" type="button" className="x" aria-label={`Quitar ${w.pool.mods[m].text}`} onClick={() => setOffered(offered.filter((x) => x !== m))}>×</button>}
            </li>
          ))}
        </ul>
      )}
      {full && !verdict && !failed && <p className="dim" role="status">Comparando…</p>}
      {failed && <p className="bad" role="alert">No se pudieron comparar. Marca la que hayas elegido.</p>}
      {verdict?.reroll && <><p role="status">Ninguna compensa. Repite las opciones con Omen of Abyssal Echoes.</p><button type="button" className="primary" autoFocus={KEYS} onClick={onReroll}>He repetido, apuntar las nuevas</button></>}
      {best !== undefined && <p className="tip" role="status">La marcada es la que más te acerca al objetivo.</p>}
      {full ? <button type="button" className="link" onClick={() => setOffered([])}>Volver a apuntarlas</button>
        : <ModSearch key={offered.length} w={w} list={list} targets={targets} label={`Opción ${offered.length + 1} de ${need}`} onPick={(m) => setOffered([...offered, m])} />}
    </div>
  );
}
