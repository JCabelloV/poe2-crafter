import { useEffect, useMemo, useRef, useState } from 'react';
import { Client } from '../client';
import type { Advice, Estimate, RouteStep, Suggestion } from '../engine/advisor';
import type { Action, Item, ItemClassData, ItemMod, Mode, Options, Side, Target } from '../engine/types';
import { actionName, explain, flags, instructions, modLine, pct, sideName, tally } from '../engine/explain';
import { parseHeader, parseMods, type Base } from '../engine/parse';
import { isMark, Pool, withBase } from '../engine/pool';
import { itemProblems, targetProblems } from '../engine/validate';
import { ItemWorld } from '../engine/world';
import { choiceText, ItemEditor, RARITIES, SIDES, TargetEditor } from './Editors';
import { matches, ModText } from './ModPicker';
import { Report } from './Report';

const CLASSES: Record<string, string> = {
  'One Hand Sword': 'Espada de una mano', 'Two Hand Sword': 'Espada a dos manos', 'One Hand Axe': 'Hacha de una mano', 'Two Hand Axe': 'Hacha a dos manos', 'One Hand Mace': 'Maza de una mano', 'Two Hand Mace': 'Maza a dos manos',
  Dagger: 'Daga', Claw: 'Garra', Flail: 'Mangual', Spear: 'Lanza', Bow: 'Arco', Crossbow: 'Ballesta', Quiver: 'Carcaj', Wand: 'Varita', Staff: 'Báculo', Warstaff: 'Bastón de combate', Sceptre: 'Cetro', Talisman: 'Talismán', TrapTool: 'Trampa',
  'Body Armour': 'Armadura de cuerpo', Helmet: 'Casco', Gloves: 'Guantes', Boots: 'Botas', Focus: 'Foco', Buckler: 'Broquel', Targe: 'Tarja', CrestShield: 'Escudo blasonado', TowerShield: 'Escudo de torre', Ring: 'Anillo', Amulet: 'Amuleto', Belt: 'Cinturón', Jewel: 'Joya',
};
const BLANK: Item = { rarity: 0, mods: [] };

interface Entry { action: Action; picks?: number[]; before: Item; after: Item }
interface Saved { base: string; ilvl: number; item: Item; targets: Target[]; options: Options; history: Entry[] | null; built: string }
interface Index { version: string; league: string; built: string; bases: Base[] }
interface Currency { scarcity: Record<string, number>; icons: Record<string, string> }

