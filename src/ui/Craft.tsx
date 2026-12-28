import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Client } from '../client';
import type { Advice, Estimate, RouteStep, Suggestion } from '../engine/advisor';
import type { Action, Item, ItemClassData } from '../engine/types';
import type { Base } from '../engine/parse';
import { NEW_BASE } from '../engine/actions';
import { actionName, explain, instructions, modLine, pct, tally } from '../engine/explain';
import { finishing } from '../engine/finish';
import { Pool } from '../engine/pool';
import { itemProblems } from '../engine/validate';
import { ItemWorld } from '../engine/world';
import { Changes, ItemCard, Step } from './Bits';
import { PasteBox } from './Home';
import { ItemEditor } from './Editors';
import { amount, count, targetText } from './mods';
import { readPaste, useItemPaste } from './paste';
import { Report } from './Report';
import { correct, isManual, itemOf, stepsOf, type Craft as Saved } from './store';

export interface Currency { scarcity: Record<string, number>; icons: Record<string, string> }
type Live = Estimate & { final: boolean };
type Plan = { lucky: boolean; steps: RouteStep[]; ended: boolean };
interface Props { craft: Saved; update: (change: (c: Saved) => Partial<Saved>) => void; base: Base; bases: Base[]; data: ItemClassData; currency: Currency; onAgain: () => void }

/** Cómo queda un ítem en el que no ha entrado ningún mod nuevo. */
function same(before: Item, after: Item): string {
  if (after.mods.length < before.mods.length) return 'un mod menos';
  return after.mods.some((m) => m.frac && !before.mods.find((x) => x.m === m.m)?.frac) ? 'los mismos mods, con uno fracturado' : 'los mismos mods que ahora';
}
const plainName = (u: string) => (u === NEW_BASE ? 'Otra base blanca igual' : u);

