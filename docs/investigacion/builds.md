# Plantillas de ítems raros por build

Fecha: 28-12-2026. Juego: 1.0.1, liga Conquerors of Wraeclast.

**La muestra no son personajes reales.** poe.ninja no dejó leer sus personajes, así que las plantillas salen de montajes que publican los autores de guías. `builds.json` lleva `personajes: 0` por eso. Los recuentos indican en cuántos montajes aparece una combinación, no cuánta gente la usa.

## Fuentes

| Fuente | Resultado |
|---|---|
| poe.ninja, resumen de ligas (`/poe2/api/data/build-index-state`) | Se deja leer. Da el total de personajes y el reparto por ascendencia. |
| poe.ninja, búsqueda de personajes (`/api/protected/poe2/builds/<versión>/search`) | HTTP 403 de Cloudflare al primer intento. No se insistió. |
| maxroll | Su `robots.txt` prohíbe extraer datos y nombra a los agentes de Claude. No se usó. Se llegó a pedir el índice de guías una vez, a la vez que el `robots.txt`; se borró. |
| PoE Vault | Permitido. Se leyeron 25 guías; 18 tienen planificador y 13 aportan raros de fin de juego. Sus planificadores guardan el id interno de cada mod, que coincide con el de `public/data`. |
| Overgear | Permitido. Se usan cinco guías: Eviscerate (16-12-2026), Trap Infiltrator (15-12-2026), Cyclone (22-12-2026), y Lightning Arrow y Twister (0.5.5, dudosas en 1.0). |
| Foro oficial, pobarchives, game8, reddit | El foro ya no incluye los datos de los ítems en la página. Los otros rechazan la lectura automática. |

Se hicieron unas 180 peticiones en total entre todos los sitios, a una por segundo como mucho.

## Qué se juega

[juego] Reparto de poe.ninja sobre 248.380 personajes: Master at Arms 22,7 %, Acolyte of Chayula 11,1 %, Knight 7,5 %, Infiltrator 7,1 %, Infernalist 6,1 %, Assassin 5,5 %, Ritualist 5,4 %, Deadeye 5,2 %, Gemling Legionnaire 4,3 % y Titan 4,1 %.

[comunidad] En la ladder del 15-12-2026, Overgear cuenta 11.394 Master at Arms con Eviscerate y 5.268 con Cyclone.

## Método

1. Se tomaron los 25 montajes de fin de juego de 13 guías: 205 ítems raros con mods. Se descartaron los montajes de campaña.
2. Se agruparon los mods por familia y hueco, y se eligieron las combinaciones que se repiten o que definen la build.
3. Como tier mínimo se puso el tercero mejor. En las familias de tres tiers o menos, y en los niveles de habilidad y la velocidad de movimiento, el segundo. Hay dos excepciones: los niveles de esbirros del casco usan el mejor, porque la familia solo tiene dos.
4. `uso` cuenta los montajes con un raro de la misma clase de ítem que cumplen todos los imprescindibles, sin mirar la base ni el tier.
5. `ejemplos` copia los mods de los planificadores con el texto de `public/data`. Son ítems ideales de los autores. `sin_emparejar` cuenta los mods que no están en esos datos.

El campo `evidencia` separa tres casos:

- `planificador` (49 plantillas): la combinación aparece en al menos un montaje.
- `guia` (10): la base o los mods salen de la prioridad de estadísticas de una guía, sin recuento por ítem. Cuando la guía no nombra base, la base es una elección mía de nivel alto: Balanced Longsword, Death Mail, Blacksteel Gauntlets, Iron Ring, Assassin Garb, Polished Bracers y Jade Amulet.
- `adaptada` (1): Vile Robe, el ejemplo del encargo. La guía de Raise Spectre usa esa base, pero con vida, Spirit y el híbrido de energy shield.

## Limitaciones

- Las guías reflejan lo que recomienda su autor. No sirven para afirmar popularidad.
- Las guías de Comet (Lich) e Ice Nova (Chronomancer) comparten casi todo el equipo, así que sus recuentos no son independientes.
- Faltan plantillas propias de Knight, Assassin y Ritualist: no hubo una guía legible con equipo detallado. Tampoco hay dagas ni escudos pesados.
- Lightning Arrow y Twister vienen de guías de la 0.5.5. Están marcadas como dudosas.
- Los mods de essence, alloy, desecrated y de liga se dejaron fuera de los objetivos, aunque varias guías los usan.

## Ítems para probar el lector

