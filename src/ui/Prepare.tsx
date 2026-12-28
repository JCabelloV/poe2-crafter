import { useState } from 'react';
import type { ItemClassData, Mode, RuneName } from '../engine/types';
import type { Base } from '../engine/parse';
import { itemProblems, targetProblems } from '../engine/validate';
import { ItemEditor, TargetEditor } from './Editors';
import { BasePicker, PasteBox } from './Home';
import { CLASSES } from './mods';
import { itemOf, withItem, type Craft } from './store';

const RUNES: [RuneName, string][] = [['Astrid’s Creativity', 'Caben dos mods crafteados en vez de uno.'], ['Serle’s Triumph', 'Cabe un sufijo más.']];

interface Props { craft: Craft; update: (change: (c: Craft) => Partial<Craft>) => void; base: Base; bases: Base[]; data?: ItemClassData; notice: string; onBase: (b: Base) => void; onPaste: (text: string) => void }

const MODES: [Mode, string, string][] = [['fast', 'Menos pasos', 'Busca acertar cuanto antes, aunque gaste currency escasa.'], ['saver', 'Currency común', 'Evita la currency escasa. La ruta suele ser más larga.']];

export function Prepare({ craft, update, base, bases, data, notice, onBase, onPaste }: Props) {
  const { ilvl, targets, options, history } = craft, item = itemOf(craft), begun = history.length > 0;
  const [changing, setChanging] = useState(false), [level, setLevel] = useState<string>();
  const problems = data ? [...itemProblems(data, item, begun ? undefined : ilvl), ...targetProblems(data, ilvl, targets)] : [];
  const setBase = (b: Base) => { setChanging(false); onBase(b); };
  return (
    <main className="prepare">
      <section className="base">
        <div><h1>{base.name}</h1><p className="dim">{CLASSES[base.cls]}, nivel {base.req}{base.implicits.length > 0 && `. ${base.implicits.join(', ').replace(/\n/g, ', ')}`}</p></div>
        <label>Nivel de ítem<input type="number" inputMode="numeric" min={1} max={100} value={level ?? ilvl} onChange={(e) => { setLevel(e.target.value); const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= 100) update(() => ({ ilvl: n })); }} onBlur={() => setLevel(undefined)} /></label>
        {!begun && (changing ? <div className="change"><BasePicker bases={bases} label="Buscar otra base" onPick={setBase} /><button type="button" className="link" onClick={() => setChanging(false)}>Cancelar</button></div> : <button type="button" onClick={() => setChanging(true)}>Cambiar base</button>)}
      </section>
      {craft.stale && <p className="note">Los datos del juego han cambiado. Conservo tus objetivos, pero tienes que volver a indicar los mods del ítem. <button type="button" className="link" onClick={() => update(() => ({ stale: undefined }))}>Entendido</button></p>}

      <section className="want">
        <h2>Mods que quieres</h2>
        <p className="dim">Busca en español o en inglés. Marca «Opcional» lo que no merezca arriesgar el ítem.</p>
        {data ? <TargetEditor data={data} ilvl={ilvl} targets={targets} onChange={(t) => update(() => ({ targets: t }))} /> : <p className="dim">Cargando mods…</p>}
        <h2>Cómo decidir</h2>
        <fieldset>
          <legend className="sr">Prioridad</legend>
          {MODES.map(([mode, name, note]) => <label className="choice" key={mode}><input type="radio" name="mode" checked={options.mode === mode} onChange={() => update(() => ({ options: { ...options, mode } }))} /><span>{name}<small>{note}</small></span></label>)}
          <label className="choice"><input type="checkbox" checked={options.allowRestart} onChange={(e) => update(() => ({ options: { ...options, allowRestart: e.target.checked } }))} /><span>Tengo más bases iguales<small>Desmárcalo si solo tienes este ítem.</small></span></label>
          <label className="choice"><input type="checkbox" checked={options.floorException} onChange={(e) => update(() => ({ options: { ...options, floorException: e.target.checked } }))} /><span>Excepción de nivel mínimo<small>Un mod sin tiers altos aún puede salir con orbes Greater y Perfect, según el texto del juego.</small></span></label>
        </fieldset>
        {base.cls !== 'Jewel' && <>
          <h2>Runas que ya lleva puestas</h2>
          <p className="dim">Marca solo las que vayas a poner antes de craftear. Ocupan un hueco de runa.</p>
          <fieldset>
            <legend className="sr">Runas</legend>
            {RUNES.map(([name, note]) => { const on = !!options.runes?.includes(name); return <label className="choice" key={name}><input type="checkbox" checked={on} onChange={() => update(() => ({ options: { ...options, runes: on ? options.runes!.filter((r) => r !== name) : [...(options.runes ?? []), name] } }))} /><span>{name}<small>{note}</small></span></label>; })}
          </fieldset>
        </>}
      </section>

      <section className="have">
        <h2>Mods que ya tiene</h2>
        <PasteBox onText={onPaste} />
        {notice && <p role="status">{notice}</p>}
        {data && <ItemEditor data={data} ilvl={ilvl} item={item} onChange={(x) => update((c) => withItem(c, x))} />}
      </section>

      <div className="go">
        <div>{problems.map((p) => <p className="bad" role="alert" key={p}>{p}</p>)}{!targets.length && <p className="dim">Añade al menos un mod que quieras.</p>}</div>
        <button type="button" className="primary big" disabled={!data || !targets.length || problems.length > 0} onClick={() => update(() => ({ phase: 'craft', stale: undefined, done: false }))}>{begun ? 'Seguir crafteando' : 'Empezar a craftear'}</button>
      </div>
    </main>
  );
}
