---
name: sdd-tasks
description: Fase 3 de SDD. Descompone design.md en tasks.md - tareas atómicas ordenadas, cada una un ciclo TDD ligado a criterios AC-x.y. Usar cuando el diseño está revisado y hay que planificar la implementación.
---

# sdd-tasks — Planificar tareas

## Precondición

Spec `approved` y `design.md` revisado.

## Pasos

1. Lista todos los `AC-x.y` de `requirements.md`.
2. Agrúpalos en tareas que quepan en **un ciclo TDD corto** (≈ ≤ 30 min, un comportamiento).
3. Ordénalas: primero validaciones y casos base, después el camino feliz, después casos límite y opciones.
4. Escribe `tasks.md` con este formato exacto (lo parsea el guardrail):

   ```markdown
   - [ ] T1 — Validar entrada [AC-3.1] [AC-3.2]
   - [ ] T2 — Caso principal [AC-1.1]
   ```

5. Ejecuta `npm run guardrails`. `traceability` exige que:
   - cada tarea referencie ≥ 1 AC existente;
   - **cada AC** aparezca en alguna tarea.

## Reglas

- ❌ Tareas sin AC ("refactor general", "mejoras") no están permitidas; si un refactor es necesario, va dentro del paso REFACTOR de una tarea.
- ✅ Una tarea puede cubrir varios AC; un AC puede aparecer en varias tareas.
