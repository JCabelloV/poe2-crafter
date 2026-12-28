# Crafteos de la comunidad para contrastar la app

Fecha: 2026-12-28. Versión del juego: 1.0.1. Las mismas fichas están en `guias.json`, en formato para pruebas.

- **34 crafteos** con pasos completos, sacados de 31 páginas o vídeos distintos. Todos son de la versión 1.0. No hizo falta completar con 0.4 ni 0.5.
- Otros 4 crafteos están solo aquí, porque sus mods o su final no se pueden expresar con los datos de la app.
- Los vídeos los he leído por su transcripción automática, sin ver la imagen. Los tiers que solo salen en pantalla pueden tener algún error.
- Todo es [comunidad] salvo donde se indique. Las notas de 1.0.1 [juego] no cambian las reglas de marcas, huesos ni essences, así que ningún paso queda anulado.

## Cómo leer `guias.json`

Además de los campos pedidos hay otros:

- `accion`: lo que se hace en un banco o qué se busca. Un paso con `uso` vacío es una visita al Well of Souls o al Reforging Bench.
- `opcional` en un paso: solo se hace si se cumple la condición de `si_falla` o de `accion`.
- `supuestos`: lo que la guía no decía y he tenido que elegir. **Míralo antes de usar una ficha como prueba.**
- `fuera_de_la_app`: pasos que `src/engine/actions.ts` o `world.ts` no permiten hoy.
- `fiabilidad`: alta (craft hecho en pantalla y bien explicado), media (falta algún dato) o baja (ruta de ejemplo).
- En `partida.mods` solo están los mods que importan. Si la ficha empieza con Fracturing Orb, la base real tiene 4 mods.

Cuando en `textos` hay varias resistencias, son alternativas del mismo lado.

## Fichas

### 1. How I profited 100d+ crafting ES helmets

