// Guardrail 4: una spec "implemented" no puede tener tareas pendientes.
import { loadConfig, loadSpecs, runStandalone } from './lib.mjs';

export function checkTaskCompletion() {
  const errors = [];
  for (const spec of loadSpecs(loadConfig())) {
    if (spec.status !== 'implemented') continue;
    for (const t of spec.taskItems.filter((t) => !t.done)) {
      errors.push(`${spec.path}/tasks.md: status implemented pero la tarea "${t.text.slice(0, 50)}" está pendiente`);
    }
  }
  return { name: 'task-completion', errors };
}

runStandalone(import.meta.url, checkTaskCompletion);
