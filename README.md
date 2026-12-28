# Crafteo paso a paso para Path of Exile 2

Eliges una base, los mods que tiene y los que quieres. La app te da la siguiente jugada, le dices qué ha salido y recalcula la ruta sobre tu ítem real.

```sh
npm install
npm run dev      # abre la app en local
npm test         # pruebas del motor
npm run build    # versión estática en dist/
npm run data       # vuelve a generar public/data tras un parche (añade -- --refresh para descargar de nuevo)
npm run templates  # plantillas, desde docs/investigacion/builds.json
npm run mechanics  # catálogo de currencys, desde docs/investigacion/mecanicas.md
npm run guides     # compara la app con 34 crafteos publicados (minuto y medio)
```

## Cómo está hecho

- `src/engine/actions.ts`: todas las jugadas, cada una como datos (currency, omens y efecto).
- `src/engine/pool.ts`: qué mods pueden salir y qué objetivo cumple cada uno.
- `src/engine/world.ts`: las reglas del juego, escritas una vez. Corren sobre un estado resumido y sobre el ítem exacto.
- `src/engine/solver.ts`: valor de cada estado resumido, por iteración de política.
- `src/engine/advisor.ts`: compara las jugadas sobre el ítem exacto y elige.
- `src/engine/finish.ts`: pasos finales según el tipo de ítem.
- `src/ui/`: interfaz. El cálculo va en un Web Worker.

## Suposiciones

- Los pesos de los mods son estimaciones de la comunidad (poe2db, CC BY-NC-SA). Los que nadie ha medido usan 500 o la mediana de otras clases.
- Los mods Bloodforged tampoco tienen peso medido: se reparten por igual dentro de cada Bloodvial.
- Los mods que solo salen al profanar no tienen peso medido: usan el mismo valor de relleno.
- Los pesos de los mods de joya tampoco están medidos: todos valen lo mismo.
- Una reforja solo se bloquea si el ítem tiene un mod fracturado, como en los crafteos publicados. El mod nuevo sale en el mismo lado.
- Omen of Catalysing Exaltation duplica el peso de su tipo de mod. Nadie ha publicado la cifra.
- Fracturing Orb elige al azar por igual entre los mods que se pueden fracturar.

- Heart of Ice con Bloodvial of Eldra sale 1 de cada 5 veces en una pechera de energy shield. Una guía dice 1 de 24, que se parece al total de mods de Eldra en toda la armadura (21).
- El Well of Souls se calcula como si las tres opciones pudieran repetirse. Si siempre son distintas, el acierto real es hasta 4,6 puntos mayor.
- Con cinco mods o más, el plan descarta Essence of the Abyss y no distingue tiers bajos en los opcionales. Así la primera jugada tarda entre la mitad y un tercio. Donde más empeoró el plan fue un 4 %.

## Pendiente

Las guías hacen cosas que la app aún no propone:

- Usar Catalysing Exaltation y Greater Exaltation en el mismo Exalted.
- Quitar el mod profanado con una essence que no buscas.
- Marcar el mod profanado, volver a profanar y reforjar al final.

No craftea frascos, charms ni ítems únicos. En la app, «Currencys» dice qué entra en el cálculo y qué no, con el motivo.

## Documentación

- `docs/investigacion-crafteo.md` y `docs/investigacion/mecanicas.md`: cómo funciona cada currency y de dónde sale el dato.
- `docs/investigacion/contraste-guias.md`: pasos de cada autor frente a los de la app.
- `docs/investigacion/builds.md`: de qué guías salen las plantillas.
- `docs/decisiones/`: decisiones de diseño.