const KEY = 'poe2-crafter-2';
const restore = (): Saved | null => { try { return JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { return null; } };
const json = <T,>(file: string): Promise<T> => fetch(`./data/${file}`).then((r) => { if (!r.ok) throw new Error(`No se pudo cargar ${file}`); return r.json(); });

export function App() {
  const [index, setIndex] = useState<Index>(), [currency, setCurrency] = useState<Currency>(), [failure, setFailure] = useState('');
  useEffect(() => { Promise.all([json<Index>('index.json'), json<Currency>('currency.json')]).then(([i, c]) => { setIndex(i); setCurrency(c); }, (e: Error) => setFailure(e.message)); }, []);
  if (failure) return <p className="boot">{failure}. Recarga la página.</p>;
  if (!index || !currency) return <p className="boot">Cargando los mods del juego…</p>;
  return <Bench index={index} currency={currency} />;
}

function Bench({ index, currency }: { index: Index; currency: Currency }) {
  // Los índices de mods cambian al regenerar los datos: lo guardado con otra versión no sirve.
  const [saved] = useState(() => { const s = restore(); return s?.built === index.built ? s : null; });
  const [baseName, setBaseName] = useState(saved?.base ?? 'Vile Robe'), [ilvl, setIlvl] = useState(saved?.ilvl ?? 82);
  const [item, setItem] = useState<Item>(saved?.item ?? BLANK), [targets, setTargets] = useState<Target[]>(saved?.targets ?? []);
  const [options, setOptions] = useState<Options>(saved?.options ?? { mode: 'fast', floorException: true, allowRestart: true });
  const [history, setHistory] = useState<Entry[] | null>(saved?.history ?? null);
  const [loaded, setLoaded] = useState<{ file: string; data: ItemClassData }>();
  const base = index.bases.find((b) => b.name === baseName) ?? index.bases[0];
  const data = useMemo(() => (loaded?.file === base.file ? withBase(loaded.data, base.implicits) : undefined), [loaded, base]);

  useEffect(() => { let live = true; json<ItemClassData>(base.file).then((d) => live && setLoaded({ file: base.file, data: d })); return () => { live = false; }; }, [base.file]);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify({ base: base.name, ilvl, item, targets, options, history, built: index.built } satisfies Saved)); }, [base.name, ilvl, item, targets, options, history, index.built]);

  const changeBase = (b: Base) => { if (b.file !== base.file) { setItem(BLANK); setTargets([]); } setBaseName(b.name); };
  const paste = async (text: string): Promise<string> => {
    const head = parseHeader(text, index.bases);
    if (typeof head === 'string') return head;
    const d = await json<ItemClassData>(head.base.file), { item: read, unknown } = parseMods(text, head.rarity, withBase(d, head.base.implicits));
    if (head.base.file !== base.file) setTargets([]);
    setLoaded({ file: head.base.file, data: d }); setBaseName(head.base.name); setIlvl(head.ilvl); setItem(read);
    return `${head.base.name} cargado con ${read.mods.length} mods.${unknown.length ? ` No he reconocido: ${unknown.join('; ')}. Añádelos a mano si son prefijos o sufijos.` : ''}`;
  };

  return (
    <div className="page">
      <header>
        <h1>Crafteo paso a paso</h1>
        <p>Path of Exile 2 · {index.version} · {index.league}</p>
      </header>
      {history
        ? data && <Craft {...{ base, data, ilvl, targets, options, history, setHistory, setTargets, currency }} start={item} onExit={() => setHistory(null)} />
        : <Setup {...{ index, base, changeBase, ilvl, setIlvl, item, setItem, targets, setTargets, options, setOptions, data, paste }} onStart={() => setHistory([])} />}
      <footer>
        Los pesos de los mods son estimaciones de la comunidad publicadas por <a href="https://poe2db.tw/us/" target="_blank" rel="noreferrer">poe2db</a> (CC BY-NC-SA). El juego no publica los oficiales. Sin relación con Grinding Gear Games.
      </footer>
    </div>
  );
}

function BaseSelect({ index, base, onChange }: { index: Index; base: Base; onChange: (b: Base) => void }) {
  const [query, setQuery] = useState(''), [open, setOpen] = useState(false);
  const shown = useMemo(() => index.bases.filter((b) => matches(`${b.name} ${CLASSES[b.cls]} ${b.cls}`, query)).sort((a, b) => b.req - a.req), [index, query]);
  return (
    <div className="picker" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <input type="search" aria-label="Buscar base" placeholder="Busca otra base: espada, anillo, Jade Tiara…" value={query} onFocus={() => setOpen(true)} onChange={(e) => { setQuery(e.target.value); setOpen(true); }} />
      {open && (
        <div className="options" tabIndex={-1}>
          {shown.slice(0, 80).map((b) => <button type="button" key={b.name + b.file} className={b === base ? 'on' : ''} onClick={() => { onChange(b); setQuery(''); setOpen(false); }}><span>{b.name}</span><small>{CLASSES[b.cls]} · nivel {b.req}</small></button>)}
          {!shown.length && <p className="empty">Ninguna base coincide. Los ítems únicos no aparecen porque sus mods no se craftean.</p>}
        </div>
      )}
    </div>
  );
}

interface SetupProps {
  index: Index; base: Base; changeBase: (b: Base) => void; ilvl: number; setIlvl: (n: number) => void; item: Item; setItem: (i: Item) => void;
  targets: Target[]; setTargets: (t: Target[]) => void; options: Options; setOptions: (o: Options) => void; data?: ItemClassData; paste: (t: string) => Promise<string>; onStart: () => void;
}

