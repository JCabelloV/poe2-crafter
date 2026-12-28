// Genera public/data a partir de RePoE (qué puede salir), poe2db (pesos de la comunidad) y poe.ninja (rareza relativa de cada currency; la app no la muestra).
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';

const LEAGUE = 'Conquerors of Wraeclast';
const OUT = new URL('../public/data/', import.meta.url);
const CACHE = new URL('../.cache/', import.meta.url);
const UNMEASURED_WEIGHT = 500;
const refresh = process.argv.includes('--refresh');

const ARMOUR_ATTRS = ['str', 'dex', 'int', 'str_dex', 'str_int', 'dex_int'];
const armour = (cls, page) =>
  [...ARMOUR_ATTRS, ...(cls === 'Body Armour' ? ['str_dex_int'] : [])].map((a) => ({ cls, page: `${page}_${a}`, tag: `${a}_armour` }));
const single = (cls, page) => ({ cls, page });
const PAGES = [
  ...armour('Body Armour', 'Body_Armours'), ...armour('Helmet', 'Helmets'), ...armour('Gloves', 'Gloves'), ...armour('Boots', 'Boots'),
  single('Ring', 'Rings'), single('Amulet', 'Amulets'), single('Belt', 'Belts'), single('Quiver', 'Quivers'), single('Focus', 'Foci'),
  single('Buckler', 'Bucklers'), single('Targe', 'Targes'), single('CrestShield', 'Crest_Shields'), single('TowerShield', 'Tower_Shields'),
  single('One Hand Sword', 'One_Hand_Swords'), single('Two Hand Sword', 'Two_Hand_Swords'), single('One Hand Mace', 'One_Hand_Maces'),
  single('Two Hand Mace', 'Two_Hand_Maces'), single('One Hand Axe', 'One_Hand_Axes'), single('Two Hand Axe', 'Two_Hand_Axes'),
  single('Spear', 'Spears'), single('Flail', 'Flails'), single('Dagger', 'Daggers'), single('Claw', 'Claws'), single('Warstaff', 'Quarterstaves'),
  single('Talisman', 'Talismans'), single('Bow', 'Bows'), single('Crossbow', 'Crossbows'), single('Wand', 'Wands'), single('Staff', 'Staves'),
  single('Sceptre', 'Sceptres'), single('TrapTool', 'Traps'),
  ...['Ruby', 'Emerald', 'Sapphire', 'Diamond'].flatMap((j) => [j, `Time-Lost ${j}`]).map((j) => ({ cls: 'Jewel', page: j.replace(' ', '_'), base: j })),
];

async function cached(name, url) {
  const file = new URL(name, CACHE);
  if (!refresh && (await stat(file).catch(() => null))) return readFile(file, 'utf8');
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const text = await res.text();
  await writeFile(file, text);
  return text;
}

const strip = (s) => s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&(?:amp;)?[lg]t;/g, '').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/[—–]/g, '-').trim();
const plain = (s) => s.replace(/&[lg]t;|[<>]/g, '').replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, '$1').replace(/[—–]/g, '-').trim();
/** Quita datos internos que poe2db muestra junto al mod. */
const tidy = (s) => s.replace(/\n\s+/g, ' ').replace(/\n?local jewel effect base radius \[\d+\]/g, '').trim();
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);
const numbers = (s) => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number).sort((a, b) => a - b).join(',');
export const template = (s) => lines(s).map((l) => l.replace(/\(-?[\d.]+--?[\d.]+\)|[\d.]+/g, '#').toLowerCase()).sort().join(' / ');

function modsView(html) {
  const start = html.indexOf('ModsView(') + 'ModsView('.length;
  let depth = 0, inString = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inString) { if (c === '\\') i++; else if (c === '"') inString = false; continue; }
    if (c === '"') inString = true;
    else if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return JSON.parse(html.slice(start, i + 1));
  }
  throw new Error('ModsView no encontrado');
}

// El Bloodvial que da cada mod Bloodforged. Los datos lo marcan con el pueblo del jefe que lo suelta.
const BLOODVIALS = { conquerors_karui_mod: 'Komaki', conquerors_ezomyte_mod: 'Eldra', conquerors_maraketh_mod: 'Rithva', conquerors_vampire_mod: 'Sevira' };
const vialOf = (m) => (m.domain === 'conquerors' ? BLOODVIALS[m.implicit_tags.find((t) => BLOODVIALS[t])] : undefined);

