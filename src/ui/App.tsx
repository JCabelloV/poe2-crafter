import { useEffect, useMemo, useRef, useState } from 'react';
import type { ItemClassData } from '../engine/types';
import { parseHeader, parseMods, type Base } from '../engine/parse';
import { templateTargets, type Template } from '../engine/templates';
import { withBase, withRunes } from '../engine/pool';
import { targetProblems } from '../engine/validate';
import { Seal } from './Bits';
import { Craft, type Currency } from './Craft';
import { CraftList, Home } from './Home';
import { Mechanics } from './Mechanics';
import { useItemPaste } from './paste';
import { Prepare } from './Prepare';
import { BLANK, create, nameOf, nextName, rebase, useCrafts, withItem, type Craft as Saved } from './store';

interface Index { version: string; league: string; built: string; bases: Base[] }

const json = <T,>(file: string): Promise<T> => fetch(`./data/${file}`).catch(() => { throw new Error('No hay conexión con la app'); }).then((r) => { if (!r.ok) throw new Error(`No se pudo cargar ${file}`); return r.json(); });
const classes = new Map<string, Promise<ItemClassData>>();
function classData(file: string): Promise<ItemClassData> {
  let d = classes.get(file);
  if (!d) { d = json<ItemClassData>(file); classes.set(file, d); d.catch(() => classes.delete(file)); }
  return d;
}

export function App() {
  const [ready, setReady] = useState<{ index: Index; currency: Currency }>(), [failure, setFailure] = useState('');
  useEffect(() => { Promise.all([json<Index>('index.json'), json<Currency>('currency.json')]).then(([index, currency]) => setReady({ index, currency }), (e: Error) => setFailure(e.message)); }, []);
  if (failure) return <p className="boot" role="alert">{failure}. Recarga la página.</p>;
  return ready ? <Bench {...ready} /> : <p className="boot">Cargando los mods del juego…</p>;
}