function Setup({ index, base, changeBase, ilvl, setIlvl, item, setItem, targets, setTargets, options, setOptions, data, paste, onStart }: SetupProps) {
  const [message, setMessage] = useState('');
  const problems = data ? [...itemProblems(data, item), ...targetProblems(data, ilvl, targets)] : [];
  return (
    <main className="setup">
      <section>
        <h2>Tu ítem</h2>
        <div className="base">
          <div><strong>{base.name}</strong><span>{CLASSES[base.cls]}, nivel {base.req}{base.implicits.length > 0 && `. ${base.implicits.join(', ')}`}</span></div>
          <label>Nivel de ítem<input type="number" min={1} max={100} value={ilvl} onChange={(e) => setIlvl(Math.max(1, Math.min(100, Number(e.target.value))))} /></label>
        </div>
        <BaseSelect index={index} base={base} onChange={changeBase} />
        <details className="paste">
          <summary>Pegar un ítem copiado del juego</summary>
          <p>Con el cursor sobre el ítem pulsa Ctrl+Alt+C y pégalo aquí. El juego tiene que estar en inglés.</p>
          <textarea rows={4} aria-label="Texto del ítem" onChange={(e) => { const box = e.target; if (box.value.trim()) paste(box.value).then((m) => { setMessage(m); }); }} />
          {message && <p role="status">{message}</p>}
        </details>
        <h2>Mods que tiene ahora</h2>
        {data && <ItemEditor data={data} ilvl={ilvl} item={item} onChange={setItem} />}
      </section>
      <section>
        <h2>Mods que quieres</h2>
        <p className="hint">Si te sirven varios, pulsa «También me vale otro». Marca «Opcional» lo que no merezca arriesgar el ítem.</p>
        {data && <TargetEditor data={data} ilvl={ilvl} targets={targets} onChange={setTargets} />}
        <h2>Cómo decidir</h2>
        <fieldset>
          <legend className="sr">Prioridad</legend>
          {([['fast', 'Menos pasos', 'Usa la jugada con más acierto, aunque gaste currency escasa.'], ['saver', 'Gastar menos currency rara', 'Prefiere currency común. La ruta suele ser bastante más larga.']] as [Mode, string, string][]).map(([mode, name, note]) => (
            <label className="choice" key={mode}><input type="radio" name="mode" checked={options.mode === mode} onChange={() => setOptions({ ...options, mode })} /><span>{name}<small>{note}</small></span></label>
          ))}
          <label className="choice"><input type="checkbox" checked={options.allowRestart} onChange={(e) => setOptions({ ...options, allowRestart: e.target.checked })} /><span>Puedo empezar con otra base igual<small>Desmárcalo si solo tienes este ítem.</small></span></label>
          <label className="choice"><input type="checkbox" checked={options.floorException} onChange={(e) => setOptions({ ...options, floorException: e.target.checked })} /><span>Aplicar la excepción de nivel mínimo<small>Según el texto del juego, un mod sin tiers altos todavía puede salir con orbes Greater y Perfect.</small></span></label>
        </fieldset>
        {problems.map((p) => <p className="problem" role="alert" key={p}>{p}</p>)}
        <button type="button" className="primary big" disabled={!data || !targets.length || problems.length > 0} onClick={onStart}>Empezar a craftear</button>
        {!targets.length && <p className="hint">Añade al menos un mod que quieras.</p>}
      </section>
    </main>
  );
}

function ItemCard({ w, base, item, title }: { w: ItemWorld; base: Base; item: Item; title?: string }) {
  return (
    <div className={`item r${item.rarity}`}>
      <p className="item-name">{title ?? base.name}<small>{RARITIES[item.rarity]}</small></p>
      {SIDES.map((side) => [...item.mods.filter((m) => w.sideOf(m.m) === side).map((m, i) => (
        <div key={side + i} className={`mod${m.frac ? ' frac' : m.des ? ' des' : m.craft ? ' craft' : ''}${w.pool.roles[m.m]?.ok ? ' ok' : ''}`}>
          <span><ModText text={isMark(w.pool.mods[m.m]) ? 'Mark of the Abyssal Lord' : w.pool.mods[m.m].text} /></span>
          <small>{[sideName(side), ...flags(m)].join(', ')}</small>
        </div>
      )), ...Array.from({ length: Math.max(0, w.cap(item, side) - item.mods.filter((m) => w.sideOf(m.m) === side).length) }, (_, i) => <div className="mod free" key={`${side}e${i}`}>Hueco de {sideName(side)} libre</div>)])}
      {item.rarity === 0 && <p className="empty">Sin mods</p>}
    </div>
  );
}

function Uses({ action, icons }: { action: Action; icons: Record<string, string> }) {
  return <ul className="uses">{tally(action.uses).map(([u, n]) => <li key={u}>{icons[u] && <img src={icons[u]} alt="" width={36} height={36} loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} />}<span>{n > 1 && `${n} × `}{actionName({ ...action, uses: [u] })}</span></li>)}</ul>;
}

interface CraftProps {
  base: Base; data: ItemClassData; ilvl: number; targets: Target[]; options: Options; start: Item; history: Entry[]; setHistory: (h: Entry[] | null) => void;
  setTargets: (t: Target[]) => void; currency: Currency; onExit: () => void;
}