export function Craft({ craft, update, base, bases, data, currency, onAgain }: Props) {
  const { ilvl, targets, options, history } = craft, item = itemOf(craft);
  const problem = useMemo(() => ({ data, ilvl, targets, options, scarcity: currency.scarcity }), [data, ilvl, targets, options, currency]);
  const w = useMemo(() => new ItemWorld(new Pool(data, ilvl, targets, options.floorException)), [data, ilvl, targets, options.floorException]);
  const wanted = useMemo(() => new Set(data.mods.flatMap((_, i) => (w.pool.roles[i]?.ok ? [i] : []))), [data, w]);
  const [client, setClient] = useState<Client>(), [advice, setAdvice] = useState<{ item: Item; advice: Advice }>(), [failure, setFailure] = useState('');
  const [chosen, setChosen] = useState<Suggestion>(), [plan, setPlan] = useState<Plan>(), [busy, setBusy] = useState(false), [editing, setEditing] = useState(false);
  const [estimate, setEstimate] = useState<Live>(), [keepOn, setKeepOn] = useState(false), [waiting, setWaiting] = useState<string>();
  const [pasted, setPasted] = useState<{ error: string } | { item: Item; unknown: string[] }>();
  const [tab, setTab] = useState('Materiales'), top = useRef<HTMLElement>(null);

  useEffect(() => { const c = new Client(problem); setClient(c); return () => c.close(); }, [problem]);
  useEffect(() => {
    if (!client) return;
    let live = true;
    setChosen(undefined); setFailure(''); setEstimate(undefined); setPlan(undefined); setPasted(undefined);
    client.advise(item).then((a) => {
      if (!live) return;
      setAdvice({ item, advice: a });
      if (a.status === 'go') client.estimate(item, (e, final) => live && setEstimate({ ...e, final }));
    }, (e: Error) => live && setFailure(e.message));
    return () => { live = false; };
  }, [client, item]);

  const answer = advice?.item === item ? advice.advice : undefined;
  const extra = answer?.status === 'done' && keepOn && !!answer.best, now = extra && answer ? { ...answer, status: 'go' as const } : answer, step = chosen ?? now?.best;
  const st = useMemo(() => w.sketch(item).st, [w, item]), got = targets.map((_, i) => w.pool.slots.filter((x, j) => x.target === i && st[j] === 1).length);
  const missing = targets.filter((t, i) => got[i] < t.count), enough = missing.every((t) => t.optional);

  const summary = JSON.stringify([got, answer ? answer.status === 'done' : craft.done]);
  useEffect(() => { const [g, d] = JSON.parse(summary) as [number[], boolean]; if (JSON.stringify(craft.got) !== JSON.stringify(g) || craft.done !== d) update((c) => ({ got: g, done: d, touched: c.touched })); }, [summary]);

  const done = (action: Action, picks: number[] | undefined, after: Item) => {
    update((c) => ({ history: [...c.history, { action, picks, before: item, after }] }));
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView({ block: 'start' });
  };
  const undo = () => update((c) => ({ history: c.history.slice(0, -1) }));
  const latest = useRef(item);
  latest.current = item;
  const run = async (lucky: boolean) => {
    const asked = item;
    setBusy(true);
    try {
      const steps = await client!.play(item, lucky ? 60 : 400, lucky), end = steps.at(-1)?.after ?? item;
      if (latest.current === asked) setPlan({ lucky, steps, ended: w.sketch(end).st.every((x, i) => x === 1 || w.pool.slots[i].optional) });
    } catch (e) { setFailure(String(e)); }
    setBusy(false);
  };

  const receive = (text: string) => {
    if (editing) return;
    // Sin jugada calculada no hay con qué comparar: se mira al terminar.
    if (!now) { setWaiting(text); return; }
    const moves = step && now?.status === 'go' ? [step, now.best!, ...now.others] : [];
    const r = readPaste(text, bases, base, w, data, item, moves);
    if (r.k === 'match') done(r.move.action, r.move.picks, r.item);
    else setPasted(r.k === 'error' ? { error: r.text } : r);
  };
  useItemPaste(receive);
  useEffect(() => { if (now && waiting) { setWaiting(undefined); receive(waiting); } }, [now, waiting]);
  useEffect(() => {
    const listen = (e: globalThis.KeyboardEvent) => {
      const field = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement ? e.target.value : '';
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.key !== 'z' || field || editing || !history.length) return;
      e.preventDefault(); undo();
    };
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  });

  const note = pasted && <Pasted w={w} data={data} item={item} pasted={pasted} onUse={(x) => update((c) => ({ history: correct(c.history, item, x) }))} onClose={() => setPasted(undefined)} />;
  const last = history.at(-1), restart = step?.action.effect.kind === 'restart';
  return (
    <main className={`craft${now?.status === 'go' ? '' : ' wide'}`} ref={top}>
      <aside className="mine" aria-label="Tu ítem">
        <ItemCard w={w} base={base} item={item} />
        {missing.length > 0 && <><h2>Falta</h2>
          <ul className="missing">{targets.map((t, i) => got[i] < t.count && (
            <li key={t.any[0].type} className={t.optional ? 'maybe' : ''}>{t.any.length > 1 && <b>{t.count - got[i]} de estos: </b>}{targetText(data, t)}
              {(t.optional || w.pool.slots.some((x, j) => x.target === i && st[j] === 2)) && <small>{[t.optional && 'opcional', w.pool.slots.some((x, j) => x.target === i && st[j] === 2) && 'bloqueado por otro mod de su familia'].filter(Boolean).join(', ')}</small>}</li>
          ))}</ul></>}
        <div className="links">
          <button type="button" className="link" onClick={() => setEditing(true)}>Corregir ítem</button>
          <button type="button" className="link" onClick={() => update(() => ({ phase: 'setup' }))}>Cambiar objetivos</button>
        </div>
      </aside>

      <section className="move" aria-label="La jugada">
        {now && now.status !== 'go' && note}
        {failure && <p className="bad" role="alert">No se pudo calcular: {failure}</p>}
        {!now && !failure && <Thinking many={w.pool.slots.length > 4} first={!advice} />}
        {!now && waiting && <p role="status">He guardado el ítem que has pegado. Lo comparo en cuanto termine.</p>}
        {now?.status === 'done' && <Finished cls={base.cls} craft={craft} missing={missing.map((t) => targetText(data, t))} currency={currency} onKeepOn={now.best && (() => setKeepOn(true))} onAgain={onAgain} />}
        {now?.status === 'impossible' && <><h2 className="lead">Desde aquí no se puede llegar</h2><p>Ninguna jugada consigue lo que pides sin cambiar de base. Permite empezar con otra base o pide un tier menor.</p><p><button type="button" className="primary" onClick={() => update(() => ({ phase: 'setup' }))}>Cambiar objetivos</button></p></>}
        {now?.status === 'go' && step && (
          <>
            <p className="where"><b>Paso {stepsOf(craft) + 1}</b><span role="status">{remaining(estimate, extra)}</span></p>
            {enough && <p className="good">Ya tienes lo imprescindible. Puedes parar aquí o buscar lo opcional.</p>}
            {chosen && <p className="alt">Has elegido otra jugada. <button type="button" className="link" onClick={() => setChosen(undefined)}>Volver a la recomendada</button></p>}
            <h2 className="recipe"><span className="sr">Usa </span>{tally(step.action.uses).map(([u, n], i) => <span key={u} className="use"><Icon name={u} icons={currency.icons} />{i > 0 && <span className="sr"> con </span>}{n > 1 && `${n} × `}{plainName(u)}</span>)}</h2>
            {!restart && <Odds step={step} name={(slot) => targetText(data, targets[w.pool.slots[slot].target])} />}
            <ol className="how">{instructions(w, step.action, item, step.picks).map((t, i) => <li key={i}>{t.do}{t.how && <small>{t.how}</small>}</li>)}</ol>
            <p className="why">{explain(w, step, item)}</p>
            {!now.exact && <p className="dim">El cálculo no terminó de afinar. La jugada es válida, pero puede no ser la mejor.</p>}
            {!chosen && now.recovery && !restart && (
              <details className="recovery">
                <summary>{step.hit || step.loss ? 'Si falla, toca' : 'Después toca'} <b>{actionName(now.recovery.next.action)}</b></summary>
                <p>{step.hit || step.loss ? 'Lo más probable: ' : 'El ítem quedará parecido a esto: '}{now.recovery.example.mods.filter((m) => !item.mods.some((x) => x.m === m.m)).map((m) => `entra «${modLine(w, m.m)}»`).join(' y ') || same(item, now.recovery.example)}. {explain(w, now.recovery.next, now.recovery.example)}</p>
              </details>
            )}
          </>
        )}
      </section>

      {now?.status === 'go' && step && client && (
        <section className="report" aria-label="Qué salió">
          {note}
          <Report key={`${history.length}${step.action.id}`} w={w} client={client} action={step.action} picks={step.picks} item={item} targets={wanted} onDone={(after) => done(step.action, step.picks, after)} />
          <p className="tip keys">O copia el ítem en el juego con <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>C</kbd> y pulsa aquí <kbd>Ctrl</kbd>+<kbd>V</kbd>.</p>
          <details className="touch"><summary>Pegar el ítem copiado</summary><PasteBox onText={receive} /></details>
        </section>
      )}
      {last && <div className="last"><div role="status"><Step w={w} entry={last} /></div><button type="button" onClick={undo}>Deshacer <kbd>Ctrl Z</kbd></button></div>}

      {now && <Tabs open={tab} setOpen={setTab} tabs={[
        now.status === 'go' && ['Materiales', <Materials key="m" craft={craft} estimate={estimate} icons={currency.icons} free={extra} />],
        now.status === 'go' && now.others.length > 0 && ['Otras jugadas', <ul key="o" className="others">{[now.best!, ...now.others].map((s) => (
          <li key={s.action.id}><button type="button" aria-pressed={s === step} onClick={() => setChosen(s === now.best ? undefined : s)}>
            <strong>{actionName(s.action)}{s === now.best && <span className="tag">Recomendada</span>}</strong>
            <span>{s.action.effect.kind === 'restart' ? 'Sin azar' : `Acierta ${s.hit ? pct(s.hit) : '0 %'} · pierde algo útil ${s.loss ? pct(s.loss) : '0 %'}${s.ruin > 0 ? ` · inservible ${pct(s.ruin)}` : ''}`}</span>
          </button></li>))}</ul>],
        now.status === 'go' && ['Ruta', <div key="r" className="plan">
          <div className="tools"><button type="button" disabled={busy} onClick={() => run(true)}>Ruta si todo sale bien</button><button type="button" disabled={busy} onClick={() => run(false)}>Simular con azar</button></div>
          {plan ? <>
            <p role="status"><b>{plan.lucky ? `${count(plan.steps.length, 'paso', 'pasos')} si todo sale bien.` : plan.ended ? `Terminado en ${count(plan.steps.length, 'paso', 'pasos')}.` : `Parado tras ${count(plan.steps.length, 'paso', 'pasos')}, sin terminar.`}</b> <span className="dim">{plan.lucky ? 'Se recalcula con cada resultado real.' : 'Es una partida inventada. No cambia tu ítem.'}</span></p>
            <ol className="steps">{plan.steps.map((s, i) => <li key={i}><Step w={w} entry={s} p={s.p} /></li>)}</ol>
          </> : <p className="dim">Mira el camino favorable o una partida de prueba. Tu ítem no cambia.</p>}
        </div>],
        history.length > 0 && [`Historial (${history.length})`, <ol key="h" className="steps" reversed>{history.map((h, i) => <li key={i}><Step w={w} entry={h} /></li>).reverse()}</ol>],
      ]} />}
      {editing && <Fix data={data} ilvl={ilvl} item={item} onClose={() => setEditing(false)} onSave={(x) => { if (JSON.stringify(x) !== JSON.stringify(item)) update((c) => ({ history: correct(c.history, item, x) })); setEditing(false); }} />}
    </main>
  );
}

