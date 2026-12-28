// Pasa las tablas de docs/investigacion/mecanicas.md al catálogo de la app. Uso: npm run mechanics
import { readFileSync, writeFileSync } from 'node:fs';

const RARITY = { N: 'Normal', M: 'Mágico', R: 'Raro' };
const text = readFileSync('docs/investigacion/mecanicas.md', 'utf8'), out = [];
for (const [, title, body] of text.matchAll(/^### 4\.\d ([^\n]+)\n([\s\S]*?)(?=^##)/gm)) {
  const rows = body.split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| Nombre')).map((l) => {
    const [name, on, effect, app] = l.slice(2).split(' | ').map((c) => c.replace(/\*\*/g, '').trim());
    return { name, on: on.replace(/(?<![\p{L}’'])[NMR](?![\p{L}’'])/gu, (x) => RARITY[x]).replace(/\.$/, ''), effect: effect.replace(/\.$/, ''), app };
  });
  out.push({ title, rows });
}
writeFileSync('public/data/mechanics.json', JSON.stringify(out));
console.log(out.map((g) => `${g.title}: ${g.rows.length}`).join('\n'));
