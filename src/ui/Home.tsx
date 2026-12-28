import { useEffect, useMemo, useRef, useState } from 'react';
import type { Base } from '../engine/parse';
import type { Template } from '../engine/templates';
import { Seal } from './Bits';
import { Combo, type Option } from './Combo';
import { CLASSES, count, joinTexts, matches } from './mods';
import { nameOf, stepsOf, type Craft, type Store } from './store';

export function BasePicker({ bases, onPick, label = 'Buscar base' }: { bases: Base[]; onPick: (b: Base) => void; label?: string }) {
  const all = useMemo(() => bases.map((b) => ({ key: b.name + b.file, label: b.name, note: `${CLASSES[b.cls]}, nivel ${b.req}`, base: b, text: `${b.name} ${CLASSES[b.cls]} ${b.cls}` })).sort((a, b) => b.base.req - a.base.req), [bases]);
  return <Combo<Option & { base: Base }> label={label} placeholder="Vile Robe, anillo, arco…" find={(q) => { const near = q.trim().toLowerCase(), start = (x: { base: Base; text: string }) => (x.base.cls.toLowerCase() === near ? 2 : Number(` ${x.text.toLowerCase()}`.includes(` ${near}`))); return all.filter((x) => matches(x.text, q)).sort((a, b) => start(b) - start(a)).slice(0, 80); }} empty={() => 'Ninguna base coincide. Los únicos, los frascos y los charms no están.'} onPick={(o) => onPick(o.base)} />;
}

/** Ctrl+V funciona en toda la página; esta caja es para quien prefiere verla y para el móvil. */
export function PasteBox({ onText }: { onText: (text: string) => void }) {
  return <textarea rows={2} aria-label="Pegar ítem" placeholder="Copia el ítem en el juego (Ctrl+Alt+C) y pégalo aquí" value="" onChange={(e) => { if (e.target.value.trim()) onText(e.target.value); }} />;
}

const stage = (c: Craft) => (c.done ? 'terminado' : c.phase === 'craft' ? `paso ${stepsOf(c) + 1}` : 'en preparación');

