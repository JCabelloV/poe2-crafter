# Investigación: cómo se craftea en Path of Exile 2

Fecha: 28 de diciembre de 2026. Versión del juego: 1.0.1 (liga Conquerors of Wraeclast).

Objetivo de la app: eliges un ítem, sus modificadores actuales y los que quieres, y la app te da el paso a paso del crafteo.

Cada dato lleva una etiqueta cuando no viene del juego:

- **[juego]** texto o datos extraídos de los archivos del juego.
- **[comunidad]** estimación o guía de jugadores.
- **[calculado]** lo calculé yo a partir de los datos.

## 1. Conclusiones que afectan a la app

1. **Los datos existen y están al día.** El export de [RePoE](https://repoe-fork.github.io/poe2/) corresponde a la versión 1.0.1.2.2 e incluye bases, mods, tiers y nivel requerido. Para Vile Robe da 141 mods normales, los mismos que publica [poe2db](https://poe2db.tw/us/Body_Armours_int). [calculado]
2. **Las probabilidades exactas no son públicas.** En los archivos del juego cada mod tiene peso 0 o 1. Los pesos reales están en el servidor. poe2db publica pesos de la comunidad, y algunos mods no tienen peso medido. La app debe mostrar los porcentajes como estimaciones.
3. **Ya existe una app muy parecida.** [PoE Crafting Solver](https://poecraftingsolver.com/) acepta un ítem pegado o una base blanca, recibe los mods deseados y devuelve pasos, probabilidades y coste. Es gratis y está en español. Ver la sección 7.
4. **Esa app parece no aplicar una regla del juego.** Afecta a los orbes Greater y Perfect. Ver la sección 3.
5. **Headhunter no se craftea con mods.** Es un único. La app necesita un flujo distinto para los únicos.
6. **Casi todas las guías son de antes de la 1.0.** Tres trucos conocidos ya no funcionan. Ver la sección 5.

## 2. Reglas del ítem

| Regla | Detalle |
| --- | --- |
| Rareza | Normal: 0 mods. Mágico: 1 prefijo y 1 sufijo. Raro: 3 prefijos y 3 sufijos. Las joyas raras tienen 2 y 2. |
| La rareza no baja | No hay orbe que devuelva un ítem a Normal. Si sale mal, se quitan mods o se empieza con otra base. |
| Un mod por familia | Si ya hay vida plana, no puede salir otra vida plana. |
| Nivel del ítem | Limita qué tiers pueden salir. El nivel 82 permite todos los tiers de armadura y arma. |
| Mod crafteado | Máximo 1 por ítem. Las essences y las alloys ocupan ese hueco. La runa Astrid's Creativity permite 1 más. [juego] |
| Mod profanado (desecrated) | Máximo 1 por ítem. No se puede fracturar. [juego] |
| Mod fracturado | Queda bloqueado. Nada lo quita ni lo cambia. [juego] |
| Corrupto | La currency normal deja de funcionar. Siempre es el último paso. |

Ecuación de probabilidad: peso de los tiers que quieres, dividido entre el peso de todos los tiers que pueden salir en ese momento.

## 3. Qué hace cada currency

### Orbes básicos [juego]

| Orbe | Se usa en | Efecto |
| --- | --- | --- |
| Orb of Transmutation | Normal | Lo hace Mágico con 1 mod. |
| Orb of Augmentation | Mágico con hueco | Añade 1 mod. |
| Regal Orb | Mágico | Lo hace Raro y añade 1 mod. Conserva los que tenía. |
| Orb of Alchemy | Normal o Mágico | Lo hace Raro con 4 mods. Borra los que tenía. |
| Exalted Orb | Raro con hueco | Añade 1 mod. |
| Chaos Orb | Raro | Quita 1 mod al azar y añade 1 al azar. |
| Orb of Annulment | Mágico o Raro | Quita 1 mod al azar. |
| Divine Orb | Con mods | Vuelve a tirar los valores dentro de cada tier. |
| Fracturing Orb | Raro con 4 o más mods fracturables | Bloquea 1 mod al azar. No se puede usar si ya hay uno fracturado. |
| Orb of Chance | Normal | Lo convierte en único o lo destruye. |
| Vaal Orb | Cualquiera | Lo cambia de forma impredecible y lo corrompe. |
| Architect's Orb | Corrupto | Segunda corrupción. Puede destruir el ítem. |
| Hinekora's Lock | Cualquiera | Muestra el resultado de la próxima currency antes de usarla. |
| Mirror of Kalandra | No único | Crea una copia que no se puede modificar. |

### Versiones Greater y Perfect [juego]

| Orbe | Nivel mínimo Greater | Nivel mínimo Perfect |
| --- | --- | --- |
| Transmutation, Augmentation | 44 | 70 |
| Regal, Exalted, Chaos | 35 | 50 |

El texto del juego (keyword `BetterCurrencyMinimumLevel`) dice que el mod añadido tiene al menos ese nivel, "except if a specific Modifier type would be excluded entirely from being able to roll". Es decir, si ningún tier de un mod llega al mínimo, ese mod todavía puede salir. También dice que el orbe no se puede usar en ítems con un nivel inferior al mínimo.

[Una guía](https://guides-factory.com/guides/poe2-es-helmet-crafting-guide) y [otra más](https://poe2crafting.com/guides/poe2-greater-perfect-orbs) afirman lo contrario. La diferencia es grande. Ejemplo con un Perfect Orb of Transmutation en un casco de Energy Shield de nivel 82 [calculado con pesos de la comunidad]:

| Resultado | Sin la excepción | Con la excepción |
| --- | --- | --- |
| Mods posibles | 12 | 24 |
| Sale un prefijo | 21% | 35% |
| Sale Intelligence | 19,1% | 9,6% |
| Sale crítico | 0% | 1,2% |
| Sale nivel de habilidades de esbirros | 0% | 1,2% |

PoE Crafting Solver muestra 21% y 19% para ese mismo paso, así que coincide con el cálculo sin la excepción. Interpreto que el tier que entra es el más alto que permite el nivel del ítem. Falta confirmarlo con tiradas reales en el juego.

### Essences [juego]

| Tipo | Se usa en | Efecto |
| --- | --- | --- |
| Lesser, normal, Greater | Mágico | Lo hace Raro y añade un mod garantizado. |
| Perfect | Raro | Quita 1 mod al azar y añade un mod garantizado, que a menudo no sale de otra forma. |
| Especiales (Hysteria, Delirium, Horror, Insanity, Abyss, Breach, Sanguar, Bloodbound) | Raro | Igual que las Perfect, con mods exclusivos. |

Si planeas una Perfect Essence, sube a Raro con un Regal Orb. Una Greater Essence gastaría el único hueco crafteado.

Essence of the Abyss añade Mark of the Abyssal Lord. Al profanar después, esa marca se retira y deja un mod profanado de tier más alto.

### Omens de crafteo [juego]

Sinistral significa prefijo y Dextral significa sufijo. Se activa en el inventario y modifica la siguiente currency.

| Omen | Modifica | Efecto |
| --- | --- | --- |
| Sinistral / Dextral Exaltation | Exalted | Añade solo prefijo / sufijo. |
| Greater Exaltation | Exalted | Añade 2 mods. |
| Homogenising Exaltation | Exalted | Añade un mod del mismo tipo que uno existente. |
| Catalysing Exaltation | Exalted | Gasta la calidad del catalyst para favorecer ese tipo de mod. |
| Sinistral / Dextral Coronation | Regal | Añade solo prefijo / sufijo. |
| Homogenising Coronation | Regal | Añade un mod del mismo tipo que uno existente. |
| Sinistral / Dextral Alchemy | Alchemy | Máximo de prefijos / sufijos. |
| Sinistral / Dextral Annulment | Annulment | Quita solo prefijo / sufijo. |
| Greater Annulment | Annulment | Quita 2 mods. |
| Light | Annulment | Quita solo el mod profanado. |
| Whittling | Chaos | Quita el mod de nivel más bajo. |
| Sinistral / Dextral Erasure | Chaos | Quita solo prefijo / sufijo. El mod nuevo puede caer en cualquier lado. |
| Sinistral / Dextral Crystallisation | Perfect Essence, essence corrupta o alloy | Quita solo prefijo / sufijo. |
| Sinistral / Dextral Necromancy | Hueso | Añade solo prefijo / sufijo profanado. |
| Sovereign / Liege / Blackblooded | Hueso en arma o joyería | Garantiza un mod de Ulaman / Amanamu / Kurgal. |
| Abyssal Echoes | Revelado | Permite volver a tirar las 3 opciones una vez. |
| Putrefaction | Hueso | Cambia todos los mods por hasta 6 sin revelar y corrompe. |
| Chance | Orb of Chance | El ítem no se destruye. |
| the Ancients | Orb of Chance | Da un único al azar de la misma clase. |
| Corruption | Vaal Orb | Siempre hay cambio. |
| the Blessed | Divine | Solo cambia los implícitos. |
| Sanctification | Divine en Raro | Multiplica cada mod por 78% a 122%. Bloquea casi todo el crafteo posterior. |

### Huesos y Well of Souls [juego]

Un hueso añade un mod oculto. En el Well of Souls eliges 1 de 3 opciones. Si el ítem está lleno, el hueso quita antes un mod al azar.

| Hueso | Ítem |
| --- | --- |
| Jawbone | Arma o quiver |
| Rib | Armadura |
| Collarbone | Amuleto, anillo o cinturón |
| Cranium | Joya |

Gnawed solo sirve hasta nivel de ítem 64. Preserved no tiene límite. Ancient tiene un nivel mínimo de mod de 40.

### Forgemarks y Bloodvials, nuevos en 1.0 [juego]

Marcas los mods que no quieres. Al reforjar, cada marca se convierte en un mod nuevo al azar y fracturado. No se puede marcar un ítem que ya tiene un mod fracturado.

| Ítem | Básico (ítem hasta nivel 64) | Greater (mínimo 35) | Perfect (mínimo 50) | Bloodvial (solo sufijo) |
| --- | --- | --- | --- | --- |
| Arma o quiver | Crimson Iron | Sanguine Iron | Sovereign Iron | Komaki (solo arma) |
| Armadura | Scarlet Hide | Incurable Hide | Undying Hide | Eldra |
| Cinturón | Scarlet Hide | Incurable Hide | Undying Hide | Sevira |
| Amuleto | Vermilion Gold | Auric Gold | Eternal Gold | Rithva o Sevira |
| Anillo | Vermilion Gold | Auric Gold | Eternal Gold | Rithva |
| Joya | Raw Bloodstone | no hay | no hay | no hay |

Cada Bloodvial da un mod Bloodforged al azar de una lista de 2 a 8 por tipo de ítem, con nivel mínimo 65. Solo cabe una Bloodmark por ítem. Hachas, garras, manguales y carcajes no tienen ninguno. Fuentes: datos del juego (RePoE), [poe2db](https://poe2db.tw/us/Bloodvial_of_Rithva) y [ConquestCapped](https://conquestcapped.com/guides/path-of-exile-2/fractured-reforging/).

Fracturing Orb y Forgemark se excluyen entre sí. El primero que uses cierra el otro camino.

### Otros [juego]

| Currency | Efecto |
| --- | --- |
| Alloys (Runic, Adaptive, Swift, Celestial y otras) | Como una Perfect Essence, con otros mods garantizados. |
| Fluxes (Blazing, Chilling, Crackling, Void) | Cambian 1 resistencia al azar a Fire, Cold, Lightning o Chaos. |
| Catalysts | Calidad en anillos y amuletos para un tipo de mod. |
| Liquid Emotions | Mods garantizados para joyas. |
| Whetstone, Etcher, Scrap | Calidad en arma marcial, arma mágica y armadura. |
| Vaal Infusers | Hasta 10% de calidad por encima del máximo, con riesgo de corromper. |
| Artificer's Orb | Añade un hueco para runa. |

## 4. Crafteos concretos

### Vile Robe (Energy Shield)

Es la túnica de Inteligencia con más Energy Shield base: 171. [juego]

Mods de prefijo que buscas: ES plano (+91 a 96, nivel 79), ES % (101 a 110%, nivel 75), híbrido de ES (nivel 78) o Spirit (+57 a 61, nivel 78). En sufijos, tres resistencias de tier 1 (nivel 82).

Receta de [Guides Factory](https://guides-factory.com/guides/poe2-body-armour-crafting-guide), adaptada a 1.0:

1. Compra una base de nivel 82 con tres huecos de runa.
2. Alterna Orb of Augmentation y Orb of Annulment hasta tener un ES de tier 1 y una resistencia.
3. Usa un Perfect Regal Orb.
4. Añade un Exalted Orb para llegar a 4 mods normales.
5. Usa un Fracturing Orb. Hay 1 posibilidad entre 4 de bloquear el mod que quieres, si todos pesan igual. [comunidad]
6. Si se fracturó un prefijo, completa primero los prefijos. Si fue un sufijo, completa primero los sufijos con Omen of Dextral Exaltation y Omen of Greater Exaltation.
7. Antes del último prefijo, profana y elige un mod inútil, como vida. Esa familia ya no puede salir en el Exalted Orb.
8. Quita el mod profanado con Omen of Light y Orb of Annulment. Profana otra vez con un Ancient Rib.
9. Para el último mod malo usa Omen of Whittling con Chaos Orb. Con mods de nivel 75 o más en el resto, siempre quita el malo.
10. Termina con Divine Orb, calidad, runas y, si quieres arriesgar, Vaal Orb.

Resultado del autor en la 0.5: 1.169 de ES y 133% de resistencias, con un gasto de 180 a 200 Divine Orbs. [comunidad]

Variante corta de un [hilo del foro oficial](https://www.pathofexile.com/forum/view-thread/3859065), de 2025: con ES % e híbrido ya puestos, profana un sufijo sin revelarlo y usa Omen of Homogenising Exaltation con un Greater o Perfect Exalted Orb. Los dos prefijos comparten etiqueta, así que sube la probabilidad de ES plano.

### Jade Tiara y cascos de Energy Shield

Jade Tiara es una base intermedia: 73 de ES. Para un ítem final conviene Ancestral Tiara (109), Kamasan Tiara (103) o Sorcerous Tiara (97). [juego] El conjunto de mods posibles es el mismo.

El único con esta base es Scold's Bridle.

[Guía visual](https://note.com/dekunobow_ggg/n/ndb41738b8e3e?hl=en) con una Jade Tiara real, de la 0.5:

1. Parte de un casco Mágico con dos mods buenos.
2. Regal Orb.
3. Exalted Orbs de uno en uno. Si entra un prefijo que no es de ES, abandona la base.
4. Calidad al 20%: de 250 a 300 de ES.
5. Artificer's Orb y una runa de ES: 323 de ES.
6. Vaal Orb opcional.

Receta de nivel alto de [Guides Factory](https://guides-factory.com/guides/poe2-es-helmet-crafting-guide):

1. Base de nivel 82 (mínimo 78).
2. Perfect Transmutation y Perfect Augmentation. Busca una resistencia y el híbrido de ES con maná.
3. Greater Essence of Opulence para una rareza garantizada, o Perfect Regal Orb.
4. Hueso con Omen of Sinistral Necromancy para asegurar un prefijo.
5. Omen of Greater Exaltation con Greater o Perfect Exalted Orb.
6. Revela en el Well of Souls. Usa Omen of Abyssal Echoes si falta un solo prefijo.

### Headhunter (Heavy Belt)

Es un único, así que sus mods son fijos. Vías según [ConquestCapped](https://conquestcapped.com/guides/path-of-exile-2/headhunter/):

- Orb of Chance sobre un Heavy Belt Normal. Omen of Chance evita que se destruya.
- Drop al azar, Ritual, vendedores y otras fuentes.
- Compra: unos 300 Divine Orbs el 27 de diciembre de 2026.

No encontré una probabilidad verificada. Una guía estima 1 entre 1.000 y 2.000 orbes para cualquier único de cinturón en la 0.5. [comunidad]

Desde la 1.0, corromperlo puede añadir un encantamiento que sustituye uno de los mods robados.

Heavy Belt Raro es otro caso, y ese sí se craftea: Perfect Transmutation, Perfect Augmentation, Perfect Regal y dos Perfect Exalted, el segundo con Omen of Greater Exaltation. Solo sigues si el cinturón Mágico tiene una resistencia. Fuente: [RankedBoost](https://rankedboost.com/path-of-exile-2/crafting/how-to-craft-belts/).

### Espada física

Receta de [ConquestCapped](https://conquestcapped.com/guides/path-of-exile-2/weapon-crafting/), actualizada el 27 de diciembre de 2026:

1. Compra una espada Mágica de nivel 82 con mucho % de daño físico.
2. Regal Orb. No uses una essence si planeas una Perfect Essence.
3. Completa los prefijos con Exalted Orb y Omen of Sinistral Exaltation, o con Preserved Jawbone y Omen of Sinistral Necromancy.
4. Con un solo sufijo que no necesitas, usa Omen of Dextral Crystallisation y Perfect Essence of Battle: +2 a todas las habilidades de ataque, o +3 a dos manos.
5. Completa los sufijos.
6. Para si no llega a unos 500 de DPS físico.
7. Calidad, huecos y runas.

### Otros crafteos con receta

| Ítem | Idea central | Fuente |
| --- | --- | --- |
| Botas con velocidad | Compra botas Mágicas con 30% de velocidad y una resistencia. Greater Essence de otra resistencia. Exalted con omens. Coste: 15 a 35 Exalted Orbs. | [ConquestCapped](https://conquestcapped.com/guides/path-of-exile-2/crafting/) |
| Varita con +2 | Consigue un sufijo bueno, Regal Orb, sufijos y luego Perfect Essence of Sorcery con Omen of Sinistral Crystallisation. Coste: 70 a 110 Exalted Orbs. | [ConquestCapped](https://conquestcapped.com/guides/path-of-exile-2/crafting/) |
| Gold Ring con rareza | Perfect Transmutation y Augmentation, Greater Essence of Opulence, luego catalysts con Omen of Catalysing Exaltation. | [Guides Factory](https://guides-factory.com/guides/poe2-ring-crafting-guide) |
| Gold Amulet | Spirit fracturado y +3 a habilidades. Primero sufijos con catalysts. Mejor nivel 80 u 81 que 82, para que Whittling no quite el +3. | [Guides Factory](https://guides-factory.com/guides/poe2-amulet-crafting-guide) |
| Guantes de proyectiles | La runa Kolr's Hunt abre mods nuevos. Fractura uno y completa el resto. | [Guides Factory](https://guides-factory.com/guides/poe2-gloves-crafting-guide) |

### Qué usan los mejores jugadores

[PoE Crafting Solver](https://poecraftingsolver.com/best-items/) leyó en poe.ninja los ítems raros de 12 builds populares el 18 de diciembre de 2026. Las bases que propone son Sorcerous Tiara, Vaal Wraps, Luxurious Slippers, Stellar Amulet, Prismatic Ring, Vampiric Longsword, Warmonger Bow, Siege Crossbow y Omen Sceptre. Sirven como primeros casos de prueba.

## 5. Trucos antiguos que ya no funcionan en 1.0

- Fracturar con 3 mods normales y 1 profanado para tener 1 entre 3. Ahora hacen falta 4 mods fracturables.
- Combinar ítems en el Recombinator. Ya no está en el juego.
- Repetir Fluxes para crear varias resistencias iguales. Ahora cada uno cambia un solo mod.

Otro cambio: los niveles de habilidades de hechizo en varitas, bastones y focos pasaron a ser prefijos y bajaron de valor.

## 6. Contradicciones entre fuentes

| Tema | Lo que dicen | Qué usar |
| --- | --- | --- |
| Nivel mínimo de orbes Greater y Perfect | Dos guías excluyen los mods sin tier suficiente. El texto del juego no. | El texto del juego. Confirmar con tiradas. |
| Lado del mod que da un Forgemark | poe2crafting: el mismo lado. PoE Crafting Solver: cualquiera. | Sin resolver. |
| Forgemark sobre un mod crafteado o profanado | PoE Crafting Solver: no se puede. ConquestCapped: se marca el profanado y se vuelve a profanar. | Resuelto: se puede. 14 crafteos publicados reforjan con un mod crafteado y 6 marcan el profanado. Solo lo impide un mod fracturado. |
| Resultados de Vaal Orb | La comunidad estima cuatro resultados de 25% en equipo. | Mostrar como estimación. |
| Peso de la vida | Un autor dice que sale el doble que otros mods. poe2db le da el mismo peso por tier, y tiene más tiers. | Pesos de poe2db. |

## 7. Qué significa para la app

### La competencia

| | PoE Crafting Solver | poe2crafting.com |
| --- | --- | --- |
| Qué hace | Calcula el plan más barato desde tu ítem hasta el objetivo | Simulador de orbes. Su guía por ítem está en reconstrucción |
| Límites que vi | Hasta media hora para 6 mods de tier 1. Planes de 20 pasos con muchas ramas. No aplica la excepción del nivel mínimo | No planifica todavía |

### Dónde puede ser mejor la tuya

- Pasos cortos que explican el motivo de cada uno. Los planes actuales listan ramas y porcentajes.
- La regla del nivel mínimo, si las tiradas la confirman.
- Un flujo para únicos como Headhunter, que decida entre Orb of Chance y comprar.

### Primera versión propuesta

1. Datos de RePoE, con los pesos de poe2db aparte y marcados como estimación.
2. Entrada: base, nivel, mods actuales y mods deseados. Pegar el ítem con Ctrl+C evita teclearlo.
3. Validación inmediata: mods imposibles, dos mods de la misma familia, más de 3 por lado, nivel insuficiente.
4. Motor de estrategias. Cada receta de la sección 4 es una plantilla con condiciones. La app elige las que aplican, calcula la probabilidad de cada paso y las ordena.
5. El plan óptimo exacto queda para después. Es la parte cara, y ya hay una app que la hace.

### Riesgos

- El contenido de poe2db está bajo CC BY-NC-SA 3.0 salvo que indique otra cosa. Permite uso no comercial con atribución. Si quieres monetizar, necesitas otra fuente de pesos.
- Las reglas cambian con cada parche. Deben vivir en datos, no repartidas por el código.

## 8. Lo que no pude comprobar

- Mobalytics, allthings.how, VULKK y poe2wiki.net bloquean la lectura automática. De los tres primeros solo vi los resúmenes del buscador.
- No leí las notas oficiales de la 1.0. Los cambios vienen de resúmenes que las citan y del historial de poe2db.
- No probé nada dentro del juego.
