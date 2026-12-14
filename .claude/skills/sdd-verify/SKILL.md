---
name: sdd-verify
description: Fase 5 de SDD. Verificación determinista final - ejecuta npm run verify, comprueba la Definición de Terminado, marca la spec como implemented y genera un informe de trazabilidad. Usar al terminar de implementar una spec o cuando el usuario pregunte si algo está terminado.
---

# sdd-verify — Gate final

"Terminado" no es una opinión: es `npm run verify` con exit `0`.

## Pasos

1. Ejecuta `npm run verify` y lee la salida completa.
2. Si algo falla:
   - `spec-structure` → corrige la spec.
   - `traceability` → añade el test o la tarea que falta, o corrige el ID.
   - `forbidden-patterns` → elimina el patrón del código/test.
   - `task-completion` → termina la tarea o devuelve la spec a `approved`.
   - `tests + coverage` → corrige el código o añade tests para el comportamiento especificado (nunca bajes umbrales).
   - Vuelve al paso 1.
3. Con todo en verde:
   - Comprueba que todas las tareas de `tasks.md` están `[x]`.
   - Cambia `status: approved` → `status: implemented` en `requirements.md`.
   - Ejecuta `npm run verify` **otra vez** (ahora `task-completion` se evalúa).
4. Entrega al usuario un informe:

   ```markdown
   ## Spec NNN-slug — implemented
   | AC | Test |
   |---|---|
   | AC-1.1 | tests/x.test.js › "AC-1.1: ..." |

   Salida de `npm run verify`:
   ✔ VERIFY PASSED
   ```

## Reglas

- ❌ Nunca digas "terminado", "funciona" o "listo" sin haber visto `✔ VERIFY PASSED` en esta misma sesión.
- ❌ Si tras dos intentos no consigues verde, detente y explica el bloqueo con la salida exacta.