function Icon({ name, icons }: { name: string; icons: Record<string, string> }) {
  return <span className="icon">{icons[name] && <img src={icons[name]} alt="" loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} />}</span>;
}

function Odds({ step, name }: { step: Suggestion; name: (slot: number) => string }) {
  const { hit, loss, ruin, outcomes } = step, clean = outcomes.filter((o) => o.gained.length && !o.lost.length).reduce((t, o) => t + o.p, 0);
  const by = (key: 'gained' | 'lost') => { const m = new Map<string, number>(); for (const o of outcomes) for (const n of new Set(o[key].map(name))) m.set(n, (m.get(n) ?? 0) + o.p); return [...m].sort((a, b) => b[1] - a[1]).slice(0, 3); };
  const near = hit < 0.3 ? Math.round(1 / hit) : 0, gained = by('gained'), lost = by('lost');
  return (
    <div className="odds">
      <div className="odd good"><b>{hit ? pct(hit) : '—'}</b><span>{hit ? `Acierto${near > 1 ? `, 1 de cada ${near.toLocaleString('es')}` : ''}` : 'No busca un objetivo: prepara la siguiente'}</span></div>
      <div className={`odd ${loss ? 'bad' : 'calm'}`}><b>{loss ? pct(loss) : '0 %'}</b><span>Riesgo de perder algo útil</span></div>
      {ruin > 0 && <div className="odd bad"><b>{pct(ruin)}</b><span>Deja el ítem inservible</span></div>}
      <div className="bar" aria-hidden="true"><i className="g" style={{ width: `${clean * 100}%` }} /><i className="b" style={{ width: `${loss * 100}%` }} /></div>
      {(gained.length > 0 || lost.length > 0) && <ul className="gains">{gained.map(([n, p]) => <li key={n}><b>{pct(p)}</b><span>{n}</span></li>)}{lost.map(([n, p]) => <li key={`-${n}`} className="lose"><b>{pct(p)}</b><span>pierdes {n}</span></li>)}</ul>}
    </div>
  );
}

