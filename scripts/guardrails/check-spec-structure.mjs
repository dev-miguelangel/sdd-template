// Guardrail 1: estructura y formato de las specs.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig, loadSpecs, SPEC_DIR_RE, REQ_HEADING_RE, runStandalone } from './lib.mjs';

export function checkSpecStructure() {
  const config = loadConfig();
  const errors = [];

  for (const spec of loadSpecs(config)) {
    const where = spec.path;

    const dirMatch = spec.name.match(SPEC_DIR_RE);
    if (!dirMatch) errors.push(`${where}: el nombre debe seguir NNN-slug-en-kebab-case`);

    for (const f of config.requiredSpecFiles) {
      if (!existsSync(join(spec.dir, f))) errors.push(`${where}: falta ${f}`);
    }
    if (!spec.requirements) continue;

    if (!spec.fm) {
      errors.push(`${where}/requirements.md: falta front-matter (--- id/title/status ---)`);
      continue;
    }
    for (const key of ['id', 'title', 'status']) {
      if (!spec.fm[key]) errors.push(`${where}/requirements.md: front-matter sin "${key}"`);
    }
    if (spec.status && !config.validStatuses.includes(spec.status)) {
      errors.push(`${where}/requirements.md: status "${spec.status}" inválido (${config.validStatuses.join('|')})`);
    }
    if (dirMatch && spec.fm.id && spec.fm.id !== dirMatch[1]) {
      errors.push(`${where}/requirements.md: id "${spec.fm.id}" no coincide con el prefijo de la carpeta "${dirMatch[1]}"`);
    }

    // IDs duplicados
    const seen = new Set();
    for (const ac of spec.acs) {
      if (seen.has(ac)) errors.push(`${where}/requirements.md: ${ac} duplicado`);
      seen.add(ac);
    }
    const reqs = [...spec.requirements.matchAll(REQ_HEADING_RE)].map((m) => m[1]);
    const reqSet = new Set();
    for (const r of reqs) {
      if (reqSet.has(r)) errors.push(`${where}/requirements.md: ${r} duplicado`);
      reqSet.add(r);
    }

    // Cada AC pertenece a un REQ existente y está en formato Given/When/Then
    for (const line of spec.requirements.split(/\r?\n/)) {
      const m = line.match(/\*\*(AC-(\d+)\.\d+)\*\*/);
      if (!m) continue;
      if (!reqSet.has(`REQ-${m[2]}`)) errors.push(`${where}: ${m[1]} no tiene un REQ-${m[2]} padre`);
      if (!/\bGiven\b/.test(line) || !/\bWhen\b/.test(line) || !/\bThen\b/.test(line)) {
        errors.push(`${where}: ${m[1]} debe tener formato Given/When/Then en una línea`);
      }
    }

    if (spec.status !== 'draft' && spec.status !== 'deprecated') {
      if (spec.acs.length === 0) errors.push(`${where}: una spec ${spec.status} necesita al menos un AC`);
      for (const f of config.requiredSpecFiles) {
        const txt = spec.read(f);
        if (txt && /\{\{[A-Z_]+\}\}/.test(txt)) errors.push(`${where}/${f}: quedan placeholders {{...}} de la plantilla`);
      }
    }
  }

  return { name: 'spec-structure', errors };
}

runStandalone(import.meta.url, checkSpecStructure);
