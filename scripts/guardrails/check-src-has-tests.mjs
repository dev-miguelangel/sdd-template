// Guardrail 5: todo módulo de src/ debe ser importado por al menos un test.
// (node:test solo mide cobertura de los módulos cargados; un módulo sin test escaparía al umbral).
import { readFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { loadConfig, walk, rel, ROOT, runStandalone } from './lib.mjs';

const CODE_EXT = /\.(m?js|cjs|ts|tsx|jsx)$/;
const IMPORT_RE = /(?:from\s+|import\s*\(\s*|require\s*\(\s*)['"]([^'"]+)['"]/g;

export function checkSrcHasTests() {
  const config = loadConfig();
  const errors = [];
  const testRe = new RegExp(config.testFilePattern);
  const testFiles = walk(join(ROOT, config.testsDir)).filter((f) => testRe.test(f));

  const imported = new Set();
  for (const file of testFiles) {
    for (const m of readFileSync(file, 'utf8').matchAll(IMPORT_RE)) {
      if (m[1].startsWith('.')) imported.add(rel(join(file, '..', m[1])));
    }
  }

  for (const file of walk(join(ROOT, config.srcDir)).filter((f) => CODE_EXT.test(f))) {
    const r = rel(file);
    const noExt = r.replace(CODE_EXT, '');
    if (basename(noExt) === 'index' && imported.has(noExt.replace(/\/index$/, ''))) continue;
    if (!imported.has(r) && !imported.has(noExt)) {
      errors.push(`${r}: ningún test lo importa (sin test no hay cobertura medible)`);
    }
  }
  return { name: 'src-has-tests', errors };
}

runStandalone(import.meta.url, checkSrcHasTests);
