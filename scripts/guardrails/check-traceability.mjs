// Guardrail 2: trazabilidad spec ↔ tareas ↔ tests.
//
// Convención: cada archivo de test declara la(s) spec(s) que verifica con una línea
//   // Spec: specs/NNN-slug
// y referencia los criterios por ID (AC-x.y) en nombres de test o comentarios.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig, loadSpecs, walk, rel, ROOT, AC_REF_RE, runStandalone } from './lib.mjs';

const SPEC_DECL_RE = /Spec:\s*(?:\.\.\/)*specs\/([\w-]+)/g;

export function checkTraceability() {
  const config = loadConfig();
  const errors = [];
  const specs = loadSpecs(config);
  const byName = new Map(specs.map((s) => [s.name, s]));
  const testRe = new RegExp(config.testFilePattern);

  /** spec.name -> Set de ACs cubiertos por tests */
  const covered = new Map(specs.map((s) => [s.name, new Set()]));

  for (const file of walk(join(ROOT, config.testsDir)).filter((f) => testRe.test(f))) {
    const src = readFileSync(file, 'utf8');
    const declared = [...src.matchAll(SPEC_DECL_RE)].map((m) => m[1]);
    const refs = [...new Set(src.match(AC_REF_RE) ?? [])];

    if (declared.length === 0) {
      errors.push(`${rel(file)}: no declara qué spec verifica (añade "// Spec: specs/NNN-slug")`);
      continue;
    }
    const declaredSpecs = [];
    for (const name of declared) {
      const spec = byName.get(name);
      if (!spec) errors.push(`${rel(file)}: declara specs/${name}, que no existe`);
      else if (spec.status === 'draft') errors.push(`${rel(file)}: specs/${name} está en draft; no se escriben tests ni código hasta que esté approved`);
      else declaredSpecs.push(spec);
    }
    if (refs.length === 0) errors.push(`${rel(file)}: ningún test referencia un AC-x.y`);

    for (const ac of refs) {
      const owners = declaredSpecs.filter((s) => s.acs.includes(ac));
      if (owners.length === 0 && declaredSpecs.length) {
        errors.push(`${rel(file)}: referencia ${ac}, que no existe en ${declaredSpecs.map((s) => s.path).join(', ')}`);
      }
      for (const s of owners) covered.get(s.name).add(ac);
    }
  }

  for (const spec of specs) {
    if (!config.traceabilityStatuses.includes(spec.status)) continue;

    // Cada AC tiene al menos un test
    for (const ac of spec.acs) {
      if (!covered.get(spec.name).has(ac)) errors.push(`${spec.path}: ${ac} no tiene ningún test que lo verifique`);
    }

    // Cada tarea referencia ACs existentes, y cada AC está en alguna tarea
    if (spec.taskItems.length === 0) errors.push(`${spec.path}/tasks.md: no hay tareas`);
    const inTasks = new Set();
    for (const t of spec.taskItems) {
      if (t.acs.length === 0) errors.push(`${spec.path}/tasks.md: la tarea "${t.text.slice(0, 50)}" no referencia ningún [AC-x.y]`);
      for (const ac of t.acs) {
        if (!spec.acs.includes(ac)) errors.push(`${spec.path}/tasks.md: referencia ${ac}, que no existe en requirements.md`);
        inTasks.add(ac);
      }
    }
    for (const ac of spec.acs) {
      if (!inTasks.has(ac)) errors.push(`${spec.path}: ${ac} no está planificado en ninguna tarea`);
    }
  }

  return { name: 'traceability', errors };
}

runStandalone(import.meta.url, checkTraceability);