function Craft({ base, data, ilvl, targets, options, start, history, setHistory, currency, onExit }: CraftProps) {
  const problem = useMemo(() => ({ data, ilvl, targets, options, scarcity: currency.scarcity }), [data, ilvl, targets, options, currency]);
  const w = useMemo(() => new ItemWorld(new Pool(data, ilvl, targets, options.floorException)), [data, ilvl, targets, options.floorException]);
  const wanted = useMemo(() => new Set(data.mods.flatMap((_, i) => (w.pool.roles[i]?.ok ? [i] : []))), [data, w]);
  const [client, setClient] = useState<Client>(), [advice, setAdvice] = useState<{ item: Item; advice: Advice }>(), [failure, setFailure] = useState('');
  const [chosen, setChosen] = useState<Suggestion>(), [plan, setPlan] = useState<{ title: string; steps: RouteStep[]; ended: boolean }>(), [busy, setBusy] = useState(false), [editing, setEditing] = useState<Item>();
  const [estimate, setEstimate] = useState<Estimate & { final: boolean }>();
  const [keepOn, setKeepOn] = useState<Item>();
  const top = useRef<HTMLElement>(null);
  const item = history.at(-1)?.after ?? start;

  useEffect(() => { const c = new Client(problem); setClient(c); setPlan(undefined); return () => c.close(); }, [problem]);
  useEffect(() => {
    if (!client) return;
    let live = true;
    setChosen(undefined); setFailure(''); setEstimate(undefined);
    client.advise(item).then((a) => {
      if (!live) return;
      setAdvice({ item, advice: a });
      if (a.status === 'go') client.estimate(item, (e, final) => live && setEstimate({ ...e, final }));
    }, (e: Error) => live && setFailure(e.message));
    return () => { live = false; };
  }, [client, item]);

  const answer = advice?.item === item ? advice.advice : undefined;
  const now = answer?.status === 'done' && keepOn === item && answer.best ? { ...answer, status: 'go' as const } : answer, step = chosen ?? now?.best;
  const st = w.sketch(item).st;
  const done = (action: Action, picks: number[] | undefined, after: Item) => { setHistory([...history, { action, picks, before: item, after }]); setPlan(undefined); top.current?.scrollIntoView({ block: 'nearest' }); };
  const run = async (lucky: boolean) => {
    setBusy(true);
    try {
      const steps = await client!.play(item, lucky ? 60 : 400, lucky), end = steps.at(-1)?.after ?? item, ended = w.sketch(end).st.every((x, i) => x === 1 || w.pool.slots[i].optional);
      setPlan({ title: lucky ? 'Ruta si todo sale bien' : ended ? `Simulación terminada en ${steps.length} pasos` : `Simulación parada en ${steps.length} pasos sin terminar`, steps, ended });
    } catch (e) { setFailure(String(e)); }
    setBusy(false);
  };

  return (
    <main className="craft" ref={top}>
      <aside>
        <ItemCard w={w} base={base} item={item} />
        <h2>Objetivos</h2>
        <ul className="goals">
          {targets.map((t, i) => <Goal key={t.any[0].type} data={data} target={t} have={w.pool.slots.flatMap((x, j) => (x.target === i ? [st[j]] : []))} />)}
        </ul>
        {editing ? (
          <div className="fix"><h2>Corregir el ítem</h2><ItemEditor data={data} ilvl={ilvl} item={editing} onChange={setEditing} />
            {itemProblems(data, editing).map((p) => <p className="problem" key={p}>{p}</p>)}
            <button type="button" disabled={itemProblems(data, editing).length > 0} onClick={() => { setHistory([...history, { action: { id: 'manual', uses: ['Corrección a mano'], from: item.rarity, to: editing.rarity, effect: { kind: 'restart' } }, before: item, after: editing }]); setEditing(undefined); }}>Guardar</button> <button type="button" className="link" onClick={() => setEditing(undefined)}>Cancelar</button></div>
        ) : <button type="button" className="link" onClick={() => setEditing(item)}>El ítem no coincide con el mío</button>}
        <button type="button" className="link" onClick={onExit}>Cambiar ítem u objetivos</button>
      </aside>

      <section className="step">
        {failure && <p className="problem" role="alert">No se pudo calcular: {failure}</p>}
        {!now && !failure && <Thinking many={w.pool.slots.length > 4} first={!advice} />}
        {now?.status === 'done' && <Finished steps={history.length} missing={targets.filter((_, i) => w.pool.slots.some((x, j) => x.target === i && st[j] !== 1)).map((t) => t.any.map((c) => choiceText(data, c)).join(' o '))} onKeepOn={now.best && (() => setKeepOn(item))} />}
        {now?.status === 'impossible' && <div><h2>No hay forma de llegar desde aquí</h2><p>Con este ítem y sin cambiar de base, ninguna jugada consigue lo que pides. Permite empezar con otra base o pide un tier menor.</p></div>}
        {now?.status === 'go' && step && (
          <>
            {st.every((x, i) => x === 1 || w.pool.slots[i].optional) && <p className="enough">Ya tienes todo lo imprescindible. Puedes parar aquí o seguir buscando lo opcional.</p>}
            <p className="count">Paso {history.length + 1}<span>{remaining(estimate)}</span></p>
            <h2 className="move">{actionName(step.action)}</h2>
            <Uses action={step.action} icons={currency.icons} />
            <ol className="how">{instructions(w, step.action, item, step.picks).map((t) => <li key={t}>{t}</li>)}</ol>
            <p className="why">{explain(w, step, item)}</p>
            {step.action.effect.kind !== 'restart' && <dl className="odds"><div><dt>Consigue un objetivo</dt><dd>{step.hit ? pct(step.hit) : 'No lo busca'}</dd></div><div className={step.loss ? 'bad' : ''}><dt>Pierde un mod bueno</dt><dd>{step.loss ? pct(step.loss) : 'Imposible'}</dd></div>{step.ruin > 0 && <div className="bad"><dt>Deja el ítem inservible</dt><dd>{pct(step.ruin)}</dd></div>}</dl>}
            {!now.exact && <p className="hint">El cálculo no terminó de afinar esta ruta. La jugada es válida, pero puede no ser la mejor.</p>}
            {client && <Report key={history.length + step.action.id} w={w} client={client} action={step.action} picks={step.picks} item={item} targets={wanted} onDone={(after) => done(step.action, step.picks, after)} />}
            {!chosen && now.recovery && step.action.effect.kind !== 'restart' && (
              <div className="recovery">
                <h3>{step.hit || step.loss ? 'Si no sale lo que buscas' : 'Y después'}</h3>
                <p>{step.hit || step.loss ? 'Lo más probable es acabar así: ' : 'El ítem quedará parecido a esto: '}{now.recovery.example.mods.filter((m) => !item.mods.some((x) => x.m === m.m)).map((m) => `entra «${modLine(w, m.m)}»`).join(' y ') || 'con un mod menos'}. Entonces toca <strong>{actionName(now.recovery.next.action)}</strong>.</p>
                <p>{explain(w, now.recovery.next, now.recovery.example)}</p>
              </div>
            )}
            {now.others.length > 0 && (
              <details className="others">
                <summary>Otras jugadas posibles</summary>
                {[now.best!, ...now.others].filter((s) => s !== step).map((s) => <button type="button" key={s.action.id} onClick={() => setChosen(s === now.best ? undefined : s)}><strong>{actionName(s.action)}</strong><span>{explain(w, s, item)}</span>{s.action.effect.kind !== 'restart' && <small>Acierta {pct(s.hit)}, pierde un mod bueno {s.loss ? pct(s.loss) : '0 %'}{s.ruin > 0 && `, deja el ítem inservible ${pct(s.ruin)}`}</small>}</button>)}
              </details>
            )}
            <div className="tools"><button type="button" disabled={busy} onClick={() => run(true)}>Ver la ruta completa</button><button type="button" disabled={busy} onClick={() => run(false)}>Simular el crafteo con azar</button></div>
          </>
        )}
        {plan && (
          <div className="plan">
            <h2>{plan.title}</h2>
            <p className="hint">{plan.title.startsWith('Ruta') ? 'Es solo el camino favorable. Tras cada resultado real, la ruta se vuelve a calcular.' : 'Una partida de dados inventada. No cambia tu ítem.'}</p>
            <ol>{plan.steps.map((s, i) => <Step key={i} w={w} {...s} />)}</ol>
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section className="history">
          <h2>Lo que llevas hecho</h2>
          <button type="button" onClick={() => setHistory(history.slice(0, -1))}>Deshacer el último paso</button>
          <ol>{history.map((h, i) => <Step key={i} w={w} {...h} />)}</ol>
        </section>
      )}
    </main>
  );
}

