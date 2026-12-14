#!/usr/bin/env node
// Hook Stop (Claude Code): antes de que el agente dé el turno por terminado,
// ejecuta `verify`. Si falla, devuelve exit 2 para que el agente siga corrigiendo.
// Si ya se reintentó una vez (stop_hook_active), deja parar para evitar bucles
// y el agente debe informar del fallo al humano.
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  /* sin input */
}
if (input.stop_hook_active) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const res = spawnSync(process.execPath, [join(root, 'scripts', 'verify.mjs'), '--quiet'], {
  cwd: root,
  encoding: 'utf8',
});

if (res.status === 0) process.exit(0);

const out = `${res.stdout ?? ''}${res.stderr ?? ''}`.split('\n').slice(-60).join('\n');
console.error(
  'npm run verify está en ROJO. No declares la tarea terminada.\n' +
    'Corrige el código/tests/spec (nunca los guardrails) y vuelve a ejecutar `npm run verify`.\n\n' +
    out,
);
process.exit(2);
