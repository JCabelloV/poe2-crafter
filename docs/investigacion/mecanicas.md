# Mecánicas de crafteo de Path of Exile 2 1.0.1

Investigación del 28 de diciembre de 2026. La columna "En la app" compara con el commit `6770632` de esa madrugada. El código seguía cambiando mientras escribía esto.

Marcas de certeza:

- **[juego]**: texto oficial, notas de parche o datos extraídos del juego.
- **[comunidad]**: guías o pruebas de jugadores.
- **[inferido]**: conclusión mía a partir de los datos. Nadie la confirma.
- **[dudoso]**: fuentes que se contradicen, sin prueba o anteriores a la 1.0.

## 1. Lo más importante

1. **Ocho omens ya no se consiguen en liga**, aunque poe2db, RePoE y varias guías los sigan mostrando. Son Greater Annulment, los dos de Alchemy, los dos de Coronation, los dos Homogenising y Corruption. Ver la sección 3.
2. **Error en Void Flux de la app.** `ItemWorld.flux` empareja los tiers contando desde el mejor. La tabla del juego no funciona así: de 31 a 35% pasa a 20 a 23% de caos, y la app da 16 a 19%. Falla en los cinco tiers de 11 a 35%. Ver la ficha 5.4.
3. **La app no lee el límite de afijos de cada base.** `capOf` usa 3 por lado salvo en joyas. Trece bases de anillo y amuleto tienen otro límite. Ver la ficha 5.1.
4. **La mayor laguna para crafteos reales de anillos y amuletos** son los catalizadores con Omen of Catalysing Exaltation. Nadie publica cuánto sube la probabilidad.
5. **Forgemark no tiene límite de marcas** y la app solo modela una. El texto oficial solo prohíbe marcar un ítem con un mod fracturado.

## 2. Fuentes y método

