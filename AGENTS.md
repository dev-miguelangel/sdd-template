# AGENTS.md

Instrucciones para cualquier agente de IA (Claude Code, Codex, Cursor, Copilot, etc.) que trabaje en este repositorio.

Este proyecto sigue **Spec-Driven Development (SDD)** con **verificación determinista**: ningún cambio se considera terminado porque el agente "crea" que funciona, sino porque `npm run verify` termina con código de salida `0`.

---

## 1. Regla de oro

> **Spec → Diseño → Tareas → Test en rojo → Código en verde → Refactor → `npm run verify` en verde.**
>
> Sin spec aprobada no hay código. Sin test que falle primero no hay implementación. Sin `verify` en verde no hay "terminado".

## 2. Comandos

| Comando | Qué hace |
|---|---|
| `npm run spec:new -- <slug>` | Crea `specs/NNN-<slug>/` a partir de las plantillas |
| `npm test` | Ejecuta los tests (`node:test`) |
| `npm run test:coverage` | Tests + umbrales de cobertura (falla si no se alcanzan) |
| `npm run guardrails` | Ejecuta solo los guardrails estáticos |
| `npm run verify` | **Gate final**: guardrails + tests + cobertura. Es la única fuente de verdad |

No hay dependencias externas: solo Node.js ≥ 22.

## 3. Estructura

```
AGENTS.md                 ← este archivo (contrato para agentes)
sdd.config.json           ← configuración de guardrails y umbrales (PROTEGIDO)
docs/constitution.md      ← principios no negociables del proyecto
docs/adr/                 ← decisiones de arquitectura (ADR)
specs/_templates/         ← plantillas de requirements/design/tasks
specs/NNN-<slug>/         ← una carpeta por feature
  requirements.md         ← QUÉ: requisitos EARS + criterios de aceptación (AC-x.y)
  design.md               ← CÓMO: interfaces, decisiones, riesgos
  tasks.md                ← PASOS: tareas atómicas, cada una ligada a ACs
src/                      ← código de producción
tests/                    ← tests; cada test referencia los AC que verifica
scripts/verify.mjs        ← orquestador del gate determinista
scripts/guardrails/       ← checks estáticos (PROTEGIDOS)
scripts/hooks/            ← hooks del agente (Claude Code)
.claude/skills/           ← skills del flujo SDD (legibles por cualquier agente)
```

## 4. Flujo de trabajo (fases y skills)

Cada fase tiene una skill en `.claude/skills/<nombre>/SKILL.md`. Si tu herramienta no carga skills automáticamente, **lee el `SKILL.md` correspondiente antes de empezar la fase**.

| Fase | Skill | Entrada | Salida | Gate para avanzar |
|---|---|---|---|---|
| 1. Especificar | `sdd-specify` | Petición del usuario | `requirements.md` | Humano cambia `status: approved` |
| 2. Diseñar | `sdd-design` | `requirements.md` aprobado | `design.md` | Humano revisa |
| 3. Planificar | `sdd-tasks` | `design.md` | `tasks.md` | `npm run guardrails` en verde |
| 4. Implementar | `sdd-implement` | `tasks.md` | tests + código | Ciclo TDD por tarea |
| 5. Verificar | `sdd-verify` | Todo lo anterior | Informe + `status: implemented` | `npm run verify` exit 0 |

### Estados de una spec (`status:` en el front-matter de `requirements.md`)

- `draft` → en redacción. **Prohibido escribir código de producción.**
- `approved` → aprobada por un humano. Se puede diseñar, planificar e implementar. La trazabilidad se exige.
- `implemented` → todas las tareas marcadas `[x]` y `verify` en verde.
- `deprecated` → ya no aplica; se ignora en los guardrails.

**El agente nunca pasa una spec de `draft` a `approved`.** Esa transición es humana.

## 5. TDD obligatorio

Para cada tarea de `tasks.md`:

1. **RED** — escribe el test que referencia el/los `AC-x.y` de la tarea. Ejecuta `npm test` y **confirma que falla por la razón esperada** (no por un error de sintaxis).
2. **GREEN** — escribe el mínimo código en `src/` para que pase.
3. **REFACTOR** — limpia sin cambiar comportamiento; los tests siguen en verde.
4. Marca la tarea `[x]` en `tasks.md`.

Convención de trazabilidad: el nombre del test (o un comentario en el mismo archivo) **debe** contener el ID del criterio, p. ej.:

```js
test('AC-1.2: colapsa espacios múltiples en un solo guion', () => { ... });
```

## 6. Guardrails deterministas

`npm run verify` ejecuta, en orden y deteniéndose en el primer fallo:

| # | Guardrail | Falla si... |
|---|---|---|
| 1 | `check-spec-structure` | Falta front-matter, `status` inválido, falta un archivo obligatorio, IDs duplicados, AC sin formato Given/When/Then |
| 2 | `check-traceability` | Un AC de una spec `approved`/`implemented` no tiene test; un test referencia un AC inexistente; una tarea no referencia ningún AC |
| 3 | `check-forbidden-patterns` | Hay `.only`, `.skip`, `todo` en tests; `debugger`, `console.log` o `TODO` sin ticket en `src/`; secretos aparentes |
| 4 | `check-task-completion` | Una spec `implemented` tiene tareas sin marcar |
| 5 | `check-src-has-tests` | Un módulo de `src/` no es importado por ningún test (escaparía a la cobertura) |
| 6 | `tests + coverage` | Algún test falla o la cobertura baja de los umbrales de `sdd.config.json` |

## 7. Prohibiciones (límites duros)

- ❌ Editar `sdd.config.json`, `scripts/guardrails/**`, `scripts/verify.mjs` o `scripts/hooks/**` para hacer pasar un check. Un hook de Claude Code lo bloquea; otros agentes deben respetarlo igualmente. Si un guardrail parece incorrecto, **detente y pregunta**.
- ❌ Borrar, saltar (`.skip`) o debilitar un test existente para conseguir verde.
- ❌ Escribir código de producción sin un test que falle primero.
- ❌ Implementar comportamiento que no esté en una spec `approved`. Si descubres un requisito nuevo, añádelo a la spec como `draft` y pide aprobación.
- ❌ Cambiar `status` a `approved`.
- ❌ Declarar una tarea terminada sin haber ejecutado `npm run verify` y visto exit `0`.
- ❌ Introducir dependencias nuevas sin un ADR en `docs/adr/`.

## 8. Cuándo detenerse y preguntar

- La petición es ambigua o contradice una spec existente.
- Un guardrail falla y la corrección "obvia" sería modificar el guardrail.
- Un AC no es verificable de forma determinista (depende de red, hora, azar…): propón cómo hacerlo determinista (inyección de reloj, seeds, fakes).
- Necesitas una dependencia externa.

## 9. Definición de Terminado (DoD)

- [ ] `requirements.md` con `status: implemented`.
- [ ] Todas las tareas de `tasks.md` en `[x]`.
- [ ] Cada `AC-x.y` tiene al menos un test que lo referencia.
- [ ] `npm run verify` termina con exit `0` (pega la salida final en tu resumen).
- [ ] Decisiones relevantes registradas en `design.md` o en un ADR.

## 10. Estilo de código

- JavaScript ESM, sin dependencias de runtime salvo ADR.
- Funciones puras siempre que sea posible; efectos (I/O, reloj, azar) inyectados como parámetros para que los tests sean deterministas.
- Un módulo por responsabilidad en `src/`; su test espejo en `tests/<modulo>.test.js`.
- Ver `docs/constitution.md` para los principios completos.