/** «+1 Suffix Modifier allowed»: el mod abre un hueco en ese lado. */
const roomOf = (text) => { const m = text.match(/^\+1 (Prefix|Suffix) Modifier allowed$/); return m && { room: m[1] === 'Prefix' ? 'P' : 'S' }; };

const canRoll = (mod, tags) => (mod.spawn_weights.find((w) => tags.has(w.tag))?.weight ?? 0) > 0;

async function main() {
  await mkdir(CACHE, { recursive: true });
  await mkdir(OUT, { recursive: true });
  const repoe = 'https://repoe-fork.github.io/poe2/';
  const [bases, mods] = (await Promise.all([cached('base_items.json', `${repoe}base_items.min.json`), cached('mods.json', `${repoe}mods.min.json`)])).map((t) => JSON.parse(t));
  const affixes = Object.entries(mods).filter(([, m]) => ['item', 'desecrated', 'conquerors', 'misc'].includes(m.domain) && (m.generation_type === 'prefix' || m.generation_type === 'suffix'));

  const pages = {};
  for (let i = 0; i < PAGES.length; i += 4)
    await Promise.all(PAGES.slice(i, i + 4).map(async (p) => { pages[p.page] = modsView(await cached(`${p.page}.html`, `https://poe2db.tw/us/${p.page}`)); }));

  // Las clases nuevas no tienen pesos medidos: se toma la mediana del mismo mod en otras clases.
  const weightKey = (m) => `${m.ModGenerationTypeID}|${strip(m.Name)}|${m.Level}|${numbers(strip(m.str))}`;
  const elsewhere = new Map();
  for (const view of Object.values(pages))
    for (const m of view.normal) if (Number(m.DropChance) > 1) elsewhere.set(weightKey(m), [...(elsewhere.get(weightKey(m)) ?? []), Number(m.DropChance)]);
  const median = (xs) => xs && xs.sort((a, b) => a - b)[xs.length >> 1];

  const index = [];
  const report = { unmatched: 0, unmeasured: 0, borrowed: 0, total: 0 };
  for (const { cls, page, tag, base } of PAGES) {
    const domains = cls === 'Jewel' ? ['misc', 'desecrated'] : ['item', 'desecrated', 'conquerors'];
    const view = pages[page];
    const weightOf = new Map();
    for (const m of view.normal) weightOf.set(weightKey(m), Number(m.DropChance));
    // En las joyas Time-Lost, RePoE omite a qué pasivas afecta el mod. poe2db sí lo dice.
    const shown = new Map(base?.startsWith('Time-Lost') ? [...view.normal, ...view.desecrated].map((m) => [weightKey(m), tidy(strip(m.str))]) : []);

    const pageBases = Object.values(bases).filter((b) => b.item_class === cls && (base ? b.name === base : b.domain === 'item') && b.release_state === 'released' && (!tag || b.tags.includes(tag)) && !/^(Rune(forged|mastered) |\[DNT)/.test(b.name));
    const list = [], ids = new Map(), variants = new Map();
    for (const b of pageBases) {
      const tags = new Set(b.tags), pool = [];
      for (const [id, m] of affixes) {
        if (!domains.includes(m.domain) || !canRoll(m, tags)) continue;
        if (!ids.has(id)) {
          const text = plain(m.text), side = m.generation_type === 'prefix' ? 'P' : 'S', des = m.domain === 'desecrated', blood = vialOf(m), hidden = des || blood;
          const key = `${side === 'P' ? 1 : 2}|${m.name}|${m.required_level}|${numbers(text)}`;
          const full = shown.get(key) ?? text;
          const w = hidden ? undefined : weightOf.get(key);
          report.total++;
          if (w === undefined && !hidden) report.unmatched++;
          const est = w === undefined || w <= 1;
          const guess = (!hidden && median(elsewhere.get(key))) || UNMEASURED_WEIGHT;
          if (est && !hidden) report[elsewhere.has(key) ? 'borrowed' : 'unmeasured']++;
          ids.set(id, list.length);
          list.push({ id, side, name: m.name, text: full, type: `${side}:${template(full)}`, fams: m.groups.length ? m.groups : [id], level: m.required_level, w: est ? guess : w, ...(est && { est }), tags: m.implicit_tags, ...(des && { des: (m.name.match(/Amanamu|Kurgal|Ulaman/) ?? ['otro'])[0] }), ...(blood && { blood }) });
        }
        pool.push(ids.get(id));
      }
      const key = pool.join();
      if (!variants.has(key)) variants.set(key, { pool, bases: [] });
      variants.get(key).bases.push(b);
    }
    if (!list.length) throw new Error(`Sin mods: ${page}`);

    // Cada essence se enlaza al tier normal equivalente (misma familia y números) o se añade como mod propio.
    const essences = [], seen = new Set();
    for (const e of [...view.essence, ...view.perfect_essence, ...view.liquid]) {
      const name = strip(e.Name).trim(), text = tidy(strip(e.str)), side = String(e.ModGenerationTypeID) === '1' ? 'P' : 'S', liquid = view.liquid.includes(e), onRare = liquid || view.perfect_essence.includes(e);
      if (name.includes('Runic Ward') || name.endsWith('of the Infinite')) continue; // Infinite da un atributo al azar: no garantiza nada.
      const generic = /increased Armour, Evasion and Energy Shield$/.test(text);
      const twin = list.findIndex((m) => !m.des && !m.only && !m.blood && m.side === side && m.fams.some((f) => e.ModFamilyList.includes(f)) && numbers(m.text) === numbers(text) && (generic || template(m.text) === template(text)));
      let mod = twin;
      if (twin < 0) {
        const type = `${side}:${template(text)}`;
        mod = list.findIndex((m) => m.only && m.type === type && m.text === text);
        if (mod < 0) { mod = list.length; list.push({ id: `ess:${name}:${side}:${text}`, side, name, text, type, fams: e.ModFamilyList, level: Number(e.Level), w: 0, tags: e.fossil_no ?? [], only: true, ...roomOf(text) }); }
      }
      const key = `${name}|${mod}`;
      if (!seen.has(key)) { seen.add(key); essences.push({ name, mod, onRare, level: Number(e.Level), ...(liquid && { liquid }), ...(/^Essence of the Breach$|Liquid Contempt$/.test(name) && { frac: true }) }); }
    }
    [...variants.values()].forEach((v, n) => {
      const file = `${page}${variants.size > 1 ? `.${n}` : ''}.json`;
      const keep = new Set([...v.pool, ...essences.map((e) => e.mod)]);
      const order = [...keep].sort((a, b) => a - b), at = new Map(order.map((o, i) => [o, i]));
      v.file = file;
      v.data = { cls, ...(cls === 'Jewel' && { limit: 2 }), mods: order.map((o) => list[o]), essences: essences.map((e) => ({ ...e, mod: at.get(e.mod) })) };
      for (const b of v.bases) {
        const p = b.properties ?? {};
        index.push({ name: b.name, cls, file, drop: b.drop_level, req: b.requirements?.level ?? 1, implicits: b.implicits.map((i) => plain(mods[i]?.text ?? '')).filter(Boolean), es: p.energy_shield?.max, ar: p.armour?.max, ev: p.evasion?.max });
      }
    });
    await Promise.all([...variants.values()].map((v) => writeFile(new URL(v.file, OUT), JSON.stringify(v.data))));
    console.log(page.padEnd(28), `bases ${pageBases.length}  variantes ${variants.size}  mods ${list.length}  essences ${essences.length}  poe2db ${view.normal.length}`);
  }
  const uniq = [...new Map(index.map((b) => [`${b.cls}|${b.name}`, b])).values()].sort((a, b) => a.cls.localeCompare(b.cls) || b.req - a.req || a.name.localeCompare(b.name));

  const scarcity = {}, icons = {};
  for (const type of ['Currency', 'Ritual', 'Essences', 'Abyss', 'Verisium', 'Expedition', 'Forgemarks', 'Delirium', 'Breach']) {
    const url = `https://poe.ninja/poe2/api/economy/exchange/current/overview?league=${encodeURIComponent(LEAGUE)}&type=${type}`;
    const d = JSON.parse(await cached(`ninja-${type}.json`, url));
    const byId = new Map(d.items.map((i) => [i.id, i]));
    for (const l of d.lines) {
      const it = byId.get(l.id);
      if (it) { scarcity[it.name] = +(l.primaryValue * d.core.rates.exalted).toFixed(4); icons[it.name] = it.image; }
    }
    scarcity['Divine Orb'] = d.core.rates.exalted;
  }
  await writeFile(new URL('index.json', OUT), JSON.stringify({ version: '1.0.1', league: LEAGUE, built: new Date().toISOString(), bases: uniq }));
  await writeFile(new URL('currency.json', OUT), JSON.stringify({ scarcity, icons }));
  console.log('bases', uniq.length, 'currencies', Object.keys(scarcity).length, report);
}
await main();