/** Con pocos crafteos simulados la media baila demasiado para enseñarla. */
const early = (e?: Live): e is undefined => !e || (e.runs < 20 && !e.final);
function remaining(e: Live | undefined, extra: boolean): string {
  if (extra) return 'Buscando lo opcional';
  if (early(e)) return 'Calculando cuántos quedan…';
  if (!e!.runs) return `Ruta muy larga: ${Math.round(e!.mean).toLocaleString('es')} pasos simulados sin terminar`;
  const n = Math.max(1, Math.round(e!.mean)), steps = `${n === 1 ? 'Queda 1' : `Quedan unos ${n.toLocaleString('es')}`} de media${e!.runs < 20 ? ', con poca precisión' : ''}`;
  return e!.failed ? `${steps}. Acaba sin salida el ${pct(e!.failed / e!.runs)} de las veces` : steps;
}

const spent = (craft: Saved) => { const m: Record<string, number> = {}; for (const h of craft.history) if (!isManual(h)) for (const u of h.action.uses) m[u] = (m[u] ?? 0) + 1; return m; };

function Materials({ craft, estimate, icons, free }: { craft: Saved; estimate?: Live; icons: Record<string, string>; free: boolean }) {
  const used = spent(craft), wait = early(estimate), uses = wait || !estimate!.runs ? {} : estimate!.uses;
  const names = [...new Set([...Object.keys(uses), ...Object.keys(used)])].sort((a, b) => (uses[b] ?? 0) - (uses[a] ?? 0) || (used[b] ?? 0) - (used[a] ?? 0));
  const rare = names.filter((n) => !used[n] && uses[n] < 0.5), main = names.filter((n) => !rare.includes(n));
  const table = (list: string[]) => (
    <table className="materials">
      <thead><tr><th scope="col">Material</th><th scope="col">Hacen falta</th><th scope="col">Gastado</th></tr></thead>
      <tbody>{list.map((n) => <tr key={n}><th scope="row"><span><Icon name={n} icons={icons} />{plainName(n)}{n.endsWith(' Catalyst') && ', hasta la calidad máxima'}</span></th><td>{uses[n] ? amount(uses[n]) : wait ? '…' : '0'}</td><td>{used[n] ?? 0}</td></tr>)}</tbody>
    </table>
  );
  const note = free ? 'Ya tienes lo imprescindible. No hay media para lo opcional.' : wait ? 'Calculando cuánto hace falta…' : !estimate!.runs ? 'La ruta es demasiado larga para dar una media.' : 'Media por crafteo, contando desde tu ítem de ahora.';
  return (
    <>
      <p className="dim">{note}</p>
      {main.length > 0 && table(main)}
      {rare.length > 0 && <details><summary>{count(rare.length, 'material más que quizá no uses', 'materiales más que quizá no uses')}</summary>{table(rare)}</details>}
    </>
  );
}

