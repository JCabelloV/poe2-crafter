import { useEffect, useRef, useState } from 'react';
import { matches } from './mods';

interface Row { name: string; on: string; effect: string; app: string }

/** Catálogo de currencys: qué hace cada una y si el plan la usa. */
export function Mechanics({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null), [all, setAll] = useState<{ title: string; rows: Row[] }[]>(), [failed, setFailed] = useState(false), [query, setQuery] = useState('');
  useEffect(() => { box.current!.showModal(); fetch('./data/mechanics.json').then((r) => (r.ok ? r.json() : Promise.reject())).then(setAll, () => setFailed(true)); }, []);
  const shown = (all ?? []).map((g) => ({ ...g, rows: g.rows.filter((r) => matches(`${r.name} ${r.on} ${r.effect} ${g.title}`, query)) })).filter((g) => g.rows.length);
  return (
    <dialog ref={box} className="wide-dialog" onClose={onClose} aria-labelledby="mechanics">
      <div className="dialog-head"><h2 id="mechanics">Qué hace cada currency</h2><button type="button" onClick={onClose}>Cerrar</button></div>
      <input type="search" aria-label="Buscar currency" placeholder="Whittling, hueso, fracturado…" value={query} onChange={(e) => setQuery(e.target.value)} />
      {failed && <p className="bad" role="alert">No se pudo cargar. Cierra y vuelve a abrir.</p>}
      {shown.map((g) => (
        <section key={g.title} className="mechanics">
          <h3>{g.title}</h3>
          <dl>{g.rows.map((r) => (
            <div key={r.name}>
              <dt>{r.name}</dt>
              <dd>{r.effect}. <span className="dim">Se usa en: {r.on}.</span></dd>
              <dd className={r.app.startsWith('Sí') ? 'good' : 'dim'}>{r.app.startsWith('Sí') ? `En el plan${r.app.slice(2)}` : r.app.startsWith('Al final') ? 'Paso final, fuera del cálculo' : `Fuera del plan${r.app.slice(2)}`}</dd>
            </div>
          ))}</dl>
        </section>
      ))}
      {all && !shown.length && <p className="dim">Ninguna currency coincide.</p>}
    </dialog>
  );
}
