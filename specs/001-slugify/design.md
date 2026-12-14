# Slugify — Diseño

> Spec: [requirements.md](./requirements.md)

## Resumen de la solución

Pipeline de transformaciones puras sobre el string: validar → normalizar Unicode (NFD) y quitar diacríticos → minúsculas → sustituir no alfanuméricos por guion → colapsar guiones → recortar guiones de los extremos → truncar opcionalmente.

## Interfaces públicas

```js
/**
 * @param {string} input
 * @param {{ maxLength?: number }} [options]
 * @returns {string}
 * @throws {TypeError} si input no es string
 * @throws {RangeError} si maxLength no es entero >= 1
 */
export function slugify(input, options = {})
```

## Módulos afectados

| Archivo | Cambio | ACs |
|---|---|---|
| `src/slugify.js` | nuevo | AC-1.1 … AC-4.2 |
| `tests/slugify.test.js` | nuevo | AC-1.1 … AC-4.2 |

## Determinismo

Función pura: sin reloj, azar, red ni FS. No requiere inyección.

## Decisiones y alternativas

| Decisión | Alternativas descartadas | Motivo |
|---|---|---|
| `String.prototype.normalize('NFD')` + regex `\p{Diacritic}` | Tabla de transliteración manual; librería `slugify` | Nativo, sin dependencias, suficiente para alfabeto latino |
| Truncar y después recortar guion final | Truncar por palabras | Más simple y cumple AC-4.1 |

## Riesgos

- Alfabetos no latinos producen `""` (fuera de alcance, documentado).

## Estrategia de test

Tests unitarios por AC con `node:test`, incluidos casos límite (vacío, solo símbolos, tipos inválidos).