/** Con pocos crafteos simulados la media baila demasiado para enseñarla. */
function remaining(e?: Estimate & { final: boolean }): string {
  if (!e || (e.runs < 20 && !e.final)) return 'Calculando cuántos quedan…';
  if (!e.runs) return `Ruta muy larga: ${Math.round(e.mean).toLocaleString('es')} pasos simulados sin terminar`;
  const n = Math.max(1, Math.round(e.mean)), steps = `Quedan unos ${n.toLocaleString('es')} de media${e.runs < 20 ? ', con poca precisión' : ''}`;
  return e.failed ? `${steps}. Acaba sin salida el ${pct(e.failed / e.runs)} de las veces` : steps;
}

function Step({ w, action, before, after, p }: { w: ItemWorld; action: Action; before: Item; after: Item; p?: number }) {
  const same = (a: ItemMod, b: ItemMod) => a.m === b.m && !!a.frac === !!b.frac;
  const out = action.id !== 'manual' && action.effect.kind === 'restart' ? [] : before.mods.filter((m) => !after.mods.some((x) => same(x, m))), into = after.mods.filter((m) => !before.mods.some((x) => same(x, m)));
  return (
    <li>
      <strong>{actionName(action)}</strong>{p !== undefined && p < 0.9995 && <em>{pct(p)}</em>}
      {out.map((m, i) => <span className="minus" key={`o${i}`}>− {modLine(w, m.m)}</span>)}
      {into.map((m, i) => <span className={w.pool.roles[m.m]?.ok ? 'plus ok' : 'plus'} key={`i${i}`}>+ {modLine(w, m.m)}{m.frac ? ' (fracturado)' : ''}</span>)}
    </li>
  );
}

