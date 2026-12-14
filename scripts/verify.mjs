#!/usr/bin/env node
// Gate determinista de SDD. Única fuente de verdad sobre "terminado".
//
//   node scripts/verify.mjs                  → guardrails + tests + cobertura
//   node scripts/verify.mjs --only-guardrails → solo checks estáticos
//
// Exit 0 = todo en verde. Cualquier otro código = NO está terminado.
import { checkSpecStructure } from './guardrails/check-spec-structure.mjs';
import { checkTraceability } from './guardrails/check-traceability.mjs';
import { checkForbiddenPatterns } from './guardrails/check-forbidden-patterns.mjs';
import { checkTaskCompletion } from './guardrails/check-task-completion.mjs';
import { checkSrcHasTests } from './guardrails/check-src-has-tests.mjs';
import { report } from './guardrails/lib.mjs';
import { runCoverage } from './run-coverage.mjs';

const onlyGuardrails = process.argv.includes('--only-guardrails');
const quiet = process.argv.includes('--quiet');

const guardrails = [checkSpecStructure, checkTraceability, checkForbiddenPatterns, checkTaskCompletion, checkSrcHasTests];

console.log('\n▶ SDD verify — guardrails');
let failed = 0;
for (const check of guardrails) {
  const { name, errors } = check();
  report(name, errors);
  if (errors.length) failed++;
}

if (failed) {
  console.log(`\n✘ VERIFY FAILED: ${failed} guardrail(s) en rojo. Corrige el código/spec, no el guardrail.\n`);
  process.exit(1);
}

if (!onlyGuardrails) {
  console.log('\n▶ SDD verify — tests + cobertura');
  const res = runCoverage({ stdio: quiet ? 'pipe' : 'inherit' });
  if (res.status !== 0) {
    if (quiet) process.stdout.write(res.output);
    console.log('\n✘ VERIFY FAILED: tests o umbrales de cobertura en rojo.\n');
    process.exit(1);
  }
  console.log('  ✔ tests + coverage');
}

console.log(`\n✔ VERIFY PASSED${onlyGuardrails ? ' (solo guardrails)' : ''}\n`);
