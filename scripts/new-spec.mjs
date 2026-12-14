#!/usr/bin/env node
// Crea specs/NNN-<slug>/ a partir de specs/_templates.
//   npm run spec:new -- user-login "Inicio de sesión"
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig, ROOT } from './guardrails/lib.mjs';

const [slug, ...titleParts] = process.argv.slice(2);
if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error('Uso: npm run spec:new -- <slug-en-kebab-case> ["Título opcional"]');
  process.exit(1);
}

const { specsDir, requiredSpecFiles } = loadConfig();
const root = join(ROOT, specsDir);
const next =
  readdirSync(root)
    .map((n) => n.match(/^(\d{3})-/)?.[1])
    .filter(Boolean)
    .map(Number)
    .reduce((a, b) => Math.max(a, b), 0) + 1;
const id = String(next).padStart(3, '0');
const title = titleParts.join(' ') || slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const dir = join(root, `${id}-${slug}`);

if (existsSync(dir)) {
  console.error(`Ya existe ${dir}`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });

const date = new Date().toISOString().slice(0, 10);
for (const f of requiredSpecFiles) {
  const tpl = readFileSync(join(root, '_templates', f), 'utf8');
  writeFileSync(join(dir, f), tpl.replaceAll('{{ID}}', id).replaceAll('{{TITLE}}', title).replaceAll('{{DATE}}', date));
}

console.log(`✔ Creada ${specsDir}/${id}-${slug}/ (status: draft)`);
console.log('  Siguiente paso: skill sdd-specify → completar requirements.md');
