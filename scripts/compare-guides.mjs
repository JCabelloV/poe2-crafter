// Compara la app con los crafteos publicados de docs/investigacion/guias.json. Uso: npm run guides
import { spawn } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const guides = JSON.parse(readFileSync('docs/investigacion/guias.json', 'utf8')), dir = mkdtempSync(join(tmpdir(), 'guias-')), parts = 3;
const run = (i) => new Promise((ok) => {
  const names = guides.filter((_, j) => j % parts === i).map((g) => g.id).join('|');
  spawn('npx', ['vitest', 'run', 'test/guides.test.ts', '-t', `todas: (${names})$`], { env: { ...process.env, GUIAS: join(dir, `${i}.jsonl`) }, stdio: ['ignore', 'ignore', 'inherit'] }).on('close', ok);
});
const codes = await Promise.all(Array.from({ length: parts }, (_, i) => run(i)));
const rows = new Map(readdirSync(dir).flatMap((f) => readFileSync(join(dir, f), 'utf8').trim().split('\n').map((l) => JSON.parse(l))).map((r) => [r.id, r]));
rmSync(dir, { recursive: true });
const done = guides.filter((g) => rows.has(g.id)), missing = (g) => rows.get(g.id).kinds.filter((k) => !rows.get(g.id).used.includes(k));
const same = done.filter((g) => !missing(g).length), steps = (g) => g.pasos.filter((p) => p.uso.length).map((p) => p.uso.join(' + ')).join(' → ');
writeFileSync('docs/investigacion/contraste-guias.md', `# La app frente a los crafteos publicados

Generado con \`npm run guides\`. No lo edites a mano.

- Terminan el ítem que pide la guía: ${done.length} de ${guides.length}.
- Usan todas las clases de jugada del autor: ${same.length} de ${guides.length}. No cuentan las runas, los catalizadores sueltos ni el Divine final.

La ruta de la app es la favorable, sin fallos. Cuando algo falla, la app cambia de jugada.

${done.map((g) => `## ${g.id}\n\n- **Base:** ${g.base}, nivel ${g.ilvl}\n- **Autor:** ${steps(g)}\n- **App:** ${rows.get(g.id).lucky.join(' → ')}\n- **Del autor que la app no usa:** ${missing(g).join(', ') || 'nada'}`).join('\n\n')}
`);
console.log(`${done.length} terminan, ${same.length} usan todas las jugadas del autor`);
process.exit(Math.max(...codes));