`items-reales.json` tiene 52 raros. Cuarenta son textos copiados del juego que otras herramientas publican como casos de prueba. Doce son ítems de la API oficial de comercio guardados en otro repositorio, con el texto reconstruido. Cada uno indica su fuente. No hay cuentas, personajes ni precios.

Con el `parse.ts` del 28-12-2026, 31 de 52 se leen enteros. El resto:

- 7 están corruptos y el lector los rechaza a propósito.
- 12 tienen algún mod sin correspondencia. Casi todos parecen de versiones anteriores, por ejemplo armas con crítico base (`+4.88% to Critical Hit Chance`), que en los datos de 1.0.1 es un porcentaje. En el Slipstrike Vest de la API la causa es otra: suma en una línea el mod simple y el híbrido.
- 1 tiene un prefijo desecrated sin revelar.
- 1 es un fallo del lector: el juego escribe «You cannot use this item…» y un separador antes del nombre, y el lector no encuentra la base (`real-40`).

## Validación

El script comprueba que cada base existe y cae al nivel indicado, que cada texto está en el archivo de su clase, que se puede tirar a ese nivel, que hay 3 prefijos y 3 sufijos como máximo y que las familias no chocan. Resultado: 60 plantillas, 0 errores.

## Resumen

La última columna es imprescindibles + opcionales.

