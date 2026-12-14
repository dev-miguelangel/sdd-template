---
name: sdd-design
description: Fase 2 de SDD. A partir de un requirements.md con status approved, redacta design.md con interfaces públicas, módulos afectados, estrategia de determinismo, decisiones y riesgos. Usar cuando una spec está aprobada y hay que decidir el CÓMO.
---

# sdd-design — Diseñar la solución

## Precondición

`specs/NNN-*/requirements.md` tiene `status: approved`. Si está en `draft`, **detente** y pide aprobación.

## Pasos

1. Lee `AGENTS.md`, `docs/constitution.md`, la spec y el código existente relacionado en `src/`.
2. Rellena `design.md`:
   - **Resumen**: un párrafo.
   - **Interfaces públicas**: firmas exactas (parámetros, retorno, errores lanzados). Son el contrato que ejercitarán los tests.
   - **Módulos afectados**: tabla archivo → cambio → ACs que satisface. Todos los AC deben aparecer.
   - **Determinismo**: lista cada efecto (reloj, azar, red, FS, env) y cómo se inyecta (`deps = { now, random, fetch }`).
   - **Decisiones y alternativas**: qué se eligió, qué se descartó y por qué.
   - **Riesgos** y **estrategia de test** (casos límite).
3. Si la decisión es transversal (nueva dependencia, patrón arquitectónico, cambio de stack), crea un ADR en `docs/adr/NNNN-titulo.md` con `docs/adr/0000-template.md`.
4. Si el diseño revela huecos en los requisitos, **no los inventes**: añádelos a "Preguntas abiertas" y pregunta.
5. Presenta el diseño al usuario para revisión.

## Reglas

- ❌ No escribas código de producción todavía.
- ✅ Diseña para testear: funciones puras, efectos en los bordes, dependencias inyectadas.
- ✅ El diseño más simple que satisfaga todos los AC.
