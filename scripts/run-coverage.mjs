// Ejecuta los tests con cobertura y exige los umbrales de sdd.config.json
// POR ARCHIVO (no solo en el agregado, donde un módulo mal cubierto se diluiría).
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, rel, ROOT } from './guardrails/lib.mjs';

const LCOV = join(ROOT, 'coverage', 'lcov.info');

function pct(hit, found) {
  return found === 0 ? 100 : (hit / found) * 100;
}

/** Parsea lcov.info → [{ file, lines, branches, functions }] en % */
function parseLcov(text) {
  const out = [];
  for (const block of text.split('end_of_record')) {
    const sf = block.match(/^SF:(.+)$/m);
    if (!sf) continue;
    const n = (k) => Number(block.match(new RegExp(`^${k}:(\\d+)$`, 'm'))?.[1] ?? 0);
    out.push({
      file: rel(resolve(ROOT, sf[1].trim())),
      lines: pct(n('LH'), n('LF')),
      branches: pct(n('BRH'), n('BRF')),
      functions: pct(n('FNH'), n('FNF')),
    });
  }
  return out.sort((a, b) => a.file.localeCompare(b.file));
}

export function runCoverage({ stdio = 'inherit' } = {}) {
  const { coverage, srcDir, testsDir } = loadConfig();
  mkdirSync(join(ROOT, 'coverage'), { recursive: true });
  const args = [
    '--test',
    '--experimental-test-coverage',
    `--test-coverage-include=${srcDir}/**`,
    '--test-reporter=spec',
    '--test-reporter-destination=stdout',
    '--test-reporter=lcov',
    `--test-reporter-destination=${LCOV}`,
    `${testsDir}/**/*.test.js`,
    `${testsDir}/**/*.test.mjs`,
  ];
  const res = spawnSync(process.execPath, args, {
    cwd: ROOT,
    stdio: stdio === 'inherit' ? 'inherit' : 'pipe',
    encoding: 'utf8',
    env: { ...process.env, TZ: 'UTC', LANG: 'C' },
  });
  if (res.status !== 0) return { status: res.status ?? 1, output: `${res.stdout ?? ''}${res.stderr ?? ''}` };

  const failures = [];
  for (const f of parseLcov(readFileSync(LCOV, 'utf8'))) {
    for (const metric of ['lines', 'branches', 'functions']) {
      if (f[metric] < coverage[metric]) {
        failures.push(`${f.file}: ${metric} ${f[metric].toFixed(2)}% < ${coverage[metric]}%`);
      }
    }
  }
  const summary = failures.length
    ? `\n✘ Cobertura por archivo por debajo del umbral:\n${failures.map((x) => `    - ${x}`).join('\n')}\n`
    : '';
  if (summary && stdio === 'inherit') process.stdout.write(summary);
  return { status: failures.length ? 1 : 0, output: `${res.stdout ?? ''}${res.stderr ?? ''}${summary}` };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runCoverage().status);
}