function Thinking({ many, first }: { many: boolean; first: boolean }) {
  const [s, setS] = useState(0);
  useEffect(() => { const t = setInterval(() => setS((x) => x + 1), 1000); return () => clearInterval(t); }, []);
  return <div className="thinking" role="status"><h2>Calculando la mejor jugada</h2><p>{first ? `Comparo todas las jugadas en cada situación posible. ${many ? 'Con tantos objetivos puede tardar hasta medio minuto' : 'Tarda unos segundos'} y solo pasa la primera vez.` : 'Un momento.'} {s > 1 && `${s} s`}</p><div className="bar" /></div>;
}

function Goal({ data, target, have }: { data: ItemClassData; target: Target; have: number[] }) {
  const n = have.filter((x) => x === 1).length, ok = n >= target.count;
  const state = ok ? 'conseguido' : have.includes(2) ? 'bloqueado por otro mod de su familia' : target.count > 1 ? `${n} de ${target.count}` : 'falta';
  return (
    <li className={ok ? 'ok' : ''}><span aria-hidden="true">{ok ? '✓' : '·'}</span>
      <div>
        {target.any.length > 1 && <b>{target.count} de estos:</b>}
        {target.any.map((c) => <span className="line" key={c.type}>{choiceText(data, c)}</span>)}
        <small>{sideName(target.any[0].type[0] as Side)}{target.optional && ', opcional'}, {state}</small>
      </div>
    </li>
  );
}

function Finished({ steps, missing, onKeepOn }: { steps: number; missing: string[]; onKeepOn?: () => void }) {
  return (
    <div className="finished">
      <h2>Ítem terminado</h2>
      <p>Tiene {missing.length ? 'todo lo imprescindible' : 'todos los mods que pedías'}{steps ? `, en ${steps} ${steps === 1 ? 'paso' : 'pasos'}` : ''}.</p>
      {missing.length > 0 && <p>Falta lo opcional: {missing.join('; ')}. Te sugiero parar, porque buscarlo gasta mucho o arriesga lo que ya tienes. {onKeepOn && <button type="button" className="link" onClick={onKeepOn}>Buscarlo de todas formas</button>}</p>}
      <p>Para rematarlo, en este orden:</p>
      <ol>
        <li>Sube la calidad con la currency de su tipo.</li>
        <li>Usa Divine Orb si los valores han salido bajos. Cambia los números dentro del tier, no los mods.</li>
        <li>Añade huecos con Artificer’s Orb y coloca las runas.</li>
        <li>Vaal Orb solo si aceptas el riesgo. Corrompe el ítem y ya no podrás craftearlo.</li>
      </ol>
    </div>
  );
}
