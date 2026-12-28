import type { Action, Addition, Item, ItemMod, Removal, Side } from './types';
import type { Suggestion } from './advisor';
import { NEW_BASE, resistance } from './actions';
import { isMark } from './pool';
import { expand, type ItemWorld } from './world';

export const sideName = (s: Side) => (s === 'P' ? 'prefijo' : 'sufijo');
const other = (s: Side): Side => (s === 'P' ? 'S' : 'P');
export const pct = (p: number) => (p >= 0.9995 ? '100 %' : p < 0.001 ? 'menos de 0,1 %' : `${(p * 100).toLocaleString('es', { maximumFractionDigits: p < 0.1 ? 1 : 0 })} %`);
export const modLine = (w: ItemWorld, m: number) => (isMark(w.pool.mods[m]) ? 'Mark of the Abyssal Lord' : w.pool.mods[m].text.replace(/\n/g, ' / '));

export const isOmen = (u: string) => u.startsWith('Omen of');

const list = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} o ${xs.at(-1)}`);

/** `do` es lo que se hace; `how`, cómo se hace dentro del juego y qué comprobar. */
export interface Step { do: string; how?: string }

const ECHOES = 'Omen of Abyssal Echoes';
/** Con qué se gasta cada omen, por la última palabra de su nombre. */
const SPENT_ON: Record<string, string> = {
  Exaltation: 'el próximo Exalted Orb', Erasure: 'el próximo Chaos Orb', Whittling: 'el próximo Chaos Orb', Annulment: 'el próximo Orb of Annulment', Light: 'el próximo Orb of Annulment',
  Crystallisation: 'la próxima Perfect Essence, essence corrompida o alloy', Necromancy: 'el próximo hueso', Sovereign: 'el próximo hueso', Liege: 'el próximo hueso', Blackblooded: 'el próximo hueso',
};
const activate = (omen: string, how: string): Step => ({ do: `Activa ${omen} con clic derecho en tu inventario.`, how });

function omenNote(w: ItemWorld, omen: string, a: Action, item: Item): string {
  if (omen.includes('Sinistral')) return ' Sinistral significa prefijos.';
  if (omen.includes('Dextral')) return ' Dextral significa sufijos.';
  if (omen.includes('Catalysing')) return ' Gasta toda la calidad del ítem.';
  if (a.effect.kind !== 'swap' || !omen.includes('Whittling')) return '';
  return ` Quita el mod de menor nivel, que aquí es ${list(w.removable(item, a.effect.remove).map((i) => `«${modLine(w, item.mods[i].m)}»`))} y no tiene por qué ser el de peor tier.`;
}

/** Lo que hay que hacer con las manos, en orden. */
export function instructions(w: ItemWorld, a: Action, item: Item, picks?: number[]): Step[] {
  const e = a.effect, tools = a.uses.filter((u) => !isOmen(u)), main = tools.at(-1)!;
  // Echoes no actúa sobre el hueso: va después, justo antes de revelar.
  const omens = a.uses.filter((u) => isOmen(u) && u !== ECHOES);
  const active = omens.map((o, i) => activate(o, `${i ? 'Se suma al anterior y también se gasta con' : 'Déjalo en el inventario. Se gasta con'} ${SPENT_ON[o.split(' ').at(-1)!]} que uses.${omenNote(w, o, a, item)}`));
  const use = (what: string, more = ''): Step => ({ do: `Usa ${main} sobre el ítem.`, how: `${omens.length ? 'Comprueba que no tienes ningún otro omen activo para esta currency. ' : ''}Haz clic derecho en ${what} y clic izquierdo en el ítem.${more}` });
  switch (e.kind) {
    case 'restart': return [{ do: 'Aparta este ítem.' }, { do: 'Coge otra base blanca igual, con el mismo nivel de ítem o más.' }];
    case 'remake': case 'remove': case 'swap': return [...active, use('el orbe')];
    case 'add': {
      const quality = { do: `Sube la calidad con ${tools[0]} hasta el máximo.`, how: 'Haz clic derecho en el catalizador y clic izquierdo en el ítem. Repite hasta que la calidad llegue a su máximo. Si el ítem tenía calidad de otro tipo, se borra.' };
      return [...(e.add.boost ? [quality] : []), ...active, use('el orbe')];
    }
    case 'essence': return [...active, use('el material', e.mark ? ' El ítem queda con Mark of the Abyssal Lord. La reemplaza el próximo hueso, así que no uses otra currency antes.'
      : e.remove ? ' El ítem sigue siendo Raro, pero cambia un mod por el garantizado. Mira cuál falta.' : ' El ítem pasa de Mágico a Raro con el mod garantizado.')];
    case 'bone': {
      const marked = item.mods.some((m) => isMark(w.pool.mods[m.m])), open = (['P', 'S'] as Side[]).filter((x) => (!e.side || e.side === x) && w.open(item, x)), next = expand(w, a, item);
      const gain = marked ? ' Mark of the Abyssal Lord se cambia por un mod profanado que todavía no se ve.'
        : open.length ? ' El ítem gana un mod profanado que todavía no se ve.' : ' No queda hueco, así que mira qué mod pierde a cambio del profanado, que todavía no se ve.';
      return [
        ...active, use('el hueso', gain),
        ...(e.echoes ? [activate(ECHOES, 'Actívalo ahora, antes de revelar. Actúa en el Well of Souls, no con el hueso.')] : []),
        { do: 'Ve al Well of Souls y mete el ítem.', how: 'Se descubre en Mastodon Badlands, en el acto 2. Después puedes volver por su waypoint.' },
        { do: 'Apunta aquí las tres opciones antes de elegir.', how: `${open.length > 1 && next?.k === 'mix' && next.parts.length > 1 ? 'Primero di si han salido prefijos o sufijos. ' : ''}La app las compara y marca la mejor. ${e.echoes ? 'Si te pide repetir, repite las opciones en el Well of Souls y apunta las nuevas. Si no, elige en el juego la marcada.' : 'Después elige esa en el juego.'}` },
      ];
    }
    case 'fracture': return [
      use('el orbe', ' El juego elige el mod al azar, no tú. Solo funciona en un Raro con cuatro mods o más, sin contar el profanado, y ninguno fracturado.'),
      { do: 'Mira en el ítem qué mod ha quedado fracturado y apúntalo aquí.', how: 'Ese mod ya no se puede quitar ni cambiar. Desde ahora el ítem no admite marcas para reforjar.' },
    ];
    case 'forge': {
      // El vial solo marca sufijos: se queda el primero.
      const order = e.blood ? [...picks!].sort((x, y) => Number(w.sideOf(item.mods[x].m) === 'P') - Number(w.sideOf(item.mods[y].m) === 'P')) : picks!;
      return [
        ...order.map((p, i) => ({
          do: `Usa ${tools[i]} y marca «${modLine(w, item.mods[p].m)}».`,
          how: i ? `Se pone igual que la anterior.${i === order.length - 1 ? ` Antes de ir al banco, comprueba que el ítem tiene las ${order.length} marcas.` : ' Comprueba el mod antes de elegirlo.'}`
            : `Haz clic derecho en el material, clic izquierdo en el ítem y elige ese mod. La marca ocupa su sitio, así que comprueba que es el correcto.${e.blood ? ' El vial solo se puede poner en un sufijo.' : ''}`,
        })),
        { do: `Lleva el ítem al Reforging Bench de Varric y reforja${order.length > 1 ? ' todas las marcas a la vez' : ''}.`, how: `Está en Clearfell Encampment, en el acto 1, y se desbloquea con la misión Forged in Blood. No es el Forgemaster’s Bench, que junta tres ítems en uno. ${order.length > 1 ? 'Cada' : 'La'} marca se convierte en un mod nuevo y fracturado, y solo puedes reforjar una vez.` },
      ];
    }
    case 'flux': return [use('el flux', ' Si tiene varias resistencias que valgan, el juego elige cuál cambia, no tú. Mira cuál ha sido.')];
  }
}

function removalText(w: ItemWorld, item: Item, r: Removal, forced = false): string {
  const idx = w.removable(item, r), names = idx.map((i) => `«${modLine(w, item.mods[i].m)}»`);
  if (r.onlyDesecrated) return `Omen of Light hace que solo pueda quitar el mod profanado, ${names[0]}. El resto está a salvo.`;
  if (names.length === 1) {
    const how = r.lowest ? 'Omen of Whittling quita el mod de menor nivel' : forced ? `solo así deja sitio en los ${sideName(r.side!)}s` : r.side ? `el omen limita la jugada a los ${sideName(r.side)}s` : 'es el único que se puede quitar';
    return `Quita ${names[0]} con total seguridad, porque ${how}.`;
  }
  const scope = r.side ? `Solo puede quitar un ${sideName(r.side)}. Los ${sideName(other(r.side))}s no se tocan. ` : '';
  return `${scope}Quita al azar ${list(names)}, ${pct(1 / names.length)} cada uno.`;
}

function additionText(w: ItemWorld, add: Addition, hit: number): string {
  const what = add.count === 2 ? 'dos mods' : 'un mod';
  const where = add.side ? `, siempre ${sideName(add.side)}` : '';
  const floor = add.floor ? ` Descarta los tiers de nivel menor que ${add.floor}${w.pool.floorException ? ', salvo en los mods que no tienen ninguno más alto' : ''}, así que hay menos basura en el sorteo.` : '';
  const aim = hit === 0 && add.side ? ` Aquí no buscas un objetivo: ocupas el hueco de ${sideName(add.side)} para que la siguiente jugada caiga en ${sideName(other(add.side))}.` : '';
  const boost = add.boost ? ' El omen gasta la calidad para que salgan más mods de ese tipo. Nadie ha publicado cuánto: el porcentaje supone que salen el doble.' : '';
  return `Añade ${what} al azar${where}.${floor}${boost}${aim}`;
}

export function explain(w: ItemWorld, s: Suggestion, item: Item): string {
  const e = s.action.effect;
  switch (e.kind) {
    case 'add': return additionText(w, e.add, s.hit);
    case 'remake': return `Cambia todo lo que tiene por ${e.count} mods al azar y lo deja en Raro. Sirve para empezar rápido cuando no hay nada que conservar.`;
    case 'remove': return removalText(w, item, e.remove);
    case 'swap': return `${removalText(w, item, e.remove)} Después añade otro mod al azar en un hueco libre.${e.add.floor ? ` El nuevo no baja de nivel ${e.add.floor}${w.pool.floorException ? ', salvo que ese mod no tenga ningún tier más alto' : ''}.` : ''}`;
    case 'essence': {
      const mod = `«${modLine(w, e.mod)}»`;
      if (e.mark) return `${removalText(w, item, e.remove!)} En su lugar deja la marca del Abismo. El próximo hueso reemplaza siempre esa marca, así que cambias justo ese ${sideName(e.remove!.side!)} y puedes elegir entre tres mods.`;
      if (!e.remove) return `Garantiza ${mod} y sube el ítem a Raro. ${w.pool.crafts > 1 ? 'Gasta uno de los dos huecos de mod crafteado.' : 'Gasta el único hueco de mod crafteado.'}`;
      const full = !w.open(item, w.sideOf(e.mod));
      return `Garantiza ${mod}. ${removalText(w, item, full ? { side: w.sideOf(e.mod) } : e.remove, full && !e.remove.side)} ${w.pool.crafts > 1 ? 'Gasta uno de los dos huecos de mod crafteado.' : 'Gasta el único hueco de mod crafteado.'}${e.frac ? ' Además queda fracturado, es decir, permanente.' : ''}`;
    }
    case 'bone': {
      const mark = item.mods.find((m) => isMark(w.pool.mods[m.m]));
      const side = mark ? w.sideOf(mark.m) : e.side;
      const full = !mark && (e.side ? !w.open(item, e.side) : !w.open(item, 'P') && !w.open(item, 'S'));
      const open = (['P', 'S'] as Side[]).filter((x) => w.open(item, x));
      const where = mark ? `Reemplaza la marca del Abismo por un ${sideName(side!)} profanado.`
        : side ? `El omen obliga a que sea ${sideName(side)}.`
          : open.length === 1 ? `Solo queda hueco de ${sideName(open[0])}, así que caerá ahí sin gastar un omen.` : 'Puede caer en prefijo o sufijo.';
      return [
        'Eliges uno entre tres mods, así que tienes tres intentos en una jugada.', where,
        full ? removalText(w, item, { side: e.side }) : '',
        e.lord ? `Una de las tres opciones será de ${e.lord}.` : '',
        e.echoes ? 'Omen of Abyssal Echoes te deja repetir las tres opciones una vez.' : '',
      ].filter(Boolean).join(' ');
    }
    case 'fracture': return `Bloquea para siempre uno de los mods, al azar entre los que no son profanados. Si acierta en un objetivo, ya no podrás perderlo.`;
    case 'forge': {
      const n = e.marks + (e.blood ? 1 : 0), blood = e.blood ? ' Bloodvial da un mod Bloodforged al azar.' : '';
      const swap = n > 1 ? `Tú eliges los ${n} mods que se cambian y los demás no corren peligro. Los nuevos quedan fracturados, es decir, permanentes.` : `Tú eliges el ${e.blood ? 'sufijo' : 'mod'} que se cambia y los demás no corren peligro. El nuevo queda fracturado, es decir, permanente.`;
      return `${swap}${blood} Solo tienes un intento por ítem, porque después ya no se puede reforjar.`;
    }
    case 'flux': {
      const from = item.mods.filter((m) => !m.frac && e.from.some((x) => w.pool.mods[m.m].type === resistance(x))).map((m) => `«${modLine(w, m.m)}»`);
      return `Convierte ${from.length > 1 ? 'al azar ' : ''}${list(from)} en resistencia ${{ Fire: 'al fuego', Cold: 'al frío', Lightning: 'al rayo', Chaos: 'al caos' }[e.element]} y conserva el tier equivalente.${from.length > 1 ? ` ${pct(1 / from.length)} cada una.` : ''}`;
    }
    case 'restart': {
      const fixed = item.mods.find((m) => m.frac && w.pool.mods[m.m].blood && !w.pool.roles[m.m]?.ok);
      if (fixed) return `«${modLine(w, fixed.m)}» es permanente y ya no se puede usar otro Bloodvial. Este ítem no puede llegar a tu objetivo.`;
      return 'Con lo que tiene ahora, arreglarlo gasta más que empezar con otra base igual.';
    }
  }
}

/** Currencys de una jugada, juntando las repetidas. */
export const tally = (uses: string[]): [string, number][] => [...uses.reduce((m, u) => m.set(u, (m.get(u) ?? 0) + 1), new Map<string, number>())];
export const actionName = (a: Action) => (a.uses[0] === NEW_BASE ? 'Empieza con otra base' : tally(a.uses).map(([u, n]) => (n > 1 ? `${n} × ${u}` : u)).join(' + '));
export const flags = (m: ItemMod) => [m.frac && 'fracturado', m.des && 'profanado', m.craft && 'crafteado'].filter((x): x is string => !!x);
