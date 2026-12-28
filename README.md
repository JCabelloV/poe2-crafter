# Crafteo paso a paso para Path of Exile 2

Eliges una base, los mods que tiene y los que quieres. La app te da la siguiente jugada, le dices qué ha salido y recalcula la ruta sobre tu ítem real.

```sh
npm install
npm run dev      # abre la app en local
npm test         # pruebas del motor
npm run build    # versión estática en dist/
npm run data     # vuelve a generar public/data tras un parche (añade -- --refresh para descargar de nuevo)
```

## Cómo está hecho

- `src/engine/actions.ts`: todas las jugadas, cada una como datos (currency, omens y efecto).
- `src/engine/pool.ts`: qué mods pueden salir y qué objetivo cumple cada uno.
- `src/engine/world.ts`: las reglas del juego, escritas una vez. Corren sobre un estado resumido y sobre el ítem exacto.
- `src/engine/solver.ts`: valor de cada estado resumido, por iteración de política.
- `src/engine/advisor.ts`: compara las jugadas sobre el ítem exacto y elige.
- `src/ui/`: interfaz. El cálculo va en un Web Worker.

## Suposiciones

- Los pesos de los mods son estimaciones de la comunidad (poe2db, CC BY-NC-SA). Los que nadie ha medido usan 500 o la mediana de otras clases.
- Los mods Bloodforged tampoco tienen peso medido: se reparten por igual dentro de cada Bloodvial.
- Los mods que solo salen al profanar no tienen peso medido: usan el mismo valor de relleno.
- Las Forgemarks no se proponen con mods crafteados o profanados, y se asume que el mod nuevo sale en el mismo lado.
- Fracturing Orb elige al azar por igual entre los mods que se pueden fracturar.

No incluye joyas, frascos, charms ni ítems únicos. La investigación está en `docs/investigacion-crafteo.md`.
