---
name: sdd-implement
description: Fase 4 de SDD. Implementa las tareas de tasks.md con TDD estricto (RED → GREEN → REFACTOR), un test por criterio AC-x.y y verificación con npm run verify. Usar cuando hay que escribir código para una spec aprobada con tareas planificadas.
---

# sdd-implement — TDD tarea a tarea

## Precondición

- `requirements.md` con `status: approved`.
- `tasks.md` con tareas y `npm run guardrails` en verde (salvo los AC aún sin test).

## Ciclo por tarea (no saltes pasos)

### 1. RED

- Abre/crea `tests/<modulo>.test.js`. La primera línea declara la spec:
  ```js
  // Spec: specs/NNN-slug/requirements.md
  ```
- Escribe un test por AC de la tarea; el **nombre empieza por el ID**:
  ```js
  test('AC-1.2: colapsa separadores en un guion', () => { ... });
  ```
- Ejecuta `npm test` y **lee la salida**: el test debe fallar por la aserción (o porque falta el export), no por un error de sintaxis. Si pasa sin código nuevo, el test no prueba nada: reescríbelo.

### 2. GREEN

- Escribe el **mínimo** código en `src/` para que pase. Nada que no pida un AC.
- `npm test` → verde.

### 3. REFACTOR

- Elimina duplicación, mejora nombres. Tests siguen en verde.

### 4. Cerrar tarea

- `npm run verify` → exit 0.
- Marca `[x]` la tarea en `tasks.md`.

## Al terminar todas las tareas

Pasa a la skill `sdd-verify`.

## Reglas duras

- ❌ No escribas código de producción sin un test rojo que lo exija.
- ❌ No uses `.only`, `.skip`, `.todo` ni `{ skip: true }` (guardrail `forbidden-patterns`).
- ❌ No borres ni relajes aserciones de tests existentes para pasar a verde.
- ❌ No edites `sdd.config.json`, `scripts/guardrails/**`, `scripts/verify.mjs` ni hooks (bloqueado por hook).
- ❌ No uses `Math.random()`, `Date.now()` o red directamente en `src/`: inyéctalos (`deps`).
- ✅ Si un AC resulta ambiguo o imposible, detente: actualiza la spec a `draft` y pregunta.