function Tabs({ tabs, open, setOpen }: { tabs: (false | [string, ReactNode])[]; open: string; setOpen: (name: string) => void }) {
  const all = tabs.filter((t): t is [string, ReactNode] => !!t), id = (name: string) => name.replace(/\W.*/, '');
  if (!all.length) return null;
  const at = Math.max(0, all.findIndex(([n]) => id(n) === open));
  const keys = (e: KeyboardEvent) => {
    const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!by) return;
    const next = id(all[(at + by + all.length) % all.length][0]);
    setOpen(next); document.getElementById(`tab-${next}`)?.focus();
  };
  return (
    <section className="more">
      <div role="tablist" aria-label="Más sobre el crafteo" onKeyDown={keys}>{all.map(([n], i) => <button type="button" role="tab" key={id(n)} id={`tab-${id(n)}`} aria-selected={i === at} aria-controls="tab-panel" tabIndex={i === at ? 0 : -1} onClick={() => setOpen(id(n))}>{n}</button>)}</div>
      <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${id(all[at][0])}`}>{all[at][1]}</div>
    </section>
  );
}

function Pasted({ w, data, item, pasted, onUse, onClose }: { w: ItemWorld; data: ItemClassData; item: Item; pasted: { error: string } | { item: Item; unknown: string[] }; onUse: (i: Item) => void; onClose: () => void }) {
  if ('error' in pasted) return <div className="note" role="alert"><p>{pasted.error}</p><button type="button" onClick={onClose}>Vale</button></div>;
  return (
    <div className="note" role="alert">
      <p><b>Ese ítem no sale de esta jugada.</b> Cambia esto:</p>
      <p><Changes w={w} before={item} after={pasted.item} /></p>
      {pasted.unknown.length > 0 && <p>Sin reconocer: {pasted.unknown.join('; ')}</p>}
      {itemProblems(data, pasted.item).map((p) => <p key={p}>{p}</p>)}
      <div className="tools"><button type="button" className="primary" onClick={() => onUse(pasted.item)}>Usar el ítem copiado</button><button type="button" onClick={onClose}>Descartar</button></div>
    </div>
  );
}

function Fix({ data, ilvl, item, onSave, onClose }: { data: ItemClassData; ilvl: number; item: Item; onSave: (i: Item) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), [draft, setDraft] = useState(item), problems = itemProblems(data, draft);
  useEffect(() => { box.current!.showModal(); }, []);
  return (
    <dialog ref={box} onClose={onClose} aria-labelledby="fix">
      <h2 id="fix">Corregir ítem</h2>
      <p className="dim">Déjalo como está en el juego. Puedes deshacerlo.</p>
      <ItemEditor data={data} ilvl={ilvl} item={draft} onChange={setDraft} />
      {problems.map((p) => <p className="bad" key={p}>{p}</p>)}
      <div className="tools"><button type="button" className="primary" disabled={problems.length > 0} onClick={() => onSave(draft)}>Guardar</button><button type="button" onClick={onClose}>Cancelar</button></div>
    </dialog>
  );
}

function Thinking({ many, first }: { many: boolean; first: boolean }) {
  const [s, setS] = useState(0);
  useEffect(() => { const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  return <div className="thinking" role="status"><h2 className="lead">Calculando la jugada</h2>{first && <p>Comparo todas las rutas. {many ? 'Con tantos objetivos puede tardar unos 15 segundos' : 'Tarda unos segundos'}, solo la primera vez.</p>}<p className="dim" aria-hidden="true">{s > 1 && `${s} s`}</p><div className="wait" /></div>;
}

function Finished({ cls, craft, missing, currency, onKeepOn, onAgain }: { cls: string; craft: Saved; missing: string[]; currency: Currency; onKeepOn?: () => void; onAgain: () => void }) {
  const steps = stepsOf(craft), used = Object.entries(spent(craft)).sort((a, b) => b[1] - a[1]);
  return (
    <div className="finished">
      <h2 className="lead">Ítem terminado</h2>
      <p>Tiene {missing.length ? 'todo lo imprescindible' : 'todos los mods que pedías'}{steps ? `, en ${count(steps, 'paso', 'pasos')}` : ''}.</p>
      {missing.length > 0 && <p>Falta lo opcional: {missing.join('; ')}. Te sugiero parar: buscarlo gasta mucho o arriesga lo que tienes. {onKeepOn && <button type="button" className="link" onClick={onKeepOn}>Buscarlo de todas formas</button>}</p>}
      <div className="tools"><button type="button" className="primary" onClick={onAgain}>Craftear otro igual</button></div>
      <div className="split">
        <div><h3>Para rematarlo, en este orden</h3>
          <ol className="how">
            {finishing(cls).map((t) => <li key={t}>{t}</li>)}
          </ol></div>
        {used.length > 0 && <div><h3>Lo que has gastado</h3><ul className="spent">{used.map(([n, k]) => <li key={n}><Icon name={n} icons={currency.icons} />{plainName(n)}<b>{k}</b></li>)}</ul></div>}
      </div>
    </div>
  );
}
