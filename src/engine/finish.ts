const JEWELLERY = ['Amulet', 'Ring'];
const CASTER = ['Wand', 'Staff', 'Sceptre'];
const ARMOUR = ['Body Armour', 'Helmet', 'Gloves', 'Boots', 'Buckler', 'CrestShield', 'Targe', 'TowerShield', 'Focus'];
const NO_QUALITY = ['Belt', 'Quiver'];

/** Lo que se hace con el ítem terminado, en orden. Nada de esto cambia qué mods tiene, salvo Vaal Orb. */
export function finishing(cls: string): string[] {
  const jewel = cls === 'Jewel', jewellery = JEWELLERY.includes(cls), noQuality = NO_QUALITY.includes(cls);
  const quality = jewel ? 'el Refined Catalyst del tipo de mod que más te importe' : jewellery ? 'el catalizador del tipo de mod que más te importe' : CASTER.includes(cls) ? 'Arcanist’s Etcher' : ARMOUR.includes(cls) ? 'Armourer’s Scrap' : 'Blacksmith’s Whetstone';
  const sockets = !jewel && !jewellery && !noQuality;
  return [
    'Usa Divine Orb si los valores son bajos. Cambia los números, no los mods. Los fracturados seguramente no cambian.',
    ...(noQuality ? [] : [`Sube la calidad al máximo con ${quality}.${jewellery || jewel ? ' Cambiar de tipo borra la calidad que ya tenga.' : ''}`]),
    ...(sockets ? ['Añade huecos con Artificer’s Orb y coloca las runas. Las runas ligadas no se pueden quitar.'] : []),
    `Vaal Orb solo si aceptas perderlo. Corrompe el ítem y puede cambiarle de 1 a 3 mods.${sockets ? ' Un Atziri’s Soul Core puesto antes evita que no pase nada.' : ''}`,
  ];
}
