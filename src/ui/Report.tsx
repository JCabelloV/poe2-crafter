import { useEffect, useMemo, useState } from 'react';
import type { Client, Reveal } from '../client';
import type { Action, Item, Side } from '../engine/types';
import { expand, restOf, type ItemWorld, type Next } from '../engine/world';
import { modLine, pct, sideName } from '../engine/explain';
import { matches, ModText, SideTag } from './ModPicker';

type Node = Next<Item>;
type Rest = Exclude<Node, { k: 'state' } | { k: 'choose' }>;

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
  const after = inner(n);
  const changed = before.mods.findIndex((m) => !after.mods.includes(m));
  if (changed < 0) return { title: '', side: n.k === 'reveal' ? n.side : undefined };
  return { title: modLine(w, before.mods[changed].m), mod: before.mods[changed].m };
}

export function Report({ w, client, action, picks, item, targets, onDone }: { w: ItemWorld; client: Client; action: Action; picks?: number[]; item: Item; targets: Set<number>; onDone: (after: Item) => void }) {
  const [trail, setTrail] = useState<Rest[]>([]);
  const start = useMemo(() => { const n = expand(w, action, item); return n && settle(n, w, picks); }, [w, action, item, picks]);
  useEffect(() => setTrail([]), [start]);
  if (!start) return null;
  const go = (n: Node) => { const r = settle(n, w, picks); if ('k' in r) setTrail([...trail, r]); else onDone(r); };
  if (!('k' in start)) return <button type="button" className="primary" onClick={() => onDone(start)}>Hecho, siguiente paso</button>;
  const node = trail.at(-1) ?? start;
  return (
    <div className="report">
      {node.k === 'mix' && <Parts w={w} before={trail.length > 1 ? inner(trail.at(-2)!) : item} node={node} kind={action.effect.kind} onPick={go} />}
      {node.k === 'add' && <Entered key={trail.length} w={w} node={node} targets={targets} onPick={(s) => { const rest = restOf(node.add); if (rest) go({ k: 'add', s, add: rest }); else onDone(s); }} />}
      {node.k === 'reveal' && <Offers key={trail.length} w={w} client={client} node={node} targets={targets} onReroll={() => setTrail([...trail, { ...node, echoes: false }])} onPick={onDone} />}
      {trail.length > 0 && <button type="button" className="link" onClick={() => setTrail(trail.slice(0, -1))}>Corregir la respuesta anterior</button>}
    </div>
  );
}

function Parts({ w, before, node, kind, onPick }: { w: ItemWorld; before: Item; node: Extract<Node, { k: 'mix' }>; kind: string; onPick: (n: Node) => void }) {
  const labels = node.parts.map(([p, n]) => ({ p, n, ...partLabel(w, before, n) }));
  const question = labels[0].side ? '¿En qué lado ha caído el mod profanado?' : kind === 'fracture' ? '¿Qué mod ha quedado fracturado?' : kind === 'flux' ? '¿Qué resistencia ha cambiado?' : '¿Qué mod se ha quitado?';
  return (
    <>
      <h3>{question}</h3>
      <div className="answers">
        {labels.map(({ p, n, title, side, mod }, i) => (
          <button type="button" key={i} onClick={() => onPick(n)}>
            <span>{side ? `Un ${sideName(side)}` : title}</span>{mod !== undefined && <SideTag side={w.sideOf(mod)} />}<em>{pct(p)}</em>
          </button>
        ))}
      </div>
    </>
  );
}

interface Candidate { m: number; p: number }