export function CraftList({ store, onOpen }: { store: Store; onOpen?: () => void }) {
  const [renaming, setRenaming] = useState(''), [deleting, setDeleting] = useState('');
  /** Al cerrar el formulario, el foco vuelve a su crafteo. */
  const back = (id: string) => { setRenaming(''); setDeleting(''); requestAnimationFrame(() => document.getElementById(`craft-${id}`)?.focus()); };
  const list = [...store.crafts].sort((a, b) => b.touched - a.touched);
  return (
    <ul className="crafts">
      {list.map((c) => (
        <li key={c.id} className={c.id === store.current?.id ? 'on' : ''}>
          {renaming === c.id ? (
            <form onSubmit={(e) => { e.preventDefault(); const name = String(new FormData(e.currentTarget).get('name')).trim(); store.update(c.id, (x) => ({ name: name || undefined, touched: x.touched })); back(c.id); }}>
              <input name="name" defaultValue={nameOf(c)} aria-label="Nombre del crafteo" maxLength={60} autoFocus onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); back(c.id); } }} />
              <button type="submit">Guardar</button>
            </form>
          ) : deleting === c.id ? (
            <div className="sure" role="group" aria-label={`Borrar ${nameOf(c)}`} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); back(c.id); } }}>
              <p>¿Borrar «{nameOf(c)}»? No se puede deshacer.</p>
              <button type="button" className="danger" onClick={() => store.remove(c.id)}>Borrar</button><button type="button" autoFocus onClick={() => back(c.id)}>Cancelar</button>
            </div>
          ) : (
            <>
              <button type="button" className="open" id={`craft-${c.id}`} aria-current={c.id === store.current?.id || undefined} onClick={() => { store.open(c.id); onOpen?.(); }}>
                <Seal targets={c.targets} got={c.got} /><span><b>{nameOf(c)}</b><small>{c.name ? `${c.base}, ` : ''}{stage(c)}</small></span>
              </button>
              <button type="button" className="link" aria-label={`Renombrar ${nameOf(c)}`} onClick={() => setRenaming(c.id)}>Renombrar</button>
              <button type="button" className="link" aria-label={`Borrar ${nameOf(c)}`} onClick={() => setDeleting(c.id)}>Borrar</button>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

interface Props { store: Store; bases: Base[]; notice: string; onBase: (b?: Base) => void; onPaste: (text: string) => void; onTemplate: (t: Template, go: boolean) => Promise<string | void> }

export function Home({ store, bases, notice, onBase, onPaste, onTemplate }: Props) {
  return (
    <main className="home">
      <div className="start">
        {store.crafts.length > 0 && <section><h2>Tus crafteos</h2><CraftList store={store} /></section>}
        <section>
          <h2>Nuevo crafteo</h2>
          <h3>Pega tu ítem</h3>
          <PasteBox onText={onPaste} />
          {notice && <p className="bad" role="alert">{notice}</p>}
          <h3>O elige una base</h3>
          <BasePicker bases={bases} onPick={onBase} />
          <button type="button" onClick={() => onBase()}>Empezar de cero</button>
        </section>
      </div>
      <Gallery bases={bases} onTemplate={onTemplate} />
    </main>
  );
}

function Gallery({ bases, onTemplate }: Pick<Props, 'bases' | 'onTemplate'>) {
  const kind = useMemo(() => new Map(bases.map((b) => [b.name, `${b.cls} ${CLASSES[b.cls]}`])), [bases]);
  const [all, setAll] = useState<Template[]>(), [failed, setFailed] = useState(false), [slot, setSlot] = useState(''), [query, setQuery] = useState('');
  useEffect(() => { fetch('./data/templates.json').then((r) => (r.ok ? r.json() : Promise.reject())).then(setAll, () => setFailed(true)); }, []);
  const slots = [...new Set((all ?? []).map((t) => t.slot))];
  const found = (all ?? []).filter((t) => matches([t.name, t.build, t.slot, t.base, kind.get(t.base), ...t.targets.flatMap((x) => x.texts)].join(' '), query)), shown = found.filter((t) => !slot || t.slot === slot);
  return (
    <section className="gallery">
      <div className="gallery-head">
        <h2>Empieza con una plantilla</h2>
        <input type="search" aria-label="Buscar plantilla" placeholder="Build, base o mod" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {slots.length > 1 && <div className="chips" role="group" aria-label="Filtrar por hueco">
        {['', ...slots].map((s) => { const n = found.filter((t) => !s || t.slot === s).length; return <button type="button" key={s} aria-pressed={slot === s} onClick={() => setSlot(s)}>{s || 'Todas'} <small>{n}</small></button>; })}
      </div>}
      {failed && <p className="bad" role="alert">No se pudieron cargar las plantillas. Elige una base o recarga la página.</p>}
      {all && <p className="sr" role="status">{count(shown.length, 'plantilla', 'plantillas')}</p>}
      <ul className="cards">{shown.map((t) => <Card key={t.id} t={t} onTemplate={onTemplate} />)}</ul>
      {all && !shown.length && <p className="dim">Ninguna plantilla coincide. <button type="button" className="link" onClick={() => { setQuery(''); setSlot(''); }}>Ver todas</button></p>}
    </section>
  );
}

function Card({ t, onTemplate }: { t: Template; onTemplate: Props['onTemplate'] }) {
  const [state, setState] = useState(''), live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const start = async (go: boolean) => { setState('…'); const bad = await onTemplate(t, go); if (live.current) setState(bad ?? ''); };
  return (
    <li className="card">
      <h3>{t.name}</h3>
      <p className="dim">{t.build}</p>
      <p className="card-base"><b>{t.base}</b> <span className="dim">{t.slot}, nivel de ítem {t.ilvl}{t.usage && `. ${t.usage}`}</span></p>
      <ul className="wants">{t.targets.map((x, i) => <li key={i} className={x.optional ? 'maybe' : ''}>{x.texts.length > 1 && <b>{x.count} de: </b>}{joinTexts(x.texts)}{x.optional && <small> opcional</small>}</li>)}</ul>
      {state && state !== '…' && <p className="bad" role="alert">{state}</p>}
      <div className="tools"><button type="button" className="primary" disabled={state === '…'} aria-label={`Craftear ${t.name}`} onClick={() => start(true)}>Craftear</button><button type="button" disabled={state === '…'} aria-label={`Ajustar ${t.name}`} onClick={() => start(false)}>Ajustar antes</button></div>
    </li>
  );
}
