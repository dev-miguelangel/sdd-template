// Utilidades compartidas por los guardrails. Sin dependencias externas.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

export function loadConfig() {
  return JSON.parse(readFileSync(join(ROOT, 'sdd.config.json'), 'utf8'));
}

export function rel(p) {
  return relative(ROOT, p).split('\\').join('/');
}

/** Lista recursiva de archivos ordenada (orden estable = salida determinista). */
export function walk(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    if (name === 'node_modules' || name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

/** Parsea un front-matter YAML plano (clave: valor). */
export function parseFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return null;
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return data;
}

export const SPEC_DIR_RE = /^(\d{3})-[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const AC_DEF_RE = /\*\*(AC-\d+\.\d+)\*\*/g;
export const AC_REF_RE = /\bAC-\d+\.\d+\b/g;
export const REQ_HEADING_RE = /^#{2,4}\s+(REQ-\d+)\b/gm;
export const TASK_RE = /^\s*-\s\[( |x|X)\]\s+(.*)$/gm;

/** Devuelve las specs (carpetas) con sus archivos y metadatos parseados. */
export function loadSpecs(config = loadConfig()) {
  const specsRoot = join(ROOT, config.specsDir);
  if (!existsSync(specsRoot)) return [];
  return readdirSync(specsRoot)
    .sort()
    .filter((n) => !n.startsWith('_') && !n.startsWith('.') && statSync(join(specsRoot, n)).isDirectory())
    .map((name) => {
      const dir = join(specsRoot, name);
      const read = (f) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), 'utf8') : null);
      const requirements = read('requirements.md');
      const tasks = read('tasks.md');
      const fm = requirements ? parseFrontMatter(requirements) : null;
      const acs = requirements ? [...requirements.matchAll(AC_DEF_RE)].map((m) => m[1]) : [];
      const taskItems = tasks
        ? [...tasks.matchAll(TASK_RE)].map((m) => ({ done: m[1] !== ' ', text: m[2], acs: m[2].match(AC_REF_RE) ?? [] }))
        : [];
      return { name, dir, path: `${config.specsDir}/${name}`, requirements, tasks, fm, status: fm?.status, acs, taskItems, read };
    });
}

/** Ejecuta un guardrail de forma standalone si el módulo es el entrypoint. */
export function runStandalone(metaUrl, check) {
  if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(metaUrl)) {
    const { name, errors } = check();
    report(name, errors);
    process.exit(errors.length ? 1 : 0);
  }
}

export function report(name, errors) {
  if (errors.length === 0) {
    console.log(`  ✔ ${name}`);
  } else {
    console.log(`  ✘ ${name} (${errors.length})`);
    for (const e of errors) console.log(`      - ${e}`);
  }
}
