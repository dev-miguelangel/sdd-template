// Guardrail 3: patrones prohibidos en código y tests.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig, walk, rel, ROOT, runStandalone } from './lib.mjs';

const CODE_EXT = /\.(m?js|cjs|ts|tsx|jsx)$/;

function scan(files, rules, errors) {
  const compiled = rules.map((r) => ({ ...r, re: new RegExp(r.pattern, r.flags ?? '') }));
  for (const file of files) {
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const r of compiled) {
        if (r.re.test(line)) errors.push(`${rel(file)}:${i + 1}: ${r.message}`);
      }
    });
  }
}

export function checkForbiddenPatterns() {
  const config = loadConfig();
  const errors = [];
  const testRe = new RegExp(config.testFilePattern);

  const srcFiles = walk(join(ROOT, config.srcDir)).filter((f) => CODE_EXT.test(f));
  const testFiles = walk(join(ROOT, config.testsDir)).filter((f) => testRe.test(f));

  scan(srcFiles, config.forbiddenPatterns.src ?? [], errors);
  scan(testFiles, config.forbiddenPatterns.tests ?? [], errors);

  return { name: 'forbidden-patterns', errors };
}

runStandalone(import.meta.url, checkForbiddenPatterns);