| Hueco | Base | Build | Evidencia | Objetivos |
|---|---|---|---|---|
| cuerpo | Vile Robe | Infernalist / Raise Spectre | adaptada | 3 + 2 |
| cuerpo | Conjurer Mantle | Lich / Comet e Ice Nova | 7 de 21, 3 guías | 4 + 2 |
| cuerpo | Corvus Mantle | Infernalist / Raise Spectre | 2 de 21, 2 guías | 4 + 0 |
| cuerpo | Slipstrike Vest | Acolyte of Chayula / esbirros de Breach | 1 de 21, 1 guía | 4 + 1 |
| cuerpo | Sleek Jacket | Pathfinder / flechas de veneno | 1 de 21, 1 guía | 3 + 1 |
| cuerpo | Assassin Garb | Infiltrator / Shrapnel Trap | prioridad de guía | 3 + 1 |
| cuerpo | Overclad Armour | Gemling Legionnaire / Unearth | 2 de 21, 1 guía | 4 + 1 |
| cuerpo | Death Mail | Master at Arms / Eviscerate | prioridad de guía | 3 + 1 |
| cuerpo | Soldier Cuirass | Titan / Stampede | 1 de 21, 1 guía | 4 + 1 |
| cuerpo | Ornate Plate | Shaman / Rage Totems | 2 de 21, 1 guía | 4 + 2 |
| casco | Ancestral Tiara | Lich / Comet e Ice Nova | 6 de 22, 2 guías | 3 + 1 |
| casco | Ancestral Tiara | Infernalist / Pyromantic Pact | 1 de 22, 1 guía | 3 + 2 |
| casco | Ancestral Tiara | Infernalist / Raise Spectre | 4 de 22, 2 guías | 4 + 1 |
| casco | Freebooter Cap | Acolyte of Chayula / esbirros de Breach | 1 de 22, 1 guía | 3 + 2 |
| casco | Sorcerous Tiara | Invoker / Ice Strike | 1 de 22, 1 guía | 4 + 1 |
| casco | Gladiatorial Helm | Gemling Legionnaire / Unearth | 7 de 22, 3 guías | 3 + 2 |
| casco | Champion Helm | Tactician / Galvanic Shards | 1 de 22, 1 guía | 3 + 1 |
| casco | Imperial Greathelm | Titan / Stampede | 2 de 22, 2 guías | 3 + 2 |
| guantes | Sirenscale Gloves | Lich / Comet e Ice Nova | 7 de 21, 4 guías | 4 + 1 |
| guantes | Sirenscale Gloves | Infernalist / Pyromantic Pact | 2 de 21, 1 guía | 3 + 2 |
| guantes | Blacksteel Gauntlets | Master at Arms / Eviscerate | prioridad de guía | 3 + 2 |
| guantes | Vaal Mitts | Titan / Stampede | 1 de 21, 1 guía | 3 + 2 |
| guantes | Barbed Bracers | Pathfinder / flechas de veneno | 1 de 21, 1 guía | 3 + 2 |
| guantes | Polished Bracers | Infiltrator / Shrapnel Trap | prioridad de guía | 3 + 2 |
| guantes | Secured Wraps | Invoker / Ice Strike | 1 de 21, 1 guía | 4 + 1 |
| botas | Sekhema Sandals | Lich / Comet e Ice Nova | 6 de 19, 2 guías | 4 + 1 |
| botas | Drakeskin Boots | Spirit Walker / bestia domada | 1 de 19, 1 guía | 3 + 2 |
| botas | Noble Sabatons | Tactician / Galvanic Shards | 9 de 19, 5 guías | 3 + 2 |
| botas | Bulwark Greaves | Titan / Stampede | 9 de 19, 5 guías | 3 + 2 |
| botas | Quickslip Shoes | Pathfinder / flechas de veneno | 2 de 19, 2 guías | 3 + 2 |
| cinturón | Heavy Belt | Titan / Stampede | 4 de 20, 3 guías | 2 + 2 |
| cinturón | Utility Belt | Tactician / Galvanic Shards | 3 de 20, 2 guías | 3 + 2 |
| cinturón | Linen Belt | Infernalist / Pyromantic Pact | 1 de 20, 1 guía | 3 + 0 |
| anillo | Amethyst Ring | Lich / Comet e Ice Nova | 6 de 24, 2 guías | 3 + 1 |
| anillo | Amethyst Ring | Infernalist / Pyromantic Pact | 2 de 24, 1 guía | 3 + 1 |
| anillo | Prismatic Ring | Tactician / Galvanic Shards y Stormblast Bolts | 2 de 24, 2 guías | 3 + 2 |
| anillo | Ruby Ring | Titan / Stampede | 1 de 24, 1 guía | 4 + 1 |
| anillo | Topaz Ring | Shaman / Rage Totems | 3 de 24, 1 guía | 4 + 1 |
| anillo | Iron Ring | Master at Arms / Eviscerate | prioridad de guía | 4 + 0 |
| anillo | Unset Ring | Invoker / Ice Strike | 1 de 24, 1 guía | 3 + 2 |
| amuleto | Solar Amulet | Lich / Comet e Ice Nova | 8 de 23, 3 guías | 3 + 1 |
| amuleto | Solar Amulet | Infernalist / Pyromantic Pact | 2 de 23, 1 guía | 3 + 2 |
| amuleto | Solar Amulet | Gemling Legionnaire / Unearth | 5 de 23, 3 guías | 3 + 1 |
| amuleto | Solar Amulet | Tactician / Galvanic Shards y Stormblast Bolts | 2 de 23, 2 guías | 3 + 1 |
| amuleto | Stellar Amulet | Titan / Stampede | 1 de 23, 1 guía | 3 + 2 |
| amuleto | Jade Amulet | Infiltrator / Shrapnel Trap | prioridad de guía | 3 + 1 |
| arma | Chiming Staff | Lich / Comet e Ice Nova | 1 de 8, 1 guía | 4 + 1 |
| arma | Bone Wand | Gemling Legionnaire / Unearth | 2 de 2, 1 guía | 2 + 2 |
| arma | Rattling Sceptre | Infernalist / Raise Spectre | 6 de 12, 4 guías | 3 + 2 |
| arma | Obliterator Bow | Pathfinder / flechas de veneno | 1 de 1, 1 guía | 3 + 2 |
| arma | Obliterator Bow | Deadeye / Lightning Arrow | prioridad de guía | 4 + 1 |
| arma | Desolate Crossbow | Tactician / Stormblast Bolts | 2 de 2, 2 guías | 3 + 2 |
| arma | Sinister Quarterstaff | Invoker / Ice Strike | 1 de 1, 1 guía | 4 + 1 |
| arma | Massive Greathammer | Titan / Stampede | 1 de 2, 1 guía | 3 + 2 |
| arma | Balanced Longsword | Master at Arms / Eviscerate y Cyclone | prioridad de guía | 3 + 2 |
| arma | Akoyan Spear | Spirit Walker / Twister | prioridad de guía | 4 + 1 |
| arma | Refined Trap | Infiltrator / Shrapnel Trap | prioridad de guía | 3 + 2 |
| offhand | Toxic Quiver | Pathfinder / flechas de veneno | 1 de 1, 1 guía | 3 + 2 |
| offhand | Gutspike Buckler | Acolyte of Chayula / esbirros de Breach | 1 de 1, 1 guía | 4 + 1 |
| offhand | Tasalian Focus | Acolyte of Chayula / esbirros de Breach | 1 de 1, 1 guía | 3 + 0 |