| Fuente | Versión o fecha | Uso |
|---|---|---|
| RePoE (`.cache/base_items.json`, `.cache/mods.json`, y sus `keywords` y `augments`) | 1.0.1 | [juego] Textos, límites, dominios y tags |
| [poe2db](https://poe2db.tw/us/Modifiers) | 1.0.1 | [juego] Pesos, listas de mods por página, equivalencias de Flux |
| poe.ninja (`.cache/ninja-*.json` y otras categorías) | Liga actual, 28 dic 2026 | Saber si algo circula en la liga. Aquí no se anotan precios |
| [Notas 1.0.0](https://pathofexile2.com/community/post/683) | 7 dic 2026 | [juego] |
| [1.0.0b](https://pathofexile2.com/community/post/8442), [1.0.0c](https://pathofexile2.com/community/post/12865), [1.0.1](https://pathofexile2.com/community/post/24252) | dic 2026 | [juego] |
| [Notas 0.3.0](https://www.pathofexile.com/forum/view-thread/3826682), [0.4.0](https://www.pathofexile.com/forum/view-thread/3883495), [0.5.0](https://www.pathofexile.com/forum/view-thread/3932540) | ago 2025, dic 2025, may 2026 | [juego] Solo para saber qué se retiró. La 1.0 no devuelve nada de eso |
| ConquestCapped: [corrupción](https://conquestcapped.com/guides/path-of-exile-2/corruption/), [crafteo](https://conquestcapped.com/guides/path-of-exile-2/crafting/), [marcas](https://conquestcapped.com/guides/path-of-exile-2/fractured-reforging/), [armas](https://conquestcapped.com/guides/path-of-exile-2/weapon-crafting/), [catalizadores](https://conquestcapped.com/guides/path-of-exile-2/catalysts/) | 1.0, dic 2026 | [comunidad] |
| [PoE Crafting Solver](https://poecraftingsolver.com/guides/fracturing/), poe2crafting, [Gamingcy](https://gamingcy.com/blog/poe-2-forgemark-bloodmark-crafting-guide), [games.gg](https://games.gg/path-of-exile-2/guides/path-of-exile-2-reforging-guide/), [dving](https://dving.net/guides/poe-2-catalysts-guide) | 1.0 | [comunidad] |
| [Rankedboost, joyas](https://rankedboost.com/path-of-exile-2/crafting/jewel-crafting/) | 0.5.5 con cambios de 1.0 | [comunidad] |

No usé mobalytics.gg, allthings.how, vulkk.com ni poe2wiki.net. El 28 de diciembre pedí una página de poe2wiki (`/wiki/3-to-1`) por error, porque el encargo la excluye. No uso su contenido aquí. u4gm respondió 403. Varias páginas de maxroll y ConquestCapped dieron 404.

### Cómo descarté restos de PoE1

RePoE marca como publicados cientos de objetos que no existen en PoE2. Son 634 currencys que no salen en poe.ninja. Un nombre entra en este inventario si cumple una de estas condiciones:

- Aparece en poe.ninja en la liga actual.
- Su página de poe2db tiene un uso actual, o las notas 0.3 a 1.0.1 lo nombran como disponible.

Con ese filtro quedan fuera:

| Grupo descartado | Cómo se supo |
|---|---|
| Alteration, Scouring, Fusing, Chromatic, Binding, Blessed, Sacred, Engineer's, Ancient Orb | No están en poe.ninja y solo tienen texto heredado |
| Eldritch, Tainted, orbes de influencia, Awakener's, Dominance, Enkindling, Instilling | Igual. Las mecánicas a las que afectan no existen en PoE2 |
| Fósiles, resonadores, lifeforce de Harvest, redes de Beasts, sextantes | Igual |
| Recombinator y Omen of Recombination | Las notas 0.5.0 los retiran |
| Bloodstone of Sevira | poe2db lo marca como fuera del juego |
| Rotmother's Ducat | poe2db lo nombra en su configuración, sin objeto ni mods |
| "Altered Cranium" | No existe. Da 404 en poe2db y no está en RePoE ni en poe.ninja. El único hueso "Altered" es Altered Collarbone |
| Preserved Vertebrae, Ancient Infuser, Vision Runes, Crystallised Corruption, Core Destabiliser | Existen, pero afectan a waystones, tablets, gemas o soul cores. No a equipo |

## 3. Omens que ya no se consiguen

| Omen | Efecto según su texto | Estado | Fuente |
|---|---|---|---|
| Omen of Greater Annulment | Annulment quita dos mods | Retirado en 0.3.0 | Notas 0.3.0 |
| Omen of Sinistral / Dextral Alchemy | Alchemy da el máximo de prefijos / sufijos | Retirados en 0.3.0 | Notas 0.3.0 |
| Omen of Sinistral / Dextral Coronation | Regal añade solo prefijo / sufijo | Retirados en 0.3.0 | Notas 0.3.0 |
| Omen of Homogenising Exaltation / Coronation | Exalted / Regal añade un mod del mismo tipo que otro del ítem | No caen desde 0.4.0. Desde 0.5.0, solo por intercambio en Standard | Notas 0.4.0 y 0.5.0 |
| Omen of Corruption | Vaal Orb siempre cambia algo | Sin fuente desde 0.5.0. Solo Standard | Notas 0.5.0 |

Todo es [juego]. Además, ninguno aparece en poe.ninja. ConquestCapped, poe2crafting y Rankedboost los presentan como usables, y se equivocan para la liga actual.

**Regla para la app:** no ofrecerlos. Si algún día hay un modo Standard, estas serían las reglas:

- **Greater Annulment**: rareza sin cambios. Quita dos mods al azar sin repetir. No se combina con Omen of Light [comunidad].
- **Alchemy de lado**: resultado Raro con 3 mods del lado elegido y 1 del otro. El reparto 3 y 1 es [inferido] de "cuatro mods" y "máximo".
- **Coronation de lado**: `add` con `side`, de Mágico a Raro.
- **Homogenising**: ver la duda 6.4.

## 4. Tabla completa

Claves: "Marcial" es arma de ataque. "Joyería" es anillo, amuleto y cinturón. "N", "M" y "R" son Normal, Mágico y Raro.

Salvo que se diga otra cosa, nada de esto funciona en ítems corrompidos, reflejados o santificados. [juego]

### 4.1 Orbes básicos

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Orb of Transmutation (Greater, Perfect) | N | A Mágico con 1 mod. Nivel mínimo 44 y 70 | Sí | [juego] RePoE |
| Orb of Augmentation (Greater, Perfect) | M con hueco | Añade 1 mod. Mínimo 44 y 70 | Sí | [juego] |
| Regal Orb (Greater, Perfect) | M | A Raro y añade 1 mod. Mínimo 35 y 50 | Sí | [juego] |
| Orb of Alchemy | N o M | A Raro con 4 mods al azar. Descarta los que había | Sí | [juego] |
| Exalted Orb (Greater, Perfect) | R con hueco | Añade 1 mod. Mínimo 35 y 50 | Sí | [juego] |
| Chaos Orb (Greater, Perfect) | R | Quita 1 mod al azar y añade otro. Mínimo 35 y 50 | Sí | [juego] |
| Orb of Annulment | M o R | Quita 1 mod al azar | Sí | [juego] |
| Fracturing Orb | R con 4 o más mods fracturables y ninguno fracturado | Bloquea 1 mod al azar | Sí | [juego] |
| Divine Orb | Cualquiera con valores | Vuelve a tirar los valores numéricos | Al final | [juego] |
| Orb of Chance | N | Pasa a Único o se destruye | No: solo sirve para sacar únicos | [juego] |
| Mirror of Kalandra | Equipable no único | Crea una copia que no se puede modificar | No: copia un ítem ya terminado | [juego] |
| Hinekora's Lock | Cualquier ítem | Muestra el resultado de la siguiente currency. Se pierde al modificar el ítem | No: puedes usarlo antes de una jugada arriesgada | [juego] |
| Vaal Orb | Equipo y joyas | Cambio imprevisible y corrompe | Al final | [juego] |

### 4.2 Omens de crafteo disponibles

| Nombre | Orbe | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Sinistral / Dextral Exaltation | Exalted | Solo prefijo / solo sufijo | Sí | [juego] |
| Greater Exaltation | Exalted | Añade 2 mods | Sí | [juego] |
| Catalysing Exaltation | Exalted | Gasta toda la calidad de catalizador y sube la probabilidad de mods de ese tipo | Sí. La fuerza del catalizador es un supuesto: duplica el peso | [juego] |
| Sinistral / Dextral Erasure | Chaos | Quita solo prefijo / sufijo | Sí | [juego] |
| Whittling | Chaos | Quita el mod de menor nivel | Sí | [juego] |
| Sinistral / Dextral Annulment | Annulment | Quita solo prefijo / sufijo | Sí | [juego] |
| Light | Annulment | Quita solo mods profanados | Sí | [juego] |
| Sinistral / Dextral Crystallisation | Perfect o Corrupted Essence, alloys | Quita solo prefijo / sufijo | Sí | [juego] |
| Sinistral / Dextral Necromancy | Huesos | Añade solo prefijo / sufijo profanado | Sí | [juego] |
| Abyssal Echoes | Revelado | Permite volver a tirar las opciones una vez | Sí | [juego] |
| Sovereign (Ulaman), Liege (Amanamu), Blackblooded (Kurgal) | Huesos | Garantiza un mod de ese señor. Solo armas y joyería | Sí | [juego] |
| Putrefaction | Huesos | Sustituye todos los mods por hasta 6 sin revelar y corrompe | No: corrompe y nadie ha publicado sus probabilidades | [juego] |
| the Blessed | Divine | Solo vuelve a tirar los implícitos | No: solo cambia valores | [juego] |
| Sanctification | Divine en R | Santifica el ítem | No: apuesta final | [juego] |
| Chance | Chance | No destruye el ítem | No: solo sirve para únicos | [juego] |
| the Ancients | Chance | Da un único al azar de la misma clase | No: solo sirve para únicos | [juego] |

### 4.3 Essences, alloys y líquidos

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Lesser, normal y Greater Essence | M | A Raro y añade 1 mod crafteado garantizado | Sí | [juego] |
| Perfect Essence | R | Quita 1 mod al azar y añade 1 crafteado garantizado | Sí | [juego] |
| Essence of Delirium, Horror, Hysteria, Insanity | R | Igual que una Perfect | Sí | [juego] |
| Essence of the Abyss | R | Añade Mark of the Abyssal Lord | Sí, con Omen of Crystallisation | [juego] |
| Essence of the Breach | R, joyería | Prefijo +20% de calidad máxima, crafteado y **fracturado** | Sí | [juego] |
| Bloodbound Essence | R, arma marcial | Quita 1 y añade 1 garantizado. Nueva en 1.0.1 | Sí | [juego] |
| Essence of the Sanguar | R, arma de hechizos | Igual. Nueva en 1.0.1 | Sí | [juego] |
| Essences "of the Infinite" | M | Dan un atributo al azar entre tres | No: el atributo sale al azar | [juego] |
| Essences de Runic Ward | M o R según grado | Mod de Runic Ward garantizado | No: esos mods no salen en ninguna guía ni plantilla | [juego] |
| 13 alloys: Runic, Adaptive, Protective, Expansive, Swift, Cyclonic, Prismatic, Mystic, Sovereign, Celestial, Transcendent, Runebinder's, Runefather's | R de la clase indicada | Quita 1 mod al azar y añade 1 crafteado garantizado | Sí | [juego] |
| Liquids normales | R, joya básica | Quita 1 mod al azar y añade 1 crafteado garantizado | Sí | [juego] |
| Ancient liquids | R, joya Time-Lost | Igual | Sí | [juego] |
| (Ancient) Potent Liquid Contempt | R, joya | +1 prefijo o +1 sufijo permitido. Crafteado y fracturado | Sí | [juego] |

### 4.4 Profanación

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Gnawed Jawbone / Rib / Collarbone | R de nivel de ítem 64 o menos | Profana sin nivel mínimo | Sí | [juego] |
| Preserved Jawbone / Rib / Collarbone | R | Profana sin límites | Sí | [juego] |
| Ancient Jawbone / Rib / Collarbone | R | Profana con nivel mínimo de mod 40 | Sí | [juego] |
| Preserved Cranium | R, joya | Profana. No tiene versión Gnawed ni Ancient | Sí | [juego] |
| Altered Collarbone | R, joyería | Profana con posibilidad de mods de otro mundo | No: nadie ha publicado sus probabilidades | [juego] |

Jawbone sirve para arma y carcaj, Rib para armadura y Collarbone para joyería.

### 4.5 Marcas y reforja

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Crimson / Sanguine / Sovereign Iron | Arma o carcaj | Pone una Forgemark sobre el mod elegido | Sí, hasta dos marcas a la vez | [juego] |
| Scarlet / Incurable / Undying Hide | Armadura o cinturón | Igual | Sí, hasta dos marcas a la vez | [juego] |
| Vermilion / Auric / Eternal Gold | Amuleto o anillo | Igual | Sí, hasta dos marcas a la vez | [juego] |
| Raw Bloodstone | Joya | Igual, sin límites de nivel | Sí, hasta dos marcas a la vez | [juego] |
| Bloodvial of Komaki / Eldra / Rithva / Sevira | Arma / armadura / amuleto o anillo / amuleto o cinturón | Bloodmark sobre un **sufijo**. Máximo una por ítem | Sí, solo o con Forgemarks | [juego] |
| Sanguar Resin / Thread / Oil | Arma o carcaj / armadura o cinturón / amuleto o anillo. Nivel de ítem 35 o menos | Sube 1 tier el mod elegido, sin volver a tirarlo | No: solo para ítems de campaña | [juego] |

Los tres nombres de cada fila son grado básico (nivel de ítem 64 o menos), Greater (nivel mínimo 35) y Perfect (mínimo 50).

### 4.6 Resistencias, calidad y sockets

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Blazing / Chilling / Crackling Flux | M o R | Convierte 1 resistencia elemental al azar en Fire / Cold / Lightning | Sí, en resistencias simples | [juego] |
| Void Flux | M o R | Convierte 1 resistencia elemental al azar en Chaos | Sí, en resistencias simples | [juego] |
| Perfect Flux | Ítem con habilidades | Sube las habilidades del ítem a nivel 20 | No: no cambia los mods | [juego] |
| 13 catalizadores | Anillo o amuleto | Calidad de un tipo. Sustituye a la de otro tipo | Sí, junto a Catalysing Exaltation, y al final | [juego] |
| 13 Refined Catalysts | Joya | Igual | Al final | [juego] |
| Blacksmith's Whetstone | Arma marcial | Calidad | Al final | [juego] |
| Arcanist's Etcher | Varita, bastón, cetro | Calidad | Al final | [juego] |
| Armourer's Scrap | Armadura | Calidad | Al final | [juego] |
| Glassblower's Bauble | Frasco | Calidad | No: la app no craftea frascos | [juego] |
| Artificer's Orb | Arma marcial, varita, bastón, armadura | Añade 1 socket de augment | Al final | [juego] |
| Orb of Extraction | Ítem con augments | Destruye el ítem y devuelve los augments no ligados | No: destruye el ítem | [juego] |
| Vaal Blacksmith's / Armourer's / Arcanist's / Catalysing Infuser | Igual que su calidad, ya en el máximo | Supera el máximo hasta un 10%, con posibilidad de corromper | No: puede corromper y no se sabe cuánto | [juego] |

### 4.7 Corrupción y santificación

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Architect's Orb | Equipo o joya **corrompidos** | Modifica o destruye | No: apuesta final | [juego] |
| Kopec's Orb of Sacrifice | Armadura R corrompida | Mejora el encantamiento de corrupción y quita 1 mod al azar | No: apuesta final | [juego] |
| Kamasa's Orb of Sacrifice | Joyería R corrompida | Igual | No: apuesta final | [juego] |
| Yaomac's Orb of Sacrifice | Arma o carcaj R corrompidos | Igual | No: apuesta final | [juego] |
| Yugul's Orb of Sacrifice | Joya R corrompida | Igual | No: apuesta final | [juego] |
| Vaal Siphoner | Joyería R corrompida | Tras cierto número de muertes, baja un mod y mejora los demás | No: apuesta final | [juego] |
| Vaal Cultivation Orb | Únicos | Cambia mods de un único Vaal o da otro único corrompido | No: solo sirve para únicos | [juego] |

### 4.8 Runas y soul cores que cambian las reglas

Cada una tiene límite de 1 por ítem. No entran en ítems corrompidos ni santificados desde la [0.5.4](https://www.pathofexile.com/forum/view-thread/3975218). [juego]

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Astrid's Creativity | Cualquier equipo con socket | Permite 1 mod crafteado más. Ligada desde 1.0 | Sí. Márcala al preparar el crafteo | [juego] |
| Serle's Triumph | Cualquier equipo con socket | +1 sufijo permitido. Ligada | Sí. Márcala al preparar el crafteo | [juego] |
| Kolr's Hunt | Guantes | Abre los 28 mods Marksman | No: nadie ha publicado los pesos de los mods que abre | [juego] |
| Katla's Gloom | Guantes | Abre los 23 mods Decay | No: nadie ha publicado los pesos de los mods que abre | [juego] |
| Uhtred's Sidereus | Botas | Abre los 17 mods Chronomancy | No: nadie ha publicado los pesos de los mods que abre | [juego] |
| Medved's Tending | Pechera | Abre los 21 mods Soul | No: nadie ha publicado los pesos de los mods que abre | [juego] |
| Vorana's Carnage | Casco | Abre los 30 mods Berserking | No: nadie ha publicado los pesos de los mods que abre | [juego] |
| Thrud's Might | Armas | Abre los 9 mods Destruction. Cierra velocidad y daño crítico | No: nadie ha publicado los pesos de los mods que abre | [juego] |
| Cadigan's Epiphany | Guantes | Destruye los sockets de augment y crea uno de joya | No: no cambia los mods | [juego] |
| Atziri's Soul Core of Devotion / Vitality / Alacrity / Inoculation | Casco, pechera, guantes, botas | Corromper siempre cambia algo | Al final | [juego] |
| Raven-Touched Shard | Casco | El casco admite una instilación | No: no cambia los mods | [juego] |
| Aldur's Legacy | Un único | Lo destruye y crea una runa Legacy | No: destruye el ítem | [juego] |

### 4.9 Bancos y origen del ítem

| Nombre | En qué se usa | Efecto exacto | En la app | Fuente |
|---|---|---|---|---|
| Reforging Bench (Varric) | Ítem marcado | Revela todas las marcas a la vez como mods fracturados | Sí | [juego] y [comunidad] |
| Forgemaster's Bench | 3 ítems iguales | Da 1 ítem nuevo. Era el Reforging Bench antes de 1.0 | No: no conserva los mods | [comunidad] |
| Genesis Tree | Wombgifts | Crea anillos y cinturones con mods propios | No | [juego] poe2db |
| Runeforging con Verisium | Armadura | Añade Runic Ward | No | [comunidad] |
| Recombinator | No disponible | Desactivado en 0.5.0 | No | [juego] |

## 5. Fichas de lo que falta o está incompleto

### 5.1 Límites de afijos por base

**Certeza: alta. [juego]** El dato ya está en `public/data/index.json`, campo `implicits`.

1. Parte del límite de la rareza: Mágico 1/1, Raro 3/3. En joya Rara, 2/2.
2. Suma los cambios de la base. También los de runas como Serle's Triumph y de mods como Liquid Contempt.
3. Aplica el cambio **en todas las rarezas**. El texto oficial da un ejemplo: con +1 sufijo, un Mágico admite 1 prefijo y 2 sufijos. Con −1/−1, un Mágico no admite ninguno.

| Base | Prefijos | Sufijos | Raro |
|---|---|---|---|
| Dusk (anillo, amuleto) | +1 | −1 | 4/2 |
| Gloam (anillo, amuleto) | −1 | +1 | 2/4 |
| Penumbra (anillo, amuleto) | +2 | −2 | 5/1 |
| Tenebrous (anillo, amuleto) | −2 | +2 | 1/5 |
| Twisted Amulet, Lament Amulet | −1 | 0 | 2/3 |
| Distorted Amulet, Portent Amulet | 0 | −1 | 3/2 |
| Absent Amulet | −1 | −1 | 2/2 |

En la app, `limit` tiene que pasar de un número a un par `{P, S}` por base. Las plantillas y los avisos de "tres prefijos" también dependen de esto.

**Nota:** en la app, `open()` solo suma el hueco extra de Contempt si el ítem es Raro. No importa, porque los líquidos solo van en Raros.

### 5.2 Catalizadores y Omen of Catalysing Exaltation

**Certeza: alta en la calidad, baja en el efecto del omen.**

| Catalizador | Tag de mod | Catalizador | Tag de mod |
|---|---|---|---|
| Flesh | `life` | Chayula's | `chaos` |
| Neural | `mana` | Reaver | `attack` |
| Carapace | `defences` | Sibilant | `caster` |
| Uul-Netol's | `physical` | Skittering | `speed` |
| Xoph's | `fire` | Adaptive | `attribute` |
| Tul's | `cold` | Necrotic | `minion` |
| Esh's | `lightning` | | |

Los tags existen en `mods.json` y la app ya los guarda en `tags`. La relación entre nombre y tag es [inferido] del texto.

Regla de calidad:

1. Ítem: anillo o amuleto. Las versiones Refined, joya. **No sirven en cinturones.**
2. Si la calidad era de otro tipo, empieza de cero con el tipo nuevo.
3. Máximo 20%. Breach Ring suma 20, Refined Breach Ring suma 25 y Essence of the Breach suma 20. Tope absoluto de 50% desde 1.0. [juego]
4. Multiplica el valor de los mods con ese tag. No cambia el tier.

Regla del omen:

1. Requisitos: Raro con hueco y calidad de catalizador.
2. Multiplica por `k(calidad)` el peso de los mods con el tag.
3. Tira el Exalted Orb con esos pesos y con el nivel mínimo del orbe.
4. Calidad a 0. Hay que volver a ponerla al final.

**Sin saber:** el valor de `k`. Busqué en poe2db, ConquestCapped, dving, PoE Crafting Solver y la web. Nadie publica una cifra. La app puede pedir ese valor como supuesto editable y avisar de que el porcentaje es una estimación.

**Sin saber:** si se combina con Sinistral, Dextral o Greater Exaltation. No comparten grupo exclusivo, así que lo más probable es que sí. [inferido]

### 5.3 Forgemark: varias marcas, lado y mods especiales

**Certeza: alta en el proceso, media en los mods crafteados y profanados.**

1. El ítem no puede tener ningún mod fracturado. [juego]
2. Comprueba el nivel de ítem: 64 o menos con el grado básico. Raw Bloodstone no tiene límite. [juego]
3. Elige un mod. Desaparece y su sitio queda ocupado por una marca.
4. Repite cuantas veces quieras. No hay límite de Forgemarks. Se pueden mezclar grados. [juego] y [comunidad]
5. Puedes añadir una Bloodmark sobre un sufijo. Una por ítem. [juego]
6. Reforja: cada marca se convierte en un mod fracturado del mismo lado. Todas a la vez. [comunidad]
7. Cada mod sale de los mods normales del ítem, con los pesos normales y el nivel mínimo de su marca. No repite familia. El nivel mínimo aplica la excepción de "si el tipo entero quedaría fuera". [comunidad]
8. La Bloodmark sale de los mods Bloodforged de esa clase, con igual probabilidad. [comunidad]
9. El ítem queda cerrado a más marcas y a Fracturing Orb. Los demás mods se siguen crafteando.

En la app: `forge` tiene que aceptar una lista de marcas y tirar todos los mods en una sola jugada. Forgemark y Bloodvial van juntas en la misma reforja, y hoy la app obliga a elegir una.

**Sin saber:** en qué orden se resuelven las marcas. Solo afecta a qué familias quedan libres, y el cambio es pequeño.

**Sanguar (Upgrading Forgemark):** igual, pero el mod sube un tier sin volver a tirarse. Solo actos 1 y 2 y nivel de ítem 35 o menos. No sé si el mod queda fracturado. [dudoso]

### 5.4 Fluxes

**Certeza: alta. [juego]** Texto de RePoE, notas 1.0.0 y [tabla de poe2db](https://poe2db.tw/us/Void_Flux).

1. Rareza: Mágico o Raro.
2. Candidatos: mods de resistencia de los otros elementos, sin fracturar. Elige **uno** al azar.
3. Lo cambia por el equivalente. No puede dejar dos mods del mismo tipo.

| Fire, Cold o Lightning | Chaos |
|---|---|
| 6 a 10% | 4 a 7% |
| 11 a 15% | 8 a 11% |
| 16 a 20% | 12 a 15% |
| 21 a 25% | 16 a 19% |
| 26 a 30% | 16 a 19% |
| 31 a 35% | 20 a 23% |
| 36 a 40% | 20 a 23% |
| 41 a 45% | 24 a 27% |
| 13 a 17%, doble con Chaos | 24 a 27% |
| +1, +2 o +3% de resistencia máxima | Igual, de Chaos |
| Joya Time-Lost, 5 a 7% | 4 a 5% |

**Corrección en la app.** `ItemWorld.flux` calcula `rank` desde el mejor tier. Hay que usar esta tabla:

| Tier elemental | App hoy | Juego |
|---|---|---|
| 31 a 35% | 16 a 19% | 20 a 23% |
| 26 a 30% | 12 a 15% | 16 a 19% |
| 21 a 25% | 8 a 11% | 16 a 19% |
| 16 a 20% | 4 a 7% | 12 a 15% |
| 11 a 15% | 4 a 7% | 8 a 11% |

Entre elementos, los 8 tiers coinciden y la app acierta. También faltan los mods dobles, los de resistencia máxima, los de joya y los ítems Mágicos.

**Sin saber:** si convierte mods crafteados o profanados. El texto no lo prohíbe.

### 5.5 Huesos que faltan

**Altered Collarbone. Certeza: alta en la lista, nula en la probabilidad.**

1. Igual que Preserved Collarbone.
2. Entre las tres opciones pueden salir mods de otro mundo: 4 en amuletos, 16 en anillos y 16 en cinturones.
3. Están en poe2db como `breach_otherworldly`. En `mods.json` tienen dominio `desecrated` y el tag `breach_desecration`. Son de nivel 1.

**Sin saber:** la probabilidad. poe2db da peso 1 a todos, que quiere decir "sin medir". Tampoco se sabe si los omens de señores excluyen estos mods.

**Omen of Putrefaction. Certeza: alta en el texto, baja en el reparto.**

1. Requisitos de cualquier profanación.
2. Quita todos los mods. Añade hasta 6 sin revelar y corrompe.
3. Se revelan de uno en uno, con tres opciones cada vez.

**Sin saber:** cuántos salen y qué pasa con los mods fracturados. No combina con Necromancy. [comunidad] Es una jugada final: después no hay más crafteo.

**Reglas de profanación para comprobar en la app.** Con 6 mods, quita uno al azar y añade el profanado en el mismo lado. Con huecos, va a un lado abierto. Con la Mark of the Abyssal Lord, siempre quita la marca y sale un mod de tier más alto, según el texto. La app aún no modela ese "tier más alto", y no hay números. [juego] y [comunidad]

### 5.6 Runas que cambian las reglas

**Certeza: alta en las listas, nula en los pesos.**

1. Requisito: un socket de augment libre. El ítem no puede estar corrompido ni santificado.
2. **Astrid's Creativity**: el límite de mods crafteados pasa de 1 a 2. No abre un hueco nuevo.
3. **Serle's Triumph**: +1 sufijo permitido. Raro 3/4, Mágico 1/2.
4. **Runas que abren mods**: suman una lista a los mods normales de la clase. Funcionan con cualquier orbe. Las listas están en poe2db, en la página de cada clase, con las claves `marksman`, `decay`, `chronomancy`, `soul`, `berserking` y `destruction`. Van de nivel 45 a 78.
5. **Thrud's Might**: además quita de la lista los mods de velocidad y de magnitud de crítico, desde 1.0.

Internamente, la runa añade un tag al ítem (`warping_rune_add_item_tag_1` a `6`). Se puede modelar como un tag más al construir la lista de mods.

**Sin saber:** los pesos, porque poe2db da 1 a todos. Tampoco está claro si los mods se quedan al sustituir la runa. Las guías lo dan por hecho, y eso permite cambiar la runa por otra al final. [dudoso]

### 5.7 Vaal Orb y corrupción

**Certeza: media. [comunidad]** Los resultados son conocidos. El reparto del 25% es una estimación de ConquestCapped del 17 de diciembre de 2026.

Equipo Raro, 25% cada uno:

1. Nada cambia. El ítem queda corrompido.
2. Se sustituyen de 1 a 3 mods.
3. Se añade un encantamiento de corrupción. Igual probabilidad dentro de la lista `corrupted` de poe2db.
4. +1 socket en armaduras, escudos, focos y armas marciales. En varitas y bastones, calidad hasta 23%. Anillos, amuletos y cinturones no tienen este resultado.

Otros casos:

| Ítem | Resultados |
|---|---|
| Único | El cuarto resultado multiplica cada valor entre 0,78 y 1,22 |
| Joya Rara | Nada, de 1 a 3 mods nuevos, encantamiento, o un mod añadido o quitado sin respetar el límite |
| Joya única | 50% nada. Si no, encantamiento o multiplicador |
| Frasco y charm | Calidad hasta 23% |

Número de encantamientos por clase: joyería 12, varitas y bastones 14, cetros 6, focos 4, joyas 11, escudos 7, botas 10, guantes y cascos 9. [juego]

**Atziri's Soul Cores**: con uno puesto, el primer resultado no puede salir. Es lo que sustituye a Omen of Corruption. [juego]

**Architect's Orb**: el ítem ya tiene que estar corrompido. 50% añade un segundo encantamiento de otro grupo. 50% lo destruye. [comunidad]

**Orbs of Sacrifice**: el ítem es Raro, está corrompido y tiene encantamiento. Cambia el encantamiento por su versión mejorada, de la lista `corruption_upgrade`, y quita un mod al azar. En joyas solo 7 de los 11 encantamientos tienen mejora. [juego] No sé si los mods fracturados están a salvo.

**Vaal Siphoner**: pide matar enemigos. No es un paso de crafteo. Se puede documentar sin simular.

### 5.8 Divine Orb y santificación

**Certeza: alta. [juego]**

1. **Divine Orb**: vuelve a tirar cada valor dentro del rango de su tier. No cambia mods ni tiers. ConquestCapped y el texto no aclaran si cambia los valores de los mods fracturados. El texto oficial dice que un mod fracturado no se puede alterar, así que lo más probable es que no. [inferido]
2. **Con Omen of the Blessed**: solo los implícitos.
3. **Con Omen of Sanctification**: requiere un Raro. Multiplica cada mod por un valor al azar entre 78 y 122%. El ítem queda santificado y no admite más crafteo.

Probabilidad útil para la app: con un valor de rango entero de `a` a `b`, la probabilidad de sacar `x` o más es `(b − x + 1) / (b − a + 1)`. Supone reparto uniforme. [inferido]

### 5.9 Calidad, sockets e Infusers

**Certeza: alta en el texto, media en los números.**

1. Calidad máxima normal: 20%. Las excepcionales y algunas bases la superan. Tope: 50%. [juego]
2. Artificer's Orb añade un socket hasta el máximo de la clase. Los ítems con sockets de joya no admiten sockets de augment. [juego]
3. Los augments ligados no se quitan, cambian ni extraen. [juego]
4. Vaal Infuser: el ítem ya tiene que estar en su calidad máxima. Sube hasta un 10% más, con posibilidad de corromper. Esa corrupción no cambia nada más. [juego] y [comunidad]

**Sin saber:** la probabilidad de corromper del Infuser.

### 5.10 Hinekora's Lock, Mirror y Orb of Chance

- **Hinekora's Lock. [juego]** Enseña el resultado de la siguiente currency antes de usarla. Si no gusta, se usa otra currency distinta, que tendrá otro resultado. Equivale a mirar y elegir: con `n` currencys posibles, la probabilidad de lograr el objetivo es `1 − ∏(1 − pᵢ)`. La fórmula es [inferido] y supone que los resultados no dependen entre sí. Modificar el ítem quita el efecto.
- **Mirror of Kalandra. [juego]** Copia un ítem equipable no único. La copia no se puede modificar. Es un aviso de final de plan, no una jugada.
- **Orb of Chance. [juego]** De Normal a Único o destrucción. No hay probabilidad oficial. Fuera del plan de mods.

### 5.11 Essences pendientes

- **Essence of the Abyss sin omen.** Hoy la app solo la ofrece con Crystallisation. Sin omen también funciona: quita un mod al azar y pone la marca en un lado. No se sabe cómo elige el lado cuando ambos valen.
- **Of the Infinite.** Da Strength, Dexterity o Intelligence. Se puede modelar como tres resultados. No encontré su reparto. [dudoso]
- **Runic Ward.** Excluidas en `build-data.mjs`. Solo importan para builds con Runic Ward.

### 5.12 Genesis Tree, Forgemaster's Bench y Runeforging

- **Genesis Tree.** Los mods `breach_minion` (36 en anillos, 38 en cinturones) y `breach_caster` (49 y 40) solo salen en ítems creados allí. Ningún orbe los añade después. Conviene permitirlos como **punto de partida**, no como resultado. [juego] y [inferido]
- **Forgemaster's Bench.** Tres ítems de la misma base y rareza dan uno nuevo sin identificar, con el menor de los tres niveles. No conserva mods. Para la app es otra forma de conseguir una base. También convierte Ruby, Emerald y Sapphire en Diamond, y sus versiones Time-Lost. [comunidad] y [recetas de poe2db](https://poe2db.tw/us/Reforging_Bench)
- **Runeforging.** Añade Runic Ward a armaduras. Las bases de nivel 55 o más pierden defensas a cambio. No toca los mods. [comunidad]

## 6. Joyas, frascos y charms

### 6.1 Joyas

**Límite en Raro: 2 prefijos y 2 sufijos. [comunidad]** Coinciden ConquestCapped y Rankedboost. No hay un texto oficial, porque la palabra clave general solo habla de 3/3. Certeza alta.

En `.cache/mods.json`:

- Dominio `misc`, con `generation_type` `prefix` o `suffix`.
- Los tags de `spawn_weights` deciden la joya: `strjewel`, `dexjewel`, `intjewel`, y para Time-Lost `str_radius_jewel`, `dex_radius_jewel`, `int_radius_jewel`. Diamond lleva los tres.
- Los profanados están en el dominio `desecrated`: 27 prefijos y 3 sufijos en básicas, 6 y 6 en Time-Lost.
- Las bases son de clase `Jewel` y dominio `misc`.
- Todos los mods son de nivel 1 y tienen un solo tier. Los orbes Greater y Perfect no cambian nada, y el nivel de ítem tampoco.
- poe2db da peso 1 a todos. No están medidos. La app reparte por igual y debe decirlo.

| Joya | Prefijos | Sufijos | Página de poe2db (HTTP 200 y con ModsView) |
|---|---|---|---|
| Ruby | 29 | 24 | https://poe2db.tw/us/Ruby |
| Emerald | 34 | 42 | https://poe2db.tw/us/Emerald |
| Sapphire | 26 | 34 | https://poe2db.tw/us/Sapphire |
| Diamond | 75 | 83 | https://poe2db.tw/us/Diamond |
| Time-Lost Ruby | 31 | 25 | https://poe2db.tw/us/Time-Lost_Ruby |
| Time-Lost Emerald | 35 | 43 | https://poe2db.tw/us/Time-Lost_Emerald |
| Time-Lost Sapphire | 28 | 35 | https://poe2db.tw/us/Time-Lost_Sapphire |
| Time-Lost Diamond | 76 | 82 | https://poe2db.tw/us/Time-Lost_Diamond |

Los recuentos de RePoE y poe2db coinciden en las ocho. https://poe2db.tw/us/Jewels responde, pero no tiene ModsView.

| Sí funciona en joyas | No funciona |
|---|---|
| Transmutation, Augmentation, Regal, Alchemy, Exalted, Chaos y Annulment, con sus omens | Essences y alloys |
| Fracturing Orb, solo con la joya llena (4 mods) | Jawbone, Rib y Collarbone |
| Preserved Cranium, con Necromancy, Echoes y Light | Omens de señores del Abismo |
| Raw Bloodstone | Iron, Hide, Gold y Bloodvials |
| Liquids. Los Ancient, solo en Time-Lost | Crystallisation con líquidos: el texto no los nombra |
| Refined Catalysts | Catalizadores normales e Infusers |
| Void y otros Fluxes en mods de resistencia | Runas, soul cores y Artificer's Orb |
| Vaal, Architect's, Yugul's, Divine, Mirror, Lock | |

**Potent Liquid Contempt:**

1. Quita un mod al azar.
2. Añade "+1 sufijo permitido" como prefijo, o "+1 prefijo permitido" como sufijo. El mod ocupa un hueco.
3. El mod es crafteado y fracturado. La joya acaba con 5 mods como máximo: 2/3 o 3/2, contando el de Contempt.
4. Al quedar un mod fracturado, ya no valen Raw Bloodstone ni Fracturing Orb.

Las notas 1.0.0 solo nombran la versión Ancient como fracturada. poe2db muestra las dos así. **Sin saber:** cómo decide el lado y si funciona sobre una joya que ya tiene un mod fracturado.

Diamond solo admite los líquidos Isolation, Ferocity y Contempt. Time-Lost Diamond solo tiene 4 entradas.

### 6.2 Frascos y charms

- Dominio `flask`. Tags `life_flask`, `mana_flask` y `utility_flask`. Clases `LifeFlask`, `ManaFlask` y `UtilityFlask`, que es la de los charms. [juego]
- Páginas con ModsView, todas HTTP 200: https://poe2db.tw/us/Life_Flasks, https://poe2db.tw/us/Mana_Flasks y https://poe2db.tw/us/Charms.

| Ítem | Prefijos | Sufijos |
|---|---|---|
| Frasco de vida | 33 | 24 |
| Frasco de maná | 28 | 24 |
| Charm | 27 | 24 |

- La página de maná de poe2db da 57 mods en vez de 52. Parece repetir la lista de vida. Usa RePoE.
- Los pesos no están medidos.
- Rareza máxima: Mágico, con 1 prefijo y 1 sufijo. No encontré un texto oficial de la 1.0 que lo diga. [dudoso]
- Aceptan Transmutation, Augmentation, Annulment, Glassblower's Bauble (frasco) y Vaal Orb. No tienen essences, huesos ni encantamientos.
- Con eso, el plan es alternar Augmentation y Annulment. La app ya sabe hacerlo si se cargan los datos.

## 7. Dudas

### 7.1 ¿Forgemark funciona con mods crafteados o profanados?

**Sin resolver.** El texto oficial solo prohíbe marcar un ítem con un mod fracturado. Las guías se contradicen:

- [PoE Crafting Solver](https://poecraftingsolver.com/guides/fracturing/) dice que el ítem no puede tener mods crafteados, profanados ni fracturados. Es la regla que usa la app hoy.
- [ConquestCapped](https://conquestcapped.com/guides/path-of-exile-2/weapon-crafting/) recomienda marcar un mod profanado malo y volver a profanar.

Ninguna muestra una prueba. Mi lectura es que el texto permite marcar cualquier mod. Los otros mods del ítem no deberían importar. La app puede mantener la regla estricta, que nunca propone un plan imposible, y avisar de que es un supuesto.

### 7.2 ¿El mod nuevo sale en el mismo lado?

**Sí. Certeza alta.** El juego guarda las marcas como mods propios, `ReforgedPrefix1` a `7` y `ReforgedSuffix1` a `7`, en el dominio `reforged`. Una marca ocupa un prefijo o un sufijo. poe2crafting confirma que se conserva el lado. [juego], [inferido] y [comunidad]

### 7.3 ¿Un mod crafteado y fracturado sigue contando como crafteado?

**Casi seguro que sí.** El texto de Essence of the Breach llama al mod crafteado y fracturado a la vez. Ocupa el límite de 1 crafteado y también bloquea Fracturing Orb y Forgemark. [juego] e [inferido]

Otra duda abierta: si Essence of the Breach se puede usar sobre un ítem que ya tiene un mod fracturado. La app lo prohíbe. No encontré texto que lo diga.

### 7.4 ¿Cómo pesan los tags con Homogenising?

**No importa en la liga actual**, porque los dos omens no se consiguen. No hay cifras publicadas. Para un modo Standard, el supuesto razonable es limitar la lista a mods que compartan al menos un tag con otro mod del ítem y respetar los pesos normales. [inferido]

### 7.5 ¿Omen of Light quita marcas?

**Casi seguro que no.** Mark of the Abyssal Lord es del dominio `item` y las Forgemarks son del dominio `reforged`. Omen of Light solo mira mods profanados. [inferido]

Caso útil: Omen of Light sí debería quitar un mod profanado sin revelar. No encontré confirmación. [dudoso]

### 7.6 Omens que no se combinan

Solo puede estar activo uno de cada grupo [comunidad]:

- Sinistral y Dextral del mismo orbe.
- Sinistral Necromancy, Dextral Necromancy y Putrefaction.
- Sovereign, Liege y Blackblooded.
- Light y Greater Annulment.

## 8. Qué implementar, por orden

El orden sigue lo que aparece en las recetas de `docs/investigacion-crafteo.md` y en las guías de la 1.0. Es un criterio mío, no una medición de uso.

| # | Qué | Por qué | Esfuerzo |
|---|---|---|---|
| 1 | Corregir los tiers de Void Flux (5.4) | Da un resultado falso hoy | Bajo |
| 2 | Límites de afijos por base (5.1) | Da planes imposibles en 13 bases de joyería | Medio |
| 3 | Varias Forgemarks y una Bloodmark en la misma reforja (5.3) | Es el crafteo central de la liga | Medio |
| 4 | Catalizadores y Catalysing Exaltation (5.2) | Paso habitual en anillos y amuletos. Falta el multiplicador | Medio |
| 5 | Runas que abren mods, Serle's y Astrid's (5.6) | Guantes con Kolr's Hunt y builds finales. Faltan los pesos | Medio |
| 6 | Pasos finales: calidad, sockets y Divine (5.8, 5.9) | Están en casi todas las recetas. No cambian los mods | Bajo |
| 7 | Vaal Orb con sus resultados y los Atziri's Soul Cores (5.7) | Último paso habitual. Porcentajes de comunidad | Bajo |
| 8 | Fluxes en Mágicos, resistencias dobles y máximas (5.4) | Casos menos comunes | Bajo |
| 9 | Altered Collarbone (5.5) | Solo joyería. Sin probabilidades | Bajo |
| 10 | Refined Catalysts en joyas | Completa las joyas | Bajo tras el 4 |
| 11 | Hinekora's Lock (5.10) | Crafteos muy caros | Medio |
| 12 | Sanctification, Architect's, Orbs of Sacrifice, Infusers | Apuestas finales | Bajo si solo se informa |
| 13 | Essence of the Abyss sin omen, Infinite y Runic Ward (5.11) | Casos poco comunes | Bajo |
| 14 | Frascos y charms (6.2) | Fáciles de craftear a mano | Bajo |
| 15 | Genesis Tree como punto de partida (5.12) | Solo súbditos y hechizos | Medio |
| 16 | Putrefaction, Sanguar, Forgemaster's Bench | Raros o solo de campaña | Bajo |
| 17 | Mirror y Orb of Chance | No forman parte de un plan de mods | Aviso |

**No implementar:** los ocho omens de la sección 3, Recombinator, Bloodstone of Sevira y los restos de PoE1.