- Id: `casco-es-rareza-fredrik`. Fiabilidad alta.
- Fuente: [Fre drik](https://www.youtube.com/watch?v=UI5if6fxnIg), 2026-12-15, versión 1.0. Leído completo.
- Base: Kamasan Tiara, ilvl 78.
- Partida: mágica, con `(80-91)% increased Energy Shield`; `+(31-35)% to Fire Resistance`.
- Objetivos:
  - `(68-79)% increased Energy Shield`
  - 1 de: `+(48-60) to maximum Energy Shield` o `(33-38)% increased Energy Shield / +(33-41) to maximum Life` o `(33-38)% increased Energy Shield / +(27-32) to maximum Mana`
  - `(15-18)% increased Rarity of Items found`
  - 1 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` (opcional)

Pasos:

1. **Greater Essence of Opulence.** No falla. Si el sufijo de partida ya es rareza, usa una Greater Essence de resistencia.
2. **Omen of Dextral Exaltation + Greater Exalted Orb.** Repetir hasta tener 3 sufijos. Si alguno sale malo, se marca en el paso siguiente.
3. (Opcional) **Incurable Hide. Marcar el prefijo o el sufijo malo y reforjar las marcas en el Reforging Bench.** Solo hay una reforja por ítem: si el resultado es malo, vender o descartar.
4. **Ancient Rib. Revelar en el Well of Souls.** Si no sale ES plano, ES híbrido o rareza, vender lo que haya. Omen of Abyssal Echoes solo si los sufijos son muy buenos.

Nota: El objetivo es vender por lotes: acepta varios resultados en lugar de perseguir uno exacto.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado.

### 2. How to Craft a 500 ES Helmet for Ice Shot Deadeye

- Id: `casco-es-500-soulgaming`. Fiabilidad alta.
- Fuente: [soul_gaming](https://www.youtube.com/watch?v=Y9gX-ycu8A8), 2026-12-22, versión 1.0. Leído completo.
- Base: Ancestral Tiara, ilvl 82.
- Partida: mágica, con `+(61-73) to maximum Energy Shield`; `+(31-35)% to Fire Resistance`.
- Objetivos:
  - `+(61-73) to maximum Energy Shield`
  - `(68-79)% increased Energy Shield`
  - 1 de: `(33-38)% increased Energy Shield / +(33-41) to maximum Life` o `(33-38)% increased Energy Shield / +(27-32) to maximum Mana`
  - `+(31-35)% to Fire Resistance`
  - 1 de: `+(26-30)% to Cold Resistance` o `+(26-30)% to Lightning Resistance` (opcional)

Pasos:

1. **Greater Essence of Enhancement.** No falla.
2. **Omen of Sinistral Necromancy + Omen of Abyssal Echoes + Ancient Rib. Revelar en el Well of Souls.** Omen of Light + Orb of Annulment para quitar solo el mod profanado y repetir este paso.
3. **Greater Exalted Orb.** El autor acepta lo que salga. Busca resistencia.
4. **Greater Exalted Orb.** El autor acepta lo que salga. Busca resistencia.

Nota: Dice que ilvl 78 basta. Resultado: 497 de ES con calidad y runa.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 3. How to Craft 400+ ES 35% MS Boots (Safe Essence of Horror)

- Id: `botas-es-horror-roguemonk`. Fiabilidad alta.
- Fuente: [Rogue Monk](https://www.youtube.com/watch?v=hO-EnoVSEQE), 2026-12-22, versión 1.0. Leído completo.
- Base: Sandsworn Sandals, ilvl 82.
- Partida: normal.
- Objetivos:
  - `35% increased Movement Speed`
  - `+(48-60) to maximum Energy Shield`
  - 1 de: `+(36-40)% to Fire Resistance` o `+(36-40)% to Cold Resistance` o `+(36-40)% to Lightning Resistance`
  - `60% increased effect of Socketed Augment Items`
  - `(80-91)% increased Energy Shield` (opcional)

Pasos:

1. **Perfect Orb of Transmutation.** Si no sale ES T1, usar Orb of Annulment o cambiar de base.
2. **Perfect Orb of Augmentation.** Orb of Annulment solo si el prefijo no es ES T1. Si falta la resistencia, repetir.
3. **Perfect Regal Orb.** No usar una Greater Essence, porque gastaría el hueco del mod crafteado que necesita Horror.
4. **Omen of Sinistral Necromancy + Omen of Abyssal Echoes + Ancient Rib. Revelar en el Well of Souls.** Omen of Light + Orb of Annulment y repetir hasta 35% de velocidad.
5. **Omen of Dextral Crystallisation + Essence of Horror.** Hacerlo con dos sufijos y perder el peor. Después no usar Omen of Whittling: el mod de Horror cuenta como nivel 1 y sería el elegido.
6. **Perfect Exalted Orb.** Si sale resistencia de otro elemento, cambiarla con un flux.
7. (Opcional) **Chilling Flux. Cambiar el elemento de la resistencia.** Blazing Flux o Crackling Flux según el elemento que falte.

Nota: Base con dos sockets, porque el mod de Horror multiplica las runas.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 4. How to craft 35% movement speed boots in POE 1.0

- Id: `botas-armadura-35ms-nightbreak`. Fiabilidad alta.
- Fuente: [nightbreakpoe](https://www.youtube.com/watch?v=hM-n0ef264s), 2026-12-19, versión 1.0. Leído completo.
- Base: Vaal Greaves, ilvl 82.
- Partida: mágica, con `35% increased Movement Speed`; `+(31-35)% to Fire Resistance`.
- Objetivos:
  - `35% increased Movement Speed`
  - 2 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance`
  - 1 de: `+(120-139) to maximum Life` o `(80-91)% increased Armour` o `+(128-159) to Armour`
  - 1 de: `+(25-27) to Strength` o `+(20-23)% to Chaos Resistance` (opcional)

Pasos:

1. **Greater Essence of Grounding.** No falla. Greater Essence of Thawing o Insulation según la resistencia que ya tenga.
2. **Omen of Dextral Exaltation + Greater Exalted Orb.** Un sufijo malo no detiene el craft: se marca al final.
3. **Ancient Rib.** Con los 3 sufijos llenos el hueso cae siempre en prefijo y no hace falta omen de Necromancy. Preserved Rib es la versión barata.
4. **Greater Exalted Orb.** Un prefijo malo se marca al final.
5. **Revelar en el Well of Souls.** Omen of Abyssal Echoes solo si el ítem ya es bueno.
6. (Opcional) **Incurable Hide. Marcar los mods malos y reforjar las marcas en el Reforging Bench.** Una marca por mod malo, incluido el profanado. Si la reforja sale mal, vender.

Nota: El autor dice que sirve para cualquier tipo de botas. Repite el proceso varias veces en el vídeo.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Marcar el propio mod profanado.

### 5. How to Craft GG Boots PoE 2

- Id: `botas-es-doble-fractura-captainlance`. Fiabilidad media.
- Fuente: [CaptainLance9](https://www.youtube.com/watch?v=r27vfGGkn-U), 2026-12-17, versión 1.0. Leído completo.
- Base: Sekhema Sandals, ilvl 82.
- Partida: rara.
- Objetivos:
  - `+(48-60) to maximum Energy Shield`
  - `30% increased Movement Speed`
  - 2 de: `+(36-40)% to Fire Resistance` o `+(36-40)% to Cold Resistance` o `+(36-40)% to Lightning Resistance`
  - 1 de: `(15-18)% increased Rarity of Items found` o `+(28-30) to Intelligence` (opcional)

Pasos:

1. **Preserved Rib. Completar 6 mods con hueso o exalts, eligiendo mods basura que bloqueen su familia.** La base es una rara mala con 6 mods. Conviene que vida, maná y umbral de aturdimiento estén ocupados por mods que no se marcan.
2. **Incurable Hide. Marcar un mod de cada lado y reforjar las marcas en el Reforging Bench.** Marcar un prefijo y un sufijo. Solo 2 o 3 de cada 8 pares le sirvieron; el resto se descarta.
3. **Orb of Annulment.** Repetir hasta que queden los dos fracturados y un solo mod.
4. **Greater Chaos Orb.** Repetir hasta un buen sufijo o ES T1.
5. **Omen of Dextral Exaltation + Greater Exalted Orb.** Si sale basura, Orb of Annulment y volver al Chaos.
6. **Greater Exalted Orb.** Si el prefijo es malo, lo quita la essence del paso siguiente.
7. (Opcional) **Omen of Sinistral Crystallisation + Essence of Hysteria. 30% de velocidad garantizado.** No hace falta si la fractura ya dio velocidad.
8. **Ancient Rib + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Si no sale ES plano, volver a dejar un mod con Orb of Annulment. Echoes solo si el resto es muy bueno.

Nota: El inicio es una apuesta por lotes. La partida real lleva 6 mods basura sin especificar.

Supuestos: partida.mods va vacío: el vídeo usa raras de 6 mods sin importar cuáles.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 6. How to Craft GREAT Gloves & Boots for Cyclone Duelist (botas)

- Id: `botas-vida-res-ronarray`. Fiabilidad alta.
- Fuente: [ronarray](https://www.youtube.com/watch?v=XOtxkovlocA), 2026-12-25, versión 1.0. Leído completo.
- Base: Blacksteel Sabatons, ilvl 80.
- Partida: normal.
- Objetivos:
  - `+(120-139) to maximum Life`
  - `30% increased Movement Speed`
  - 2 de: `+(36-40)% to Fire Resistance` o `+(36-40)% to Cold Resistance` o `+(36-40)% to Lightning Resistance`
  - 1 de: `+(13-17)% to Lightning and Chaos Resistances` o `+(13-17)% to Fire and Chaos Resistances` o `+(13-17)% to Cold and Chaos Resistances` (opcional)

Pasos:

1. **Greater Orb of Transmutation.** Se busca maná como prefijo, solo para bloquear su familia.
2. **Greater Orb of Augmentation.** Si no hay maná, usar Orb of Alchemy en lugar de Regal.
3. **Orb of Alchemy.** Si sigue sin maná, Omen of Sinistral Necromancy + Preserved Rib y elegir maná. Si tampoco, cambiar de base.
4. **Omen of Sinistral Exaltation + Exalted Orb.** Hacen falta 3 prefijos, uno de ellos maná.
5. **Incurable Hide. Marcar dos prefijos y reforjar las marcas en el Reforging Bench.** Se marcan los dos prefijos que no son maná. Si no salen vida o velocidad, empezar con otra base: por eso compra bases de ilvl 80.
6. **Orb of Annulment.** Repetir hasta que quede un solo mod sin fracturar.
7. **Chaos Orb.** Repetir hasta una resistencia T1 o T2.
8. **Omen of Dextral Exaltation + Greater Exalted Orb.** Orb of Annulment sobre el sufijo malo y repetir.
9. **Omen of Dextral Necromancy + Ancient Rib.** Se revela al final.
10. **Greater Exalted Orb.** Da igual lo que salga, porque lo sustituye Hysteria.
11. **Omen of Sinistral Crystallisation + Essence of Hysteria.** No falla. Si la fractura dio velocidad y no vida, saltar este paso y buscar vida con Omen of Sinistral Necromancy.
12. **Omen of Abyssal Echoes. Revelar en el Well of Souls.** Acepta resistencia con caos, rareza o deflection si no sale la que falta.

Nota: El vídeo cubre las dos ramas: fractura con vida y fractura con velocidad.

Supuestos: No dice el tier mínimo de resistencia; usa T1 o T2 en pantalla.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 7. How to Craft GREAT Gloves & Boots for Cyclone Duelist (guantes)

- Id: `guantes-melee-ronarray`. Fiabilidad alta.
- Fuente: [ronarray](https://www.youtube.com/watch?v=XOtxkovlocA), 2026-12-25, versión 1.0. Leído completo.
- Base: Cultist Gauntlets, ilvl 78.
- Partida: rara, con `+2 to Level of all Melee Skills`.
- Objetivos:
  - `+2 to Level of all Melee Skills`
  - `(11-13)% increased Attack Speed`
  - `+(120-139) to maximum Life`
  - `Adds (10-15) to (18-26) Physical Damage to Attacks` (opcional)

Pasos:

1. **Fracturing Orb.** La base debe tener exactamente 4 mods. Acierta 1 de 4; si falla, otra base. Compró 5 y acertó 1.
2. **Orb of Annulment.** Repetir hasta que quede un mod además del fracturado.
3. **Chaos Orb.** Repetir hasta velocidad de ataque T3 o T2. Llegar a T1 le costó unos 300.
4. **Omen of Sinistral Exaltation + Omen of Greater Exaltation + Greater Exalted Orb.** Perfect Exalted Orb si la velocidad de ataque es T1. Si no sale vida, buscarla con el hueso.
5. **Omen of Dextral Exaltation + Greater Exalted Orb.** Es azar: acepta el sufijo que salga.
6. **Ancient Rib. Revelar en el Well of Souls.** Queda un solo hueco, de prefijo, y busca daño físico o vida.

Supuestos: La base exacta no se nombra: solo pide híbrida de armadura y evasión con ilvl 78 o más. He elegido Cultist Gauntlets. partida.mods solo lista el mod que importa; la base real tiene 4.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 8. Budget Ring Crafting: 4 Resistances + High Flat Damage in 5 Steps

- Id: `anillo-4-res-roguemonk`. Fiabilidad alta.
- Fuente: [Rogue Monk](https://www.youtube.com/watch?v=qMvqF29v_Do), 2026-12-17, versión 1.0. Leído completo.
- Base: Prismatic Ring, ilvl 82.
- Partida: mágica, con `Adds (1-4) to (60-71) Lightning damage to Attacks`; `+(36-40)% to Fire Resistance`.
- Objetivos:
  - `Adds (1-4) to (60-71) Lightning damage to Attacks`
  - `+(36-40)% to Fire Resistance`
  - `+(31-35)% to Cold Resistance`
  - `+(13-17)% to Lightning and Chaos Resistances`
  - `Adds (10-15) to (18-26) Physical Damage to Attacks` (opcional)

Pasos:

1. **Greater Essence of Thawing.** No falla.
2. **Omen of the Sovereign + Omen of Dextral Necromancy + Preserved Collarbone. Revelar en el Well of Souls.** Garantiza un mod de Ulaman. Si no sale la resistencia de rayo y caos, parar y no gastar más. Si falta fuego se usa Omen of the Liege; si falta frío, Omen of the Blackblooded.
3. **Uul-Netol's Catalyst. Subir la calidad para sesgar el exalt.**
4. **Omen of Catalysing Exaltation + Perfect Exalted Orb.** Si sale mal, marcar con Auric Gold, o Omen of Whittling + Omen of Sinistral Erasure + Perfect Chaos Orb.
5. (Opcional) **Tul's Catalyst + Omen of Catalysing Exaltation + Perfect Exalted Orb. Segundo daño plano.** Mismo plan que el paso anterior.

Supuestos: Los catalizadores se identifican por el tipo que nombra el vídeo (físico y frío).

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 9. How to craft double rarity rings in POE 1.0

- Id: `anillo-doble-rareza-nightbreak`. Fiabilidad alta.
- Fuente: [nightbreakpoe](https://www.youtube.com/watch?v=upVKwjAvH6E), 2026-12-18, versión 1.0. Leído completo.
- Base: Gold Ring, ilvl 75.
- Partida: mágica, con `(16-19)% increased Rarity of Items found`; `+(12-14)% to all Elemental Resistances`.
- Objetivos:
  - `(12-15)% increased Rarity of Items found`
  - `(15-18)% increased Rarity of Items found`
  - `+(12-14)% to all Elemental Resistances`
  - 1 de: `Adds (10-15) to (18-26) Physical Damage to Attacks` o `Adds (16-20) to (25-31) Cold damage to Attacks` (opcional)
  - 1 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` o `+(13-17)% to Lightning and Chaos Resistances` o `+(13-17)% to Fire and Chaos Resistances` o `+(13-17)% to Cold and Chaos Resistances` (opcional)

Pasos:

1. **Greater Essence of Opulence.** No falla.
2. **Reaver Catalyst. Subir la calidad para sesgar el exalt.** Tul's Catalyst para una versión de daño de frío.
3. **Omen of Catalysing Exaltation + Omen of Greater Exaltation + Greater Exalted Orb.** Acepta lo que salga; lo malo se marca al final. Perfect Exalted Orb en bases caras.
4. **Preserved Collarbone. Revelar en el Well of Souls.** Ancient Collarbone + Omen of Abyssal Echoes en bases caras. Omen of the Blackblooded si busca frío y caos.
5. (Opcional) **Auric Gold. Marcar los mods malos y reforjar las marcas en el Reforging Bench.** Si la reforja sale mal, vender.

Nota: La base cara lleva todas las resistencias; la barata, un atributo.

Supuestos: Tiers de daño plano opcionales estimados a partir de los resultados del vídeo.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Omen of Catalysing Exaltation junto a Omen of Greater Exaltation.

### 10. How to craft +4 Melee skills amulets in POE 1.0

- Id: `amuleto-mas4-melee-nightbreak`. Fiabilidad alta.
- Fuente: [nightbreakpoe](https://www.youtube.com/watch?v=v3XNbKY28U4), 2026-12-22, versión 1.0. Leído completo.
- Base: Solar Amulet, ilvl 82.
- Partida: rara, con `+3 to Level of all Melee Skills`.
- Objetivos:
  - `+3 to Level of all Melee Skills`
  - `+(43-46) to Spirit`
  - `+20% to Maximum Quality`
  - `+(120-139) to maximum Life`
  - `+(21-22) to all Attributes`
  - 1 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` o `+(15-16)% to all Elemental Resistances` (opcional)

Pasos:

1. **Fracturing Orb.** Con 4 mods acierta 1 de 4. Si falla, otra base. Una base mágica se sube antes a 4 mods con Regal Orb y Exalted Orb.
2. **Orb of Annulment.** Repetir hasta que quede un mod además del fracturado.
3. **Chaos Orb.** Repetir hasta que salga Spirit.
4. **Omen of Dextral Exaltation + Greater Exalted Orb.** Es un sufijo de relleno a propósito, para que lo quite el paso siguiente.
5. **Omen of Dextral Crystallisation + Essence of the Breach.** No falla: quita el sufijo de relleno y añade el prefijo de calidad.
6. **Flesh Catalyst. Calidad de vida al 40%.**
7. **Omen of Catalysing Exaltation + Omen of Sinistral Exaltation + Perfect Exalted Orb.** Si no sale vida, Omen of Sinistral Annulment + Orb of Annulment con riesgo.
8. **Adaptive Catalyst. Calidad de atributos.**
9. **Omen of Catalysing Exaltation + Perfect Exalted Orb.** Si no sale todos los atributos, quitarlo y repetir.
10. **Ancient Collarbone + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Omen of Light + Orb of Annulment y repetir.
11. **Reaver Catalyst. Calidad de ataque al 34% o más: el +3 pasa a +4.**

Nota: Craft caro, de varias decenas de divines según el autor.

Supuestos: partida.mods solo lista el mod que importa; la base real tiene 4. Los pasos de rescate del exalt de vida no están detallados en el vídeo; los he resumido.

Válido en 1.0.1: sí. La app no permite: Pasar de +3 a +4 con calidad de catalizador.

### 11. How to Craft: +4 Spirit Amulets in POE 2

- Id: `amuleto-mas4-spirit-diztoh`. Fiabilidad media.
- Fuente: [Diztoh](https://www.youtube.com/watch?v=iCCO2VUEHgQ), 2026-12-23, versión 1.0. Leído completo.
- Base: Gold Amulet, ilvl 78.
- Partida: rara, con `+3 to Level of all Melee Skills`.
- Objetivos:
  - `+3 to Level of all Melee Skills`
  - `+(38-42) to Spirit`
  - `+20% to Maximum Quality`

Pasos:

1. **Omen of Sinistral Annulment + Orb of Annulment. Dejar un hueco de prefijo.**
2. **Auric Gold. Marcar los dos prefijos y el sufijo malo, sin revelar.** Una por mod.
3. **Omen of Sinistral Crystallisation + Essence of the Breach.** Puede comerse una de las marcas. Es lo esperado.
4. **Preserved Collarbone + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Si no sale Spirit, elegir un prefijo basura para bloquear su familia antes de reforjar.
5. **Reforjar todas las marcas en el Reforging Bench.**
6. (Opcional) **Omen of Sinistral Erasure + Chaos Orb. Solo si aún falta Spirit.** Quita el mod profanado sin Omen of Light. Volver a Preserved Collarbone.
7. **Reaver Catalyst. Calidad al 34%: el +3 pasa a +4.**
8. (Opcional) **Omen of the Blessed + Divine Orb. Subir el implícito.**

Supuestos: partida.mods solo lista el mod que importa. ilvl 78 es el mínimo que el autor recomienda en su otro vídeo de amuletos.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Pasar de +3 a +4 con calidad de catalizador; Tres marcas a la vez; Seguir crafteando con marcas sin revelar.

### 12. Spirit +3 Amulets With The Double Fracture Essence Cycle Tech

- Id: `amuleto-mas3-spirit-farmer`. Fiabilidad alta.
- Fuente: [XTheFarmerX](https://www.youtube.com/watch?v=laE4-h21Fg4), 2026-12-21, versión 1.0. Leído completo.
- Base: Gold Amulet, ilvl 78.
- Partida: rara, con `+3 to Level of all Projectile Skills`; `+(31-35)% to Fire Resistance`.
- Objetivos:
  - `+3 to Level of all Projectile Skills`
  - `+(43-46) to Spirit`
  - 1 de: `+(15-16)% to all Elemental Resistances` o `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` (opcional)
  - `+(21-22) to all Attributes` (opcional)

Pasos:

1. **Auric Gold. Marcar dos prefijos y reforjar las marcas en el Reforging Bench.** Dejar maná sin marcar como tercer prefijo para que no pueda salir. Los sufijos no pueden ser crafteados ni profanados. Da igual lo que salga en los dos prefijos.
2. **Omen of Sinistral Necromancy + Preserved Collarbone. Revelar en el Well of Souls.** No usa Echoes por precio. Si no sale Spirit, seguir con el paso siguiente.
3. (Opcional) **Perfect Essence of Enhancement. Ciclo: quitar el mod profanado sin Omen of Light.** También vale Runic Alloy. Con los 3 sufijos llenos y 2 prefijos fracturados, solo puede quitar el mod profanado. Volver al hueso y repetir.

Nota: Base mágica alternativa: Greater Essence of the Body, Adaptive Catalyst + Omen of Catalysing Exaltation + Omen of Greater Exaltation + Omen of Dextral Exaltation + Greater Exalted Orb. No sirve para +4, porque Essence of the Breach ocupa el mod crafteado.

Supuestos: La base no se fija en el vídeo; dice que trabaja sobre todo con las doradas.

Válido en 1.0.1: sí. La app no permite: Essence que no es objetivo, usada para quitar el mod profanado.

### 13. Easy +3 Amulet Craft with New League Currency

- Id: `amuleto-mas3-facil-diztoh`. Fiabilidad alta.
- Fuente: [Diztoh](https://www.youtube.com/watch?v=dMXYtfgida8), 2026-12-22, versión 1.0. Leído completo.
- Base: Gold Amulet, ilvl 78.
- Partida: rara, con `+3 to Level of all Melee Skills`.
- Objetivos:
  - `+3 to Level of all Melee Skills`
  - `+(38-42) to Spirit`

Pasos:

1. **Auric Gold. Marcar y reforjar las marcas en el Reforging Bench.** Marcar dos prefijos y los sufijos que no sirvan. Nunca el +3.
2. **Omen of Sinistral Necromancy + Omen of Abyssal Echoes + Preserved Collarbone. Revelar en el Well of Souls.** Si no sale Spirit, paso siguiente. No aceptar armadura, evasión y ES globales, porque comparte familia con la essence y rompe el ciclo.
3. (Opcional) **Perfect Essence of Enhancement. Ciclo: quitar el mod profanado sin Omen of Light.** Volver al hueso y repetir. Si el ciclo se rompe, Omen of Light + Orb of Annulment u Omen of Sinistral Erasure + Chaos Orb.

Nota: Mismo método que XTheFarmerX, explicado de forma independiente. La partida tiene los tres sufijos llenos.

Supuestos: partida.mods solo lista el mod que importa.

Válido en 1.0.1: sí. La app no permite: Marcar el propio mod profanado; Essence que no es objetivo, usada para quitar el mod profanado.

### 14. How to Craft SWORD for Cyclone Duelist

- Id: `espadon-fisico-ronarray`. Fiabilidad alta.
- Fuente: [ronarray](https://www.youtube.com/watch?v=B-oH1AELjzM), 2026-12-19, versión 1.0. Leído completo.
- Base: Greatsword, ilvl 81.
- Partida: mágica, con `(155-169)% increased Physical Damage`.
- Objetivos:
  - `(155-169)% increased Physical Damage`
  - `Adds (21-32) to (36-54) Physical Damage`
  - `(55-64)% increased Physical Damage / +(124-149) to Accuracy Rating`
  - `+3 to Level of all Attack Skills`
  - `(20-22)% increased Attack Speed` (opcional)

Pasos:

1. **Greater Essence of Abrasion.** No falla. Si no se compra la base, Perfect Orb of Transmutation + Perfect Orb of Augmentation hasta el daño físico T1 o T2.
2. **Omen of Sinistral Necromancy + Omen of Abyssal Echoes + Preserved Jawbone. Revelar en el Well of Souls.** Marcar el mod profanado con Sanguine Iron, u Omen of Light + Orb of Annulment solo si ya hay velocidad de ataque.
3. **Omen of Greater Exaltation + Greater Exalted Orb.** Los dos sufijos son azar. Uno se marca después.
4. **Astrid's Creativity. Permite un segundo mod crafteado.**
5. **Perfect Essence of Battle.** Con los 3 sufijos llenos quita un sufijo. Si no lo están, añadir Omen of Dextral Crystallisation.
6. (Opcional) **Sanguine Iron. Marcar el sufijo malo y reforjar las marcas en el Reforging Bench.** Bloodvial of Komaki como alternativa. Solo hay una reforja.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Marcar el propio mod profanado; Segundo mod crafteado con Astrid's Creativity.

### 15. Abusing Forgemarks to Craft Daggers

- Id: `daga-forgemark-lolcohol`. Fiabilidad alta.
- Fuente: [Lolcohol](https://www.youtube.com/watch?v=zAFe1QGcxr0), 2026-12-19, versión 1.0. Leído completo.
- Base: Plate Piercer, ilvl 82.
- Partida: mágica, con `(155-169)% increased Physical Damage`; `(20-22)% increased Attack Speed`.
- Objetivos:
  - `(155-169)% increased Physical Damage`
  - `Adds (16-24) to (28-42) Physical Damage`
  - 2 de: `(20-22)% increased Attack Speed` o `(37-46)% increased Critical Hit Chance` o `You can apply +(20-30) Maximum Impales on targets`
  - `(45-54)% increased Physical Damage / +(98-123) to Accuracy Rating` (opcional)

Pasos:

1. **Greater Essence of Abrasion.** No falla.
2. **Omen of Dextral Necromancy + Preserved Jawbone. Revelar en el Well of Souls.** Preferencia: velocidad de ataque, crítico, Impales máximos. Si no sale, marcar el mod profanado en el paso siguiente.
3. (Opcional) **Bloodvial of Komaki. Solo si el hueso falló: marcar el mod profanado sin revelar.** La marca libera el límite de un mod profanado.
4. (Opcional) **Omen of Dextral Necromancy + Preserved Jawbone. Revelar en el Well of Souls.** Marcar también este con Sanguine Iron y profanar otra vez.
5. **Perfect Exalted Orb.** Si el último prefijo es malo, marcarlo con Sanguine Iron.
6. (Opcional) **Sanguine Iron. Marcar lo malo y reforjar las marcas en el Reforging Bench.** Solo hay una reforja: revelar todo a la vez al final.

Nota: El vídeo muestra varias dagas seguidas.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Marcar el propio mod profanado; Volver a profanar después de marcar el primer mod profanado; Seguir crafteando con marcas sin revelar.

### 16. Two-Handed Mace Warrior Weapon Craft

- Id: `maza-2m-diztoh`. Fiabilidad alta.
- Fuente: [Diztoh](https://www.youtube.com/watch?v=Z3SUGNgGlSk), 2026-12-20, versión 1.0. Leído completo.
- Base: Massive Greathammer, ilvl 82.
- Partida: normal.
- Objetivos:
  - `(55-64)% increased Physical Damage / +(124-149) to Accuracy Rating`
  - `Adds (21-32) to (36-54) Physical Damage`
  - `(110-154)% increased Physical Damage / 15% reduced Attack Speed`
  - 1 de: `+3 to Level of all Attack Skills` o `+3 to Level of all Melee Skills`

Pasos:

1. **Orb of Transmutation.** Orb of Annulment y repetir hasta el prefijo híbrido de daño físico y precisión.
2. **Greater Essence of Abrasion.** No falla.
3. **Omen of the Blackblooded + Omen of Sinistral Necromancy + Preserved Jawbone. Revelar en el Well of Souls.** El mod de Kurgal queda garantizado porque es su único prefijo con hueco.
4. **Omen of Greater Exaltation + Greater Exalted Orb.** Los dos sufijos son azar.
5. (Opcional) **Astrid's Creativity. Permite un segundo mod crafteado.** Saltar si ya salieron niveles de melee.
6. (Opcional) **Perfect Essence of Battle.** Con los 3 sufijos llenos quita uno al azar.
7. (Opcional) **Sanguine Iron. Marcar el sufijo malo y reforjar las marcas en el Reforging Bench.** Solo hay una reforja.

Supuestos: El tier del híbrido es el que se ve aceptar; el vídeo no fija un mínimo.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Segundo mod crafteado con Astrid's Creativity.

### 17. How to Craft a Mace for Titan

- Id: `maza-1m-coduletz`. Fiabilidad media.
- Fuente: [Coduletz](https://www.youtube.com/watch?v=5_lNgDa7BRY), 2026-12-25, versión 1.0. Leído completo.
- Base: Fortified Hammer, ilvl 82.
- Partida: mágica, con `Adds (62-85) to (101-129) Fire Damage`; `+3 to Level of all Melee Skills`.
- Objetivos:
  - `+3 to Level of all Melee Skills`
  - `Adds (47-59) to (74-97) Fire Damage`
  - `(23-25)% increased Attack Speed`
  - `(110-154)% increased Physical Damage / 15% reduced Attack Speed`

Pasos:

1. **Greater Essence of Haste.** No falla.
2. **Omen of Sinistral Necromancy + Omen of the Blackblooded + Preserved Jawbone. Revelar en el Well of Souls.** Garantiza el mod de Kurgal.
3. **Omen of Greater Exaltation + Greater Exalted Orb.** Un prefijo y un sufijo al azar. El daño de crítico se evita desde la base.
4. (Opcional) **Sanguine Iron. Marcar el mod malo y reforjar las marcas en el Reforging Bench.** Solo hay una reforja.

Supuestos: El vídeo no nombra la base; he elegido Fortified Hammer. Tier de fuego estimado.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado.

### 18. How to Craft a Budget Endgame Bow

- Id: `arco-fisico-budget-soulgaming`. Fiabilidad media.
- Fuente: [soul_gaming](https://www.youtube.com/watch?v=d5PioyI0pTQ), 2026-12-22, versión 1.0. Leído completo.
- Base: Guardian Bow, ilvl 82.
- Partida: mágica, con `(155-169)% increased Physical Damage`.
- Objetivos:
  - `(155-169)% increased Physical Damage`
  - `+2 to Level of all Attack Skills`
  - `(12-18)% increased Attack Speed / Companions have (12-18)% increased Attack Speed`
  - 1 de: `Adds (16-24) to (28-42) Physical Damage` o `(45-54)% increased Physical Damage / +(98-123) to Accuracy Rating` (opcional)

Pasos:

1. **Perfect Regal Orb.** Acepta lo que salga.
2. **Omen of Dextral Crystallisation + Perfect Essence of Battle.** No falla.
3. **Omen of Dextral Necromancy + Omen of the Liege + Omen of Abyssal Echoes + Preserved Jawbone. Revelar en el Well of Souls.** El mod de Amanamu es casi seguro. Si no, Echoes.
4. **Omen of Greater Exaltation + Greater Exalted Orb.** Los prefijos que falten son azar.

Nota: Coste total bajo según el autor.

Supuestos: El vídeo no nombra la base; dice que Warmonger Bow es más cara. He elegido Guardian Bow.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 19. How to Craft a High-DPS Physical Bow for 1.0 on a Budget

- Id: `arco-fisico-fubgun`. Fiabilidad alta.
- Fuente: [Fubgun](https://www.youtube.com/watch?v=21Sd4V1YLns), 2026-12-20, versión 1.0. Leído completo.
- Base: Guardian Bow, ilvl 81.
- Partida: mágica, con `(155-169)% increased Physical Damage`.
- Objetivos:
  - `(155-169)% increased Physical Damage`
  - `Adds (16-24) to (28-42) Physical Damage`
  - `+2 to Level of all Attack Skills`
  - `(12-18)% increased Attack Speed / Companions have (12-18)% increased Attack Speed`
  - `(45-54)% increased Physical Damage / +(98-123) to Accuracy Rating` (opcional)

Pasos:

1. **Greater Essence of Abrasion.** No falla.
2. **Omen of Greater Exaltation + Omen of Dextral Exaltation + Greater Exalted Orb.** Llena los sufijos para que Perfect Essence of Battle solo pueda quitar un sufijo.
3. **Perfect Exalted Orb.** Último prefijo. Solo la precisión es mala; se marca con Sanguine Iron. Si ya salió velocidad de ataque, profanar el prefijo en su lugar.
4. **Astrid's Creativity. Permite un segundo mod crafteado.**
5. **Perfect Essence of Battle.** Si quita un sufijo bueno, volver a buscarlo con el hueso.
6. **Omen of the Liege + Omen of Dextral Necromancy + Preserved Jawbone. Revelar en el Well of Souls.** La velocidad de ataque de Amanamu sale garantizada. Si el hueso quita los niveles, repetir la essence; si la essence quita la velocidad, repetir el hueso.
7. (Opcional) **Sanguine Iron. Marcar el sufijo sobrante y reforjar las marcas en el Reforging Bench.** Solo hay una reforja.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Segundo mod crafteado con Astrid's Creativity.

### 20. This Body Armour Craft Is INSANE for Cold Spellcasters

- Id: `tunica-heart-of-ice-princess`. Fiabilidad media.
- Fuente: [anime princess](https://www.youtube.com/watch?v=RcVILpCdxKU), 2026-12-19, versión 1.0. Leído completo.
- Base: Vile Robe, ilvl 82.
- Partida: mágica, con `+(47-50) to Spirit`.
- Objetivos:
  - `+(47-50) to Spirit`
  - `(68-79)% increased Energy Shield`
  - `Grants Skill: Heart of Ice`
  - `+(81-90) to maximum Energy Shield` (opcional)
  - 1 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` (opcional)

Pasos:

1. (Opcional) **Orb of Augmentation.** Solo si la base mágica no tiene sufijo.
2. **Greater Essence of Enhancement.** No falla.
3. **Omen of Greater Exaltation + Omen of Dextral Exaltation + Greater Exalted Orb.** Los dos sufijos son azar. El peor recibe la marca.
4. **Bloodvial of Eldra. Marcar el peor sufijo y reforjar las marcas en el Reforging Bench.** Heart of Ice es 1 de 24. Si no sale, usar el ítem sin él o repetir desde otra base.
5. **Ancient Rib + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Busca ES plano. Con los 3 sufijos llenos cae siempre en prefijo.

Supuestos: El vídeo no nombra la base; he supuesto Vile Robe.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado.

### 21. Craft de VILE ROBE: +740 de Energy Shield Passo a Passo

- Id: `tunica-740-es-chiba`. Fiabilidad alta.
- Fuente: [ChibaTTV](https://www.youtube.com/watch?v=WAHMnu37mkg), 2026-12-22, versión 1.0. Leído completo.
- Base: Vile Robe, ilvl 82.
- Partida: mágica, con `(101-110)% increased Energy Shield`; `+(41-45)% to Fire Resistance`.
- Objetivos:
  - `(101-110)% increased Energy Shield`
  - `+(81-90) to maximum Energy Shield`
  - `(33-38)% increased Energy Shield / +(21-25) to maximum Energy Shield`
  - `+(41-45)% to Fire Resistance`
  - 1 de: `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` o `+(20-23)% to Chaos Resistance` (opcional)

Pasos:

1. **Perfect Regal Orb.** Un mod malo no detiene el craft. No usa Greater Essence, porque su %ES chocaría con el T1.
2. **Omen of Sinistral Necromancy + Ancient Rib. Revelar en el Well of Souls.** Busca ES plano o ES híbrido. Se profana antes del exalt para no quedarse sin hueco de prefijo. Echoes opcional.
3. **Omen of Greater Exaltation + Perfect Exalted Orb.** Lo malo se marca al final.
4. **Incurable Hide. Marcar los mods malos y reforjar las marcas en el Reforging Bench.** Undying Hide si el ítem ya es caro. Solo hay una reforja.

Nota: Muestra tres intentos con resultados distintos. El elemento de la resistencia de partida es indiferente.

Supuestos: El segundo prefijo de ES como objetivo obligatorio sale del resultado final, no de un mínimo que diga el autor.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 22. Craft de EVASION com +3000: de 18 para 100 DIVINES

- Id: `chaleco-evasion-chiba`. Fiabilidad alta.
- Fuente: [ChibaTTV](https://www.youtube.com/watch?v=giriVDMU3eY), 2026-12-23, versión 1.0. Leído completo.
- Base: Slipstrike Vest, ilvl 82.
- Partida: mágica, con `(101-110)% increased Evasion Rating`; `+(41-45)% to Fire Resistance`.
- Objetivos:
  - `(101-110)% increased Evasion Rating`
  - `+(235-261) to Evasion Rating`
  - `(33-38)% increased Evasion Rating / +(54-70) to Evasion Rating`
  - 1 de: `+(36-40)% to Fire Resistance` o `+(36-40)% to Cold Resistance` o `+(36-40)% to Lightning Resistance`
  - `Gain Deflection Rating equal to (24-26)% of Evasion Rating` (opcional)

Pasos:

1. **Perfect Regal Orb.** Un mod malo se marca más tarde.
2. **Omen of Sinistral Necromancy + Ancient Rib + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Busca evasión plana. Si sale mala, marcarla en el paso siguiente.
3. **Omen of Greater Exaltation + Perfect Exalted Orb.** Lo malo se marca.
4. **Incurable Hide. Marcar el mod profanado malo y el sufijo malo.** Marcar el mod profanado libera el límite de uno por ítem. Marcar también el sufijo malo.
5. **Reforjar las marcas en el Reforging Bench.** Solo hay una reforja.
6. **Omen of Sinistral Necromancy + Ancient Rib + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Segundo hueso para el híbrido de evasión. Si no sale, el autor se queda con el ítem.
7. (Opcional) **Chilling Flux. Cambiar el elemento de una resistencia.**

Nota: Desaconseja Omen of Sanctification por el riesgo.

Válido en 1.0.1: sí. La app no permite: Marcar el propio mod profanado; Volver a profanar después de marcar el primer mod profanado.

### 23. Craft de WAND para CASTER: de 20 para 70 DIVINES

- Id: `varita-maldicion-chiba`. Fiabilidad media.
- Fuente: [ChibaTTV](https://www.youtube.com/watch?v=Gyu-fHR8u8w), 2026-12-23, versión 1.0. Leído completo.
- Base: Dueling Wand, ilvl 80.
- Partida: rara, con `(19-25)% increased Curse Magnitudes`.
- Objetivos:
  - `(19-25)% increased Curse Magnitudes`
  - `+4 to Level of all Cold Spell Skills`
  - `+(142-188) to maximum Mana / +1 to Level of all Spell Skills`
  - `(40-50)% increased Exposure Effect`
  - 1 de: `Gain (25-27)% of Damage as Extra Lightning Damage` o `(47-51)% more Spell Damage` (opcional)

Pasos:

1. **Fracturing Orb.** Con 4 mods acierta 1 de 4. Necesitó 4 bases.
2. **Orb of Annulment.** Repetir hasta dejar un mod además del fracturado.
3. **Chaos Orb.** Repetir hasta +4 de hechizos de frío o de rayo.
4. **Astrid's Creativity. Permite un segundo mod crafteado.**
5. **Omen of Dextral Exaltation + Exalted Orb.** Sufijo de relleno a propósito.
6. **Omen of Dextral Crystallisation + Celestial Alloy.** No falla: quita el sufijo de relleno y añade el prefijo.
7. **Omen of Dextral Exaltation + Exalted Orb.** Otro sufijo de relleno.
8. **Omen of Dextral Crystallisation + Prismatic Alloy.** No falla.
9. **Omen of Sinistral Necromancy + Preserved Jawbone. Revelar en el Well of Souls.** Usa además un omen de señor que no pude identificar por la traducción automática.
10. **Greater Exalted Orb.** Último sufijo, azar.

Supuestos: Subtítulos en portugués: un omen de señor queda sin identificar y no aparece en los pasos. partida.mods solo lista el mod que importa; la base real tiene 4.

Válido en 1.0.1: sí. La app no permite: Segundo mod crafteado con Astrid's Creativity.

### 24. Easy Staff Crafting Guide for Budget setups

- Id: `baston-hechizos-bigdaddy`. Fiabilidad alta.
- Fuente: [Bigdaddy](https://www.youtube.com/watch?v=SiIg9DeyLJ4), 2026-12-17, versión 1.0. Leído completo.
- Base: Ravenous Staff, ilvl 80.
- Partida: mágica, con `+4 to Level of all Spell Skills`.
- Objetivos:
  - `+4 to Level of all Spell Skills`
  - `(67-76)% more Spell Damage`
  - `Gain (11-16)% of Elemental Damage as Extra Cold Damage / (39-47)% increased Cast Speed`
  - 1 de: `Gain (49-54)% of Damage as Extra Fire Damage` o `Gain (49-54)% of Damage as Extra Cold Damage` o `Gain (49-54)% of Damage as Extra Lightning Damage`

Pasos:

1. **Greater Essence of Sorcery.** No falla.
2. **Astrid's Creativity. Permite un segundo mod crafteado.**
3. **Omen of Dextral Crystallisation + Transcendent Alloy.** Con omen no puede quitar los prefijos.
4. **Omen of Sinistral Necromancy + Preserved Jawbone.** Se revela al final.
5. **Omen of Greater Exaltation + Greater Exalted Orb.** Los dos sufijos son azar.
6. **Revelar en el Well of Souls.** Omen of Abyssal Echoes solo si los sufijos son buenos.
7. (Opcional) **Sanguine Iron. Marcar los mods malos y reforjar las marcas en el Reforging Bench.** Marca también el mod profanado si es malo. Solo hay una reforja.

Supuestos: El autor dice que el tipo de bastón da igual; he elegido Ravenous Staff.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Marcar el propio mod profanado; Segundo mod crafteado con Astrid's Creativity.

### 25. This Endgame Caster Staff Is Cheaper Than You Think

- Id: `baston-hechizos-princess`. Fiabilidad alta.
- Fuente: [anime princess](https://www.youtube.com/watch?v=Ro_Hyttxlrg), 2026-12-16, versión 1.0. Leído completo.
- Base: Ravenous Staff, ilvl 80.
- Partida: mágica, con `+4 to Level of all Spell Skills`.
- Objetivos:
  - `+4 to Level of all Spell Skills`
  - `(67-76)% more Spell Damage`
  - `Gain (11-16)% of Elemental Damage as Extra Cold Damage / (39-47)% increased Cast Speed`
  - 1 de: `Gain (49-54)% of Damage as Extra Fire Damage` o `Gain (49-54)% of Damage as Extra Cold Damage` o `Gain (49-54)% of Damage as Extra Lightning Damage` o `(31-34)% more Spell Damage / +(75-82) to maximum Mana`

Pasos:

1. (Opcional) **Perfect Orb of Augmentation.** Solo si la base mágica tiene un único mod.
2. **Greater Essence of Sorcery.** No falla.
3. **Omen of Dextral Exaltation + Omen of Greater Exaltation + Perfect Exalted Orb.** Da igual qué sufijos salgan: solo hay que llenar el lado.
4. **Astrid's Creativity. Permite un segundo mod crafteado.**
5. **Transcendent Alloy.** Con los 3 sufijos llenos solo puede quitar un sufijo; no hace falta Omen of Dextral Crystallisation.
6. **Preserved Jawbone. Revelar en el Well of Souls.** Solo queda hueco de prefijo. Echoes si el ítem ya es bueno. Orden: fuego, frío, rayo, híbrido.
7. (Opcional) **Bloodvial of Komaki. Marcar un sufijo malo y reforjar las marcas en el Reforging Bench.** Una por ítem. Es un extra al azar.

Nota: Usa los sufijos llenos en lugar de dos omens. Es la versión más clara de esa técnica.

Supuestos: El autor dice que el tipo de bastón da igual; he elegido Ravenous Staff.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Segundo mod crafteado con Astrid's Creativity; Bloodvial sin un objetivo concreto.

### 26. How to Craft an Accuracy/Crit Spear

- Id: `lanza-precision-opulent`. Fiabilidad baja.
- Fuente: [Opulent Exile](https://www.youtube.com/watch?v=XXq3BD7czdA), 2026-12-13, versión 1.0. Leído completo.
- Base: Flying Spear, ilvl 82.
- Partida: rara, con `+(451-550) to Accuracy Rating`; `Adds (21-31) to (36-53) Physical Damage`; `(20-22)% increased Attack Speed`.
- Objetivos:
  - `+(451-550) to Accuracy Rating`
  - `Adds (21-31) to (36-53) Physical Damage`
  - `+2 to Level of all Attack Skills`
  - `(20-22)% increased Attack Speed` (opcional)

Pasos:

1. **Preserved Jawbone. Revelar en el Well of Souls.** Elegir el mejor de tres; sin rescate.
2. **Perfect Essence of Battle.** Pierde un mod al azar si no se usa Omen of Dextral Crystallisation.
3. **Bloodvial of Komaki. Marcar el sufijo sobrante y reforjar las marcas en el Reforging Bench.** Resultado al azar. Solo hay una reforja.

Nota: Parte de una rara casi hecha, así que prueba poco el planificador.

Supuestos: Tiers mínimos tomados de la base mostrada.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado; Bloodvial sin un objetivo concreto.

### 27. PoE 2 Crafting Guide (ejemplo de botas)

- Id: `botas-ms-conquestcapped`. Fiabilidad media.
- Fuente: [ConquestCapped (Dmitro)](https://conquestcapped.com/guides/path-of-exile-2/crafting/), 2026-12-13, versión 1.0. Leído completo.
- Base: Sandsworn Sandals, ilvl 82.
- Partida: mágica, con `30% increased Movement Speed`; `+(31-35)% to Fire Resistance`.
- Objetivos:
  - `30% increased Movement Speed`
  - 2 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance`
  - 1 de: `+(48-60) to maximum Energy Shield` o `(68-79)% increased Energy Shield` (opcional)

Pasos:

1. **Greater Essence of Thawing.** No falla. La essence es la de la resistencia que falta.
2. **Omen of Sinistral Exaltation + Exalted Orb.** Azar; quitar con Orb of Annulment si estorba.
3. **Omen of Dextral Exaltation + Exalted Orb.** Azar; quitar con Orb of Annulment si estorba.

Nota: Ejemplo de guía general.

Supuestos: La guía no nombra base; he elegido Sandsworn Sandals.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 28. PoE 2 Crafting Guide (ejemplo de varita)

- Id: `varita-mas2-conquestcapped`. Fiabilidad media.
- Fuente: [ConquestCapped (Dmitro)](https://conquestcapped.com/guides/path-of-exile-2/crafting/), 2026-12-13, versión 1.0. Leído completo.
- Base: Dueling Wand, ilvl 81.
- Partida: normal.
- Objetivos:
  - `+2 to Level of all Spell Skills`
  - `(22-24)% increased Cast Speed`
  - 1 de: `(42-46)% more Spell Damage` o `Gain (25-27)% of Damage as Extra Lightning Damage` (opcional)

Pasos:

1. **Greater Orb of Transmutation.** Cambiar de base o repetir hasta el sufijo de velocidad de lanzamiento.
2. **Greater Orb of Augmentation.** Repetir hasta el sufijo de velocidad de lanzamiento.
3. **Regal Orb.** Como mucho un prefijo antes de la essence.
4. **Omen of Dextral Exaltation + Exalted Orb.** Llena sufijos.
5. **Omen of Sinistral Crystallisation + Perfect Essence of Sorcery.** No falla.
6. **Omen of Sinistral Exaltation + Exalted Orb.** Alternativa: Omen of Sinistral Necromancy + Preserved Jawbone.

Nota: Ejemplo de guía general.

Supuestos: La guía no nombra base; he elegido Dueling Wand.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 29. How to craft quivers (ruta de ejemplo)

- Id: `carcaj-rankedboost`. Fiabilidad baja.
- Fuente: [RankedBoost](https://rankedboost.com/path-of-exile-2/crafting/how-to-craft-quivers/), 2026-12-12, versión 1.0. Leído completo.
- Base: Volant Quiver, ilvl 82.
- Partida: normal.
- Objetivos:
  - 1 de: `Adds (1-3) to (48-59) Lightning damage to Attacks` o `Adds (12-19) to (22-32) Physical Damage to Attacks` o `(36-40)% increased Projectile Speed`
  - `(14-16)% increased Attack Speed` (opcional)

Pasos:

1. **Perfect Orb of Transmutation.** Seguir si es un mod útil; si no, otra base.
2. **Perfect Orb of Augmentation.** Acepta el resultado.
3. **Perfect Regal Orb.** Acepta el resultado.
4. **Perfect Exalted Orb.** Parar aquí si aún no hay prefijo de rayo, físico o velocidad de proyectil.
5. **Omen of Greater Exaltation + Perfect Exalted Orb.** Fin de la ruta: se usa o se vende lo que salga.

Nota: Ruta genérica, repetida en varias páginas del mismo sitio. No es un craft hecho en pantalla.

Supuestos: La guía describe tipos de mod, no tiers. Los tiers son una estimación mía.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 30. How to craft foci (ruta de ejemplo)

- Id: `foco-hechizos-rankedboost`. Fiabilidad baja.
- Fuente: [RankedBoost](https://rankedboost.com/path-of-exile-2/crafting/how-to-craft-foci/), 2026-12-12, versión 1.0. Leído completo.
- Base: Tasalian Focus, ilvl 82.
- Partida: normal.
- Objetivos:
  - 1 de: `(80-91)% increased Energy Shield` o `+(61-73) to maximum Energy Shield`
  - `+1 to Level of all Spell Skills` (opcional)
  - `(25-27)% increased Cast Speed` (opcional)

Pasos:

1. **Perfect Orb of Transmutation.** Seguir si es un mod útil; si no, otra base.
2. **Perfect Orb of Augmentation.** Acepta el resultado.
3. **Perfect Regal Orb.** Acepta el resultado.
4. **Perfect Exalted Orb.** Parar aquí si aún no hay más daño de hechizos o +1 a niveles de hechizo.
5. **Omen of Greater Exaltation + Perfect Exalted Orb.** Fin de la ruta: se usa o se vende lo que salga.

Nota: Ruta genérica, repetida en varias páginas del mismo sitio. No es un craft hecho en pantalla.

Supuestos: La guía describe tipos de mod, no tiers. Los tiers son una estimación mía.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 31. How to craft shields (ruta de ejemplo)

- Id: `escudo-torre-rankedboost`. Fiabilidad baja.
- Fuente: [RankedBoost](https://rankedboost.com/path-of-exile-2/crafting/how-to-craft-shields/), 2026-12-12, versión 1.0. Leído completo.
- Base: Tawhoan Tower Shield, ilvl 82.
- Partida: normal.
- Objetivos:
  - 1 de: `(101-110)% increased Armour` o `+(249-277) to Armour`
  - `+(180-199) to maximum Life` (opcional)
  - 1 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance` (opcional)

Pasos:

1. **Perfect Orb of Transmutation.** Seguir si es un mod útil; si no, otra base.
2. **Perfect Orb of Augmentation.** Acepta el resultado.
3. **Perfect Regal Orb.** Acepta el resultado.
4. **Perfect Exalted Orb.** Parar aquí si aún no hay prefijo de armadura.
5. **Omen of Greater Exaltation + Perfect Exalted Orb.** Fin de la ruta: se usa o se vende lo que salga.

Nota: Ruta genérica, repetida en varias páginas del mismo sitio. No es un craft hecho en pantalla.

Supuestos: La guía describe tipos de mod, no tiers. Los tiers son una estimación mía.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 32. How to craft belts (ruta de ejemplo)

- Id: `cinturon-vida-rankedboost`. Fiabilidad baja.
- Fuente: [RankedBoost](https://rankedboost.com/path-of-exile-2/crafting/how-to-craft-belts/), 2026-12-12, versión 1.0. Leído completo.
- Base: Heavy Belt, ilvl 82.
- Partida: normal.
- Objetivos:
  - `+(160-179) to maximum Life`
  - 1 de: `+(31-35)% to Fire Resistance` o `+(31-35)% to Cold Resistance` o `+(31-35)% to Lightning Resistance`
  - `+(31-33) to Strength` (opcional)

Pasos:

1. **Perfect Orb of Transmutation.** Seguir si es un mod útil; si no, otra base.
2. **Perfect Orb of Augmentation.** Acepta el resultado.
3. **Perfect Regal Orb.** Acepta el resultado.
4. **Perfect Exalted Orb.** Parar aquí si aún no hay sufijo de resistencia.
5. **Omen of Greater Exaltation + Perfect Exalted Orb.** Fin de la ruta: se usa o se vende lo que salga.

Nota: Ruta genérica, repetida en varias páginas del mismo sitio. No es un craft hecho en pantalla.

Supuestos: La guía describe tipos de mod, no tiers. Los tiers son una estimación mía.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 33. How to craft foci (ruta de minions)

- Id: `foco-minions-rankedboost`. Fiabilidad baja.
- Fuente: [RankedBoost](https://rankedboost.com/path-of-exile-2/crafting/how-to-craft-foci/), 2026-12-12, versión 1.0. Leído completo.
- Base: Sacred Focus, ilvl 75.
- Partida: normal.
- Objetivos:
  - `+1 to Level of all Minion Skills`
  - 1 de: `(80-91)% increased Energy Shield` o `+(61-73) to maximum Energy Shield`

Pasos:

1. **Orb of Transmutation.** Se busca un prefijo de ES.
2. **Orb of Augmentation.** Acepta el resultado.
3. **Regal Orb.** Si sale +1 a todos los hechizos, empezar de nuevo: comparte familia con el +1 de minions.
4. **Omen of Sinistral Necromancy + Preserved Rib. Revelar en el Well of Souls.** Empezar de nuevo si no aparece el +1 de minions.
5. **Exalted Orb.** Acepta el resultado.

Nota: Ejemplo de guía general. Útil para comprobar el choque de familias.

Supuestos: Los tiers de ES son una estimación mía.

Válido en 1.0.1: sí. La app tiene todas las jugadas que usa.

### 34. How to Craft a +4 Minion Sceptre

- Id: `cetro-minions-casualmaster`. Fiabilidad media.
- Fuente: [MinionCasualMaster](https://www.youtube.com/watch?v=KhGQEpqxSK4), 2026-12-16, versión 1.0. Leído completo.
- Base: Shrine Sceptre, ilvl 78.
- Partida: mágica, con `+4 to Level of all Minion Skills`.
- Objetivos:
  - `+4 to Level of all Minion Skills`
  - `Allies in your Presence deal (75-89)% increased Damage`
  - `(27-30)% increased Spirit / +(34-37) to maximum Mana`
  - `Allies in your Presence have (11-13)% increased Attack Speed` (opcional)

Pasos:

1. **Greater Essence of Command.** No falla.
2. **Omen of Greater Exaltation + Omen of Dextral Exaltation + Greater Exalted Orb.** Llena los sufijos para que el hueso caiga en prefijo sin omen de Necromancy. Un sufijo malo se marca al final.
3. **Preserved Jawbone + Omen of Abyssal Echoes. Revelar en el Well of Souls.** Busca Spirit. Sacó un 28% y lo aceptó.
4. **Sanguine Iron. Marcar el sufijo malo y reforjar las marcas en el Reforging Bench.** Solo hay una reforja. Usó una marca Greater.

Nota: El autor gana algo de valor, pero no llega al Spirit que quería.

Supuestos: El vídeo no nombra la base ni la essence ni el hueso con su nombre completo: son los que encajan con el texto de los mods. La marca del vídeo es Greater; aquí figura la normal.

Válido en 1.0.1: sí. La app no permite: Marcar y reforjar un ítem que ya tiene un mod crafteado.

## Crafteos que no están en el JSON

### A. Guantes con +2 a niveles de proyectil

- Fuentes: [SaVeQ](https://www.youtube.com/watch?v=xXsnixRVxcY), 2026-12-25, y [anime princess](https://www.youtube.com/watch?v=aeFtq-HEZyE), 2026-12-21. Versión 1.0. Leídos completos. Cuentan como dos crafteos.
- Por qué no están: los mods de marksman solo salen con la runa Kolr's Hunt puesta, y los datos de la app no los tienen.
- Pasos de SaVeQ: Kolr's Hunt, Regal Orb, Orb of Annulment hasta un mod, Chaos Orb hasta el mod clave. Después Omen of Sinistral Exaltation + Omen of Greater Exaltation + Perfect Exalted Orb, y Omen of Sinistral Necromancy + Ancient Rib + Omen of Abyssal Echoes. Lo malo se marca con un Hide.
- Pasos de anime princess: igual hasta tener el +2. Luego Fracturing Orb, Chaos Orb hasta el segundo mod, Perfect Exalted Orb con omen de lado, Ancient Rib + Echoes y Swift Alloy.
- Si falla: vuelve a un solo mod con Orb of Annulment.
- Válido en 1.0.1: sí.

### B. Lote de 50 cascos de ES para vender

- Fuente: [Elucidous](https://www.youtube.com/watch?v=frTsVVc98G8), 2026-12-20. Versión 1.0. Leído completo.
- Base: Ancestral Tiara, ilvl 80 u 81. Partida normal.
- Pasos: Orb of Transmutation y Orb of Augmentation en todos. Los malos van al banco de 3 a 1. Greater Essence de rareza, caos o resistencia, Greater Exalted Orb, hueso y 12 Hides repartidos.
- Si falla: descarta el casco. Su conclusión es no gastar hueso en los mediocres.
- Válido en 1.0.1: sí. Es una estrategia de lote, no de un ítem.

### C. Cinturón con dos encantamientos de corrupción

- Fuente: [rkberg](https://www.youtube.com/watch?v=M4oOUd18-QA), 2026-12-19. Versión 1.0. Leído completo.
- Base: cinturón de Breach sin nombrar, raro de 6 mods.
- Pasos: Essence of Insanity, Bloodvial of Sevira sobre un sufijo, Hides sobre lo malo, reforja, Vaal Orb y Kamasa's Orb of Sacrifice para mejorar los encantamientos a cambio de un mod.
- Si falla: no hay rescate, porque el ítem está corrupto.
- También enseña a marcar el mod profanado y volver a profanar.
- Válido en 1.0.1: sí. Es casi todo azar.

### Recetas generales leídas

- [ConquestCapped, armas](https://conquestcapped.com/guides/path-of-exile-2/weapon-crafting/), 2026-12-27: recetas cortas por tipo de arma. Repite Greater Essence, omen de señor, Astrid's Creativity y marcar el mod profanado.
- [ConquestCapped, marcas](https://conquestcapped.com/guides/path-of-exile-2/fractured-reforging/): dice que cada ítem se reforja una sola vez, que después no admite Fracturing Orb y que el Bloodvial solo va en sufijos.
- [Mythras](https://gamertagmythras.com/blog/path-of-exile-2/path-of-exile-2-crafting-guide), 2026-12-24: ejemplos sueltos, sin un craft completo.

## Fuentes que no pude usar

- Reddit rechaza la lectura automática. No hay ningún crafteo de reddit en este documento.
- mobalytics, allthings.how, vulkk y poe2wiki también bloquean. No lo intenté esquivar.
- Maxroll: la página general de crafteo devolvió 404.
- Foro oficial: solo encontré hilos anteriores a 1.0, sin pasos completos de esta versión.

## Patrones

Cuenta sobre los 34 crafteos del JSON. Cinco son rutas de ejemplo de RankedBoost, y cuatro de ellas son la misma receta. Pesan menos.

| Técnica | Crafteos | Cómo la usan |
|---|---|---|
| Partir de una base mágica con un mod T1 o T2 ya puesto | 17 | Casi nadie empieza de cero: compra la base mágica con el mod más raro. |
| Greater Essence sobre mágica en lugar de Regal | 15 | Sube a rara con un mod seguro. Es el segundo paso más habitual. |
| Marcar y reforjar un ítem con un mod crafteado | 14 | La marca va sobre otro mod. El crafteado se queda. |
| Llenar un lado con mods cualesquiera | 12 | Con los 3 sufijos llenos, el hueso o la essence solo pueden actuar sobre prefijos (o al revés). Ahorra omens. |
| Hueso al final, en el último hueco | 11 | Se decide si gastar Omen of Abyssal Echoes según lo bueno que sea ya el ítem. |
| Partir de una base normal | 9 | Transmutation y Augmentation hasta el primer mod bueno. |
| Hueso antes de los exalts | 7 | Se busca el mod más difícil mientras hay huecos y el ítem es barato. |
| Perfect Essence, alloy u Horror para un sufijo | 7 | Con Dextral Crystallisation o con los sufijos llenos. |
| Marcar el propio mod profanado malo | 6 | La marca o el mod nuevo dejan de contar como profanado. |
| Astrid's Creativity para un segundo mod crafteado | 6 | Solo en armas. Greater Essence al principio y Perfect Essence o alloy al final. |
| Perfect Essence, alloy, Hysteria o Breach para un prefijo | 6 | Con Sinistral Crystallisation, o con Dextral si se quiere quitar un sufijo. |
| Parar y vender si un paso falla | 6 | El plan incluye cuándo no gastar más. |
| Omen de señor para garantizar el mod profanado | 5 | Funciona cuando ese señor solo tiene un mod posible en ese lado. |
| Marcar dos o más mods para fijarlos al principio | 5 | Se busca una base con dos fracturados y se rehace el resto. |
| Dejar un mod libre y usar Chaos hasta un buen mod | 5 | Siempre después de fijar algo por fractura. |
| Bloquear una familia con un mod basura antes de reforjar | 4 | Lo más común es dejar maná para que no salga. |
| Perfect Regal en lugar de essence | 3 | Para no gastar el mod crafteado o porque la essence choca con un T1. |
| Omen of Light + Orb of Annulment para repetir el hueso | 3 | Rescate clásico. Varios autores lo evitan ya por caro. |
| Fracturing Orb al principio, con 4 mods | 3 | 1 de 4. Se compran varias bases baratas con el mod clave. |
| Catalizador + Omen of Catalysing Exaltation | 3 | Sesga el exalt en anillos y amuletos. |
| Bloodvial sobre el sufijo sobrante | 3 | Al azar en armas; con objetivo concreto en la túnica (Heart of Ice). |
| Volver a profanar tras marcar el profanado | 2 | Da más de un intento de hueso sin Omen of Light. |
| Añadir un sufijo de relleno para que lo quite la essence | 2 | Dirige una essence de prefijo sin tocar los prefijos. |
| Ciclo de essence con dos prefijos fracturados | 2 | Una essence de prefijo quita el mod profanado, y el hueso siguiente quita la essence. |
| Calidad de catalizador para pasar de +3 a +4 | 2 | Necesita Essence of the Breach para llegar a la calidad. |
| Flux para cambiar el elemento de una resistencia | 2 | Último retoque. |
| Marcar y reforjar sin mods crafteados ni profanados marcados | 1 | Es el único caso que la app admite hoy. |

### Orden típico

1. Base mágica con el mod más difícil.
2. Greater Essence para subir a rara. Perfect Regal si la essence estorba.
3. Llenar el lado menos importante.
4. Hueso para el mejor hueco que queda. Muchos lo dejan para el final.
5. En armas, Astrid's Creativity y Perfect Essence of Battle.
6. Marcar lo que haya salido mal y reforjar una sola vez, casi siempre al final.

La reforja se usa sobre todo como arreglo final. Solo 5 crafteos la usan al principio para fijar mods.

## Contraste con la app

Comparado con `src/engine/actions.ts` y `src/engine/world.ts` a 2026-12-28. Es lectura de código: no he ejecutado el planificador sobre estas fichas. Los objetivos de las 34 sí pasan `targetProblems` sin avisos.

1. **Marcar con un mod crafteado o profanado.** `world.ts` lo prohíbe, y su propio comentario dice que es una regla sin confirmar. Los vídeos la contradicen. Con un mod crafteado en el ítem: fichas 1, 4, 9, 11, 14, 15, 16, 17, 19, 20, 24, 25, 26, 34. Sobre el mod profanado: fichas 4, 13, 14, 15, 22, 24. Es el cambio que afecta a más planes.
2. **Volver a profanar tras marcar el profanado.** Fichas 15, 22, y también el cinturón C.
3. **Dejar la marca sin revelar** y seguir con huesos o exalts, para revelar todo junto. La app marca y revela en el mismo paso.
4. **Astrid's Creativity.** Fichas 14, 16, 19, 23, 24, 25. Sin ella, la app no puede juntar Greater Essence y Perfect Essence en la misma arma.
5. **Essence que no es objetivo.** La app solo ofrece essences que dan un objetivo. El ciclo de las fichas 12, 13 necesita una que solo sirve para quitar el mod profanado.
6. **De +3 a +4 con calidad.** Fichas 10, 11. La app no convierte la calidad en niveles.
7. **Catalysing junto a Greater Exaltation.** La app solo la combina con el omen de lado. Ficha 9.
8. **Bloodvial sin objetivo y más de dos marcas.** La app los descarta a propósito y mi muestra no demuestra que se equivoque.

Hay dos técnicas que la app podría encontrar sola, porque tiene las jugadas: bloquear una familia con un mod basura y añadir un sufijo de relleno para que lo quite la essence. No he comprobado si lo hace.

Una duda abierta: ningún vídeo permite medir con qué peso sale cada mod al reforjar.
