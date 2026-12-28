// Genera public/data/templates.json a partir de la investigación de builds. Falla si un mod o una base ya no existen.
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url), json = async (f) => JSON.parse(await readFile(new URL(f, root), 'utf8'));
const SLOTS = { arma: 'Arma', cuerpo: 'Cuerpo', casco: 'Casco', guantes: 'Guantes', anillo: 'Anillo', amuleto: 'Amuleto', botas: 'Botas', cinturón: 'Cinturón', offhand: 'Mano izquierda' };
/** «7 de 21 montajes de fin de juego…» se queda en lo que cabe en una tarjeta. */
const usage = (p) => {
  const n = p.uso.match(/^(\d+) de (\d+) montajes/);
  return n ? `En ${n[1]} de ${n[2]} montajes de guías` : /^Adaptada/.test(p.uso) ? 'Adaptada de una guía' : 'Prioridad de una guía';
};

const { plantillas } = await json('docs/investigacion/builds.json'), { bases } = await json('public/data/index.json');
const out = [];
for (const p of plantillas) {
  const base = bases.find((b) => b.name === p.base);
  if (!base) throw new Error(`${p.id}: no existe la base ${p.base}`);
  const { mods } = await json(`public/data/${base.file}`);
  const targets = p.objetivos.map((o) => {
    for (const t of o.textos) if (!mods.some((m) => m.text === t)) throw new Error(`${p.id}: no existe «${t}»`);
    return { texts: o.textos, count: o.cuantos, optional: !!o.opcional };
  });
  if (!SLOTS[p.hueco]) throw new Error(`${p.id}: hueco desconocido ${p.hueco}`);
  out.push({ id: p.id, name: p.nombre, build: p.build, slot: SLOTS[p.hueco], base: p.base, ilvl: p.ilvl, usage: usage(p), targets });
}
await writeFile(new URL('public/data/templates.json', root), JSON.stringify(out, null, 1));
console.log(`${out.length} plantillas`);
