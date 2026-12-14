---
name: sdd-specify
description: Fase 1 de SDD. Convierte una petición de feature en una spec (requirements.md) con requisitos EARS y criterios de aceptación Given/When/Then deterministas. Usar cuando el usuario pide una funcionalidad nueva, un cambio de comportamiento o dice "especifica", "spec", "requisitos".
---

# sdd-specify — Escribir requisitos

Objetivo: describir **QUÉ** debe hacer el sistema y **cómo sabremos que lo hace**, sin decidir el CÓMO.

## Pasos

1. **Busca specs existentes** en `specs/` que toquen el mismo comportamiento. Si existe una, modifícala (y vuelve su `status` a `draft`) en vez de crear otra.
2. **Crea la carpeta**: `npm run spec:new -- <slug> "<Título>"`. Esto genera `requirements.md`, `design.md` y `tasks.md` con `status: draft`.
3. **Haz preguntas** al usuario hasta poder rellenar sin suposiciones: actores, entradas, salidas, errores, límites, fuera de alcance. Agrupa las preguntas en un único mensaje.
4. **Redacta `requirements.md`**:
   - Contexto, objetivos y **fuera de alcance** explícito.
   - Un `### REQ-N: <nombre>` por comportamiento, redactado en EARS (`CUANDO… el sistema DEBE…`, `SI… ENTONCES…`, `MIENTRAS…`, `DONDE…`).
   - Bajo cada REQ-N, criterios `- **AC-N.M** — **Given** … **When** … **Then** …` en **una sola línea**.
   - Cada AC debe ser **observable y determinista**: valores concretos, sin "rápido", "intuitivo", "correctamente". Si depende de reloj/azar/red, especifica el valor inyectado.
   - Cubre el camino feliz, errores y casos límite (vacío, máximo, tipo inválido, duplicado).
   - Lo que no sepas va en **Preguntas abiertas**.
5. **Valida**: `npm run guardrails` (debe pasar `spec-structure`).
6. **Entrega** al usuario un resumen de REQs/ACs y pide aprobación explícita.

## Reglas

- ❌ No escribas código ni tests en esta fase.
- ❌ No cambies `status` a `approved`: lo hace el humano.
- ✅ Prefiere muchos AC pequeños a pocos grandes: cada AC se convertirá en ≥ 1 test.

## Checklist de calidad del AC

- [ ] ¿Un test puede decidir pasa/falla sin interpretación humana?
- [ ] ¿Tiene valores concretos de entrada y salida?
- [ ] ¿Es independiente de la implementación?
- [ ] ¿Produce siempre el mismo resultado?
