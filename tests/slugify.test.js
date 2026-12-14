// Spec: specs/001-slugify/requirements.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { slugify } from '../src/slugify.js';

test('AC-1.1: convierte a minúsculas y separa palabras con guion', () => {
  assert.equal(slugify('Hola Mundo'), 'hola-mundo');
});

test('AC-1.2: colapsa espacios múltiples, tabs y guiones bajos en un solo guion', () => {
  assert.equal(slugify('hola    mundo'), 'hola-mundo');
  assert.equal(slugify('hola\t\tmundo'), 'hola-mundo');
  assert.equal(slugify('hola__mundo--feliz'), 'hola-mundo-feliz');
});

test('AC-1.3: no deja guiones al inicio ni al final', () => {
  assert.equal(slugify('  hola mundo  '), 'hola-mundo');
  assert.equal(slugify('--hola--'), 'hola');
});

test('AC-2.1: elimina diacríticos', () => {
  assert.equal(slugify('Canción Ñandú'), 'cancion-nandu');
});

test('AC-2.2: descarta símbolos no alfanuméricos', () => {
  assert.equal(slugify('¡Precio: 100€ (oferta)!'), 'precio-100-oferta');
});

test('AC-3.1: lanza TypeError con entradas que no son string', () => {
  for (const bad of [null, undefined, 42, {}, []]) {
    assert.throws(() => slugify(bad), TypeError);
  }
});

test('AC-3.2: devuelve string vacío para vacío o solo símbolos', () => {
  assert.equal(slugify(''), '');
  assert.equal(slugify('!!! ??? ***'), '');
});

test('AC-4.1: trunca a maxLength sin dejar guion final', () => {
  assert.equal(slugify('uno dos tres', { maxLength: 7 }), 'uno-dos');
  assert.equal(slugify('uno dos tres', { maxLength: 8 }), 'uno-dos');
  assert.equal(slugify('uno', { maxLength: 10 }), 'uno');
});

test('AC-4.2: lanza RangeError con maxLength inválido', () => {
  for (const bad of [0, -1, 1.5, '5', NaN]) {
    assert.throws(() => slugify('hola', { maxLength: bad }), RangeError);
  }
});
