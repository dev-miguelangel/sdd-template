#!/usr/bin/env node
// Hook PreToolUse (Claude Code): impide que el agente modifique los guardrails
// para "hacer pasar" la verificación. Exit 2 = bloquear y devolver el motivo al agente.
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const PROTECTED = [
  /^sdd\.config\.json$/,
  /^scripts\/verify\.mjs$/,
  /^scripts\/run-coverage\.mjs$/,
  /^scripts\/guardrails\//,
  /^scripts\/hooks\//,
  /^\.claude\/settings\.json$/,
  /^\.githooks\//,
  /^\.github\/workflows\//,
];

let input = {};
try {
  input = JSON.parse(readFileSync(0, 'utf8') || '{}');
} catch {
  process.exit(0);
}

const block = (what) => {
  console.error(
    `BLOQUEADO por guardrail SDD: "${what}" es infraestructura de verificación protegida.\n` +
      'No modifiques guardrails, umbrales ni hooks para conseguir verde. ' +
      'Corrige la spec, los tests o el código; si crees que el guardrail es incorrecto, detente y pregunta al humano.',
  );
  process.exit(2);
};

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const ti = input.tool_input ?? {};

// Comandos de shell que escriben sobre rutas protegidas (sed -i, >, tee, rm, mv, cp...).
if (typeof ti.command === 'string') {
  const cmd = ti.command;
  const writes = /(\bsed\s+-i|\bperl\s+-p?i|(?<![0-9&])>(?!&|\s*\/dev\/null)|\btee\b|\brm\b|\bmv\b|\bcp\b|\btruncate\b|\bchmod\b|writeFile)/.test(cmd);
  const hit = ['sdd.config.json', 'scripts/verify.mjs', 'scripts/run-coverage.mjs', 'scripts/guardrails', 'scripts/hooks', '.claude/settings.json', '.githooks', '.github/workflows']
    .find((p) => cmd.includes(p));
  if (writes && hit) block(hit);
  process.exit(0);
}

const target = ti.file_path ?? ti.notebook_path ?? ti.path;
if (!target) process.exit(0);

const relPath = relative(root, resolve(root, target)).split('\\').join('/');
if (PROTECTED.some((re) => re.test(relPath))) block(relPath);
process.exit(0);