function Bench({ index, currency }: { index: Index; currency: Currency }) {
  const store = useCrafts(index.built), { current: craft, add } = store;
  const [loaded, setLoaded] = useState<{ file: string; data?: ItemClassData; error?: string }>(), [note, setNote] = useState<{ id?: string; text: string }>();
  const setNotice = (text: string, id = craft?.id) => setNote({ id, text }), notice = note && note.id === craft?.id ? note.text : '';
  const base = index.bases.find((b) => b.name === craft?.base) ?? index.bases[0], file = craft && base.file;
  useEffect(() => {
    if (!file) return;
    let live = true;
    classData(file).then((data) => live && setLoaded({ file, data }), (e: Error) => live && setLoaded({ file, error: e.message }));
    return () => { live = false; };
  }, [file]);
  useEffect(() => setNote((n) => (n && n.id === craft?.id ? n : undefined)), [craft?.id]);
  useEffect(() => { window.scrollTo(0, 0); }, [craft?.id, craft?.phase]);
  useEffect(() => { document.title = craft ? `${nameOf(craft)} · Crafteo PoE 2` : 'Crafteo paso a paso · Path of Exile 2'; }, [craft]);
  const here = loaded?.file === file ? loaded : undefined, raw = here?.data, runes = craft?.options.runes, data = useMemo(() => raw && withRunes(withBase(raw, base.implicits), runes), [raw, base, runes]);

  const template = async (t: Template, go: boolean): Promise<string | void> => {
    try {
      const b = index.bases.find((x) => x.name === t.base);
      if (!b) return `No encuentro la base ${t.base}.`;
      const d = withBase(await classData(b.file), b.implicits), targets = templateTargets(d, t);
      add(create(index.built, { base: b.name, name: t.name, ilvl: t.ilvl, targets, phase: go && !targetProblems(d, t.ilvl, targets).length ? 'craft' : 'setup' }));
    } catch (e) { return e instanceof Error && e.message.includes('no existe el mod') ? 'Esta plantilla pide un mod que ya no existe en el juego.' : 'No se pudo cargar. Prueba otra vez.'; }
  };
  const paste = async (text: string) => {
    const head = parseHeader(text, index.bases);
    if (typeof head === 'string') { setNotice(head); return; }
    try {
      const d = withBase(await classData(head.base.file), head.base.implicits), { item, unknown } = parseMods(text, head.rarity, d);
      const said = `${head.base.name} con ${item.mods.length === 1 ? '1 mod' : `${item.mods.length} mods`}.${unknown.length ? ` No reconozco: ${unknown.join('; ')}. Añádelo a mano si es un prefijo o un sufijo.` : ''}`;
      const other = craft && head.base.file !== base.file && (craft.history.length > 0 || craft.targets.length > 0);
      if (craft && !other) { setNotice(said); store.update(craft.id, (c) => ({ ...rebase(c, head.base), ilvl: head.ilvl, ...withItem(c, item), stale: undefined })); }
      else { const c = create(index.built, { base: head.base.name, ilvl: head.ilvl, start: item }); add(c); setNotice(other ? `He abierto un crafteo aparte para este ítem. El anterior sigue en Inicio. ${said}` : said, c.id); }
    } catch (e) { setNotice(e instanceof Error ? `${e.message}.` : String(e)); }
  };
  const update = (change: (c: Saved) => Partial<Saved>) => { setNote(undefined); store.update(craft!.id, change); };
  /** Los objetivos no valen para otra clase de ítem: si los hay, se abre un crafteo aparte en vez de borrarlos. */
  const rebased = (b: Base) => {
    if (b.file !== base.file && craft!.targets.length) { const c = create(index.built, { base: b.name, ilvl: craft!.ilvl }); add(c); setNotice(`He abierto un crafteo aparte para ${b.name}. El anterior sigue en Inicio.`, c.id); }
    else update((c) => ({ ...rebase(c, b), ...(b.file !== base.file && { start: BLANK, history: [], got: [] }) }));
  };

  return (
    <>
      <Top store={store} />
      {store.full && <p className="note" role="alert">El navegador no deja guardar más. Borra algún crafteo para no perder los cambios.</p>}
      {craft?.phase !== 'craft' && <PasteAnywhere onText={paste} />}
      {!craft ? <Home store={store} bases={index.bases} notice={notice} onBase={(b) => add(create(index.built, { base: b?.name ?? 'Vile Robe' }))} onPaste={paste} onTemplate={template} />
        : here?.error ? <p className="boot" role="alert">{here.error}. Recarga la página.</p>
          : craft.phase === 'setup' ? <Prepare key={craft.id} {...{ craft, update, base, data, notice }} bases={index.bases} onBase={rebased} onPaste={paste} />
            : data ? <Craft key={craft.id} {...{ craft, update, base, data, currency }} bases={index.bases} onAgain={() => add(create(index.built, { base: craft.base, name: nextName(nameOf(craft), store.crafts), ilvl: craft.ilvl, targets: craft.targets, options: craft.options, phase: 'craft' }))} />
              : <p className="boot">Cargando…</p>}
      <footer>
        Path of Exile 2 {index.version}, {index.league}. Los pesos de los mods son estimaciones de la comunidad publicadas por <a href="https://poe2db.tw/us/" target="_blank" rel="noreferrer">poe2db</a> (CC BY-NC-SA). El juego no publica los oficiales. Sin relación con Grinding Gear Games.
      </footer>
    </>
  );
}

function PasteAnywhere({ onText }: { onText: (text: string) => void }) { useItemPaste(onText); return null; }

function Top({ store }: { store: ReturnType<typeof useCrafts> }) {
  const [open, setOpen] = useState(false), [helping, setHelp] = useState(false), box = useRef<HTMLDivElement>(null), craft = store.current;
  useEffect(() => setOpen(false), [craft?.id]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const leave = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus(); } };
    window.addEventListener('pointerdown', away); window.addEventListener('keydown', leave);
    return () => { window.removeEventListener('pointerdown', away); window.removeEventListener('keydown', leave); };
  }, [open]);
  const help = <><button type="button" className="link help" onClick={() => setHelp(true)}>Currencys</button>{helping && <Mechanics onClose={() => setHelp(false)} />}</>;
  if (!craft) return <header className="top"><Seal targets={LOGO} got={[2, 1]} size={24} /><h1>Crafteo paso a paso</h1><span className="dim">Path of Exile 2</span>{help}</header>;
  return (
    <header className="top">
      <button type="button" className="link" onClick={store.home}>← Inicio</button>
      <div className="switch" ref={box}>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><span className="sr">Cambiar de crafteo. Ahora: </span><b>{nameOf(craft)}</b><span aria-hidden="true">▾</span></button>
        {open && <div className="menu"><CraftList store={store} onOpen={() => setOpen(false)} /><button type="button" onClick={store.home}>Nuevo crafteo</button></div>}
      </div>
      {help}
    </header>
  );
}
const LOGO = [{ any: [{ type: 'P', minLevel: 0 }], count: 3 }, { any: [{ type: 'S', minLevel: 0 }], count: 3 }];
