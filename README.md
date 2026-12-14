# sdd-template

[![verify](https://github.com/dev-miguelangel/sdd-template/actions/workflows/verify.yml/badge.svg)](https://github.com/dev-miguelangel/sdd-template/actions/workflows/verify.yml)
![Node.js ≥ 22](https://img.shields.io/badge/node-%E2%89%A5%2022-339933?logo=node.js&logoColor=white)
![Sin dependencias](https://img.shields.io/badge/dependencias-0-brightgreen)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-blue)](LICENSE)

Plantilla para trabajar con agentes de IA usando **Spec-Driven Development (SDD)** y **verificación determinista** (TDD + Guardrails). Sin dependencias: solo Node.js ≥ 22.

```
Petición ─▶ requirements.md ─▶ design.md ─▶ tasks.md ─▶ test RED ─▶ código GREEN ─▶ npm run verify ✔
           (sdd-specify)      (sdd-design)  (sdd-tasks)   └──────── sdd-implement ───────┘   (sdd-verify)
                 ▲ humano aprueba
```

## Usar esta plantilla

Pulsa **Use this template → Create a new repository** en GitHub, o desde la terminal:

```bash
gh repo create mi-proyecto --template dev-miguelangel/sdd-template --private --clone
cd mi-proyecto
```

## Inicio rápido

```bash
npm run verify                              # comprueba que la plantilla está en verde
npm run setup:githooks                      # (opcional, en un repo git) verify en cada commit
npm run spec:new -- user-login "Inicio de sesión"
```

Después pide al agente: *"usa la skill sdd-specify para la spec 002-user-login"*.

## Qué incluye

| Ruta | Propósito |
|---|---|
| `AGENTS.md` | Contrato para cualquier agente: flujo, comandos, prohibiciones, DoD |
| `CLAUDE.md` | Importa `AGENTS.md` para Claude Code |
| `.claude/skills/sdd-*` | Una skill por fase: specify, design, tasks, implement, verify |
| `.claude/settings.json` | Hooks: bloquea edición de guardrails y ejecuta `verify` antes de que el agente termine |
| `specs/_templates/` | Plantillas EARS + Given/When/Then |
| `specs/001-slugify/` | Ejemplo completo y en verde |
| `scripts/verify.mjs` | Gate determinista (guardrails → tests → cobertura) |
| `scripts/guardrails/` | Checks: estructura de spec, trazabilidad AC↔test↔tarea, patrones prohibidos, tareas completas |
| `sdd.config.json` | Umbrales de cobertura y patrones prohibidos |
| `docs/constitution.md` | Principios del proyecto |
| `docs/adr/` | Registro de decisiones |
| `.githooks/pre-commit` · `.github/workflows/verify.yml` | El mismo gate en local y en CI |

## Capas de verificación

1. **Agente** — skills que imponen el orden de fases y TDD.
2. **Hooks del agente** — `PreToolUse` impide tocar guardrails; `Stop` no deja terminar con `verify` en rojo.
3. **Git** — `pre-commit` ejecuta `verify`.
4. **CI** — GitHub Actions ejecuta `verify` en cada PR.

Las cuatro llaman al mismo comando, así que el resultado es idéntico en todas.

## Adaptar a otro stack

Los guardrails de spec y trazabilidad son agnósticos del lenguaje. Para Python, Go, etc.:
- cambia `srcDir`, `testsDir` y `testFilePattern` en `sdd.config.json`;
- sustituye `scripts/run-coverage.mjs` por tu runner (`pytest --cov --cov-fail-under=90`, `go test -cover`…);
- conserva la convención: el archivo de test declara `Spec: specs/NNN-slug` y los tests nombran el `AC-x.y`.

## Licencia

[MIT](LICENSE) © 2026 Miguel Angel Gonzalez Jaimen