function Candidates({ w, list, targets, query, onPick }: { w: ItemWorld; list: Candidate[]; targets: Set<number>; query: string; onPick: (m: number) => void }) {
  const shown = list.filter(({ m }) => matches(`${w.pool.mods[m].text} ${w.pool.mods[m].name} ${sideName(w.sideOf(m))}`, query))
    .sort((a, b) => Number(targets.has(b.m)) - Number(targets.has(a.m)) || b.p - a.p);
  return (
    <div className="answers scroll">
      {shown.map(({ m, p }) => (
        <button type="button" key={m} className={targets.has(m) ? 'wanted' : ''} onClick={() => onPick(m)}>
          <span><ModText text={w.pool.mods[m].text} /></span><SideTag side={w.sideOf(m)} /><em>{pct(p)}</em>
        </button>
      ))}
      {!shown.length && <p className="empty">Ningún mod posible coincide. Prueba con otra palabra.</p>}
    </div>
  );
}

function Entered({ w, node, targets, onPick }: { w: ItemWorld; node: Extract<Node, { k: 'add' }>; targets: Set<number>; onPick: (s: Item) => void }) {
  const [query, setQuery] = useState('');
  const adds = useMemo(() => w.adds(node.s, node.add).map(([p, s]) => ({ p, s, m: s.mods.at(-1)!.m })), [w, node]);
  return (
    <>
      <h3>{restOf(node.add) ? `Han entrado varios mods. ¿Cuál es ${node.add.side ? `el primer ${sideName(node.add.side)}` : 'el primero'}?` : '¿Qué mod ha entrado?'}</h3>
      <input type="search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca por texto o nombre: vida, fire, 41…" aria-label="Buscar el mod que ha entrado" />
      <Candidates w={w} list={adds} targets={targets} query={query} onPick={(m) => onPick(adds.find((x) => x.m === m)!.s)} />
    </>
  );
}

function Offers({ w, client, node, targets, onReroll, onPick }: { w: ItemWorld; client: Client; node: Reveal; targets: Set<number>; onReroll: () => void; onPick: (s: Item) => void }) {
  const [offered, setOffered] = useState<number[]>([]), [query, setQuery] = useState(''), [verdict, setVerdict] = useState<{ best: number; reroll: boolean } | null>(null);
  const list = useMemo(() => w.offers(node.s, node.side, node.floor).map(([p, s]) => ({ p, m: s.mods.at(-1)!.m })), [w, node]);
  useEffect(() => {
    setVerdict(null);
    if (offered.length < Math.min(3, list.length)) return;
    let live = true;
    client.judge(node, offered).then((v) => live && setVerdict(v));
    return () => { live = false; };
  }, [offered, node, client, list.length]);
  const take = (m: number) => onPick({ ...node.s, mods: [...node.s.mods, { m, des: true }] });
  return (
    <>
      <h3>¿Qué tres opciones te ofrece el Pozo de las Almas?</h3>
      {offered.length > 0 && (
        <ul className="offers">
          {offered.map((m) => (
            <li key={m} className={verdict && !verdict.reroll && verdict.best === m ? 'best' : ''}>
              <span><ModText text={w.pool.mods[m].text} /></span>
              {verdict ? <button type="button" onClick={() => take(m)}>{!verdict.reroll && verdict.best === m ? 'Elige esta' : 'He elegido esta'}</button>
                : <button type="button" className="link" onClick={() => setOffered(offered.filter((x) => x !== m))}>Quitar</button>}
            </li>
          ))}
        </ul>
      )}
      {verdict ? (
        <div className="verdict">
          {verdict.reroll ? <><p>Ninguna compensa. Repite las opciones con Abyssal Echoes.</p><button type="button" className="primary" onClick={onReroll}>He repetido, apuntar las nuevas</button></> : <p>La opción marcada es la que más te acerca al objetivo.</p>}
          <button type="button" className="link" onClick={() => setOffered([])}>Me he equivocado al apuntarlas</button>
        </div>
      ) : offered.length < 3 && (
        <>
          <input type="search" autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Opción ${offered.length + 1} de 3`} aria-label={`Opción ${offered.length + 1} de 3`} />
          <Candidates w={w} list={list.filter((x) => !offered.includes(x.m))} targets={targets} query={query} onPick={(m) => { setOffered([...offered, m]); setQuery(''); }} />
        </>
      )}
    </>
  );
}
