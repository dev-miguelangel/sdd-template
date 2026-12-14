/**
 * Convierte un texto en un slug apto para URL.
 * Spec: specs/001-slugify
 *
 * @param {string} input
 * @param {{ maxLength?: number }} [options]
 * @returns {string}
 */
export function slugify(input, options = {}) {
  if (typeof input !== 'string') {
    throw new TypeError(`slugify: se esperaba string, se recibió ${input === null ? 'null' : typeof input}`);
  }

  const { maxLength } = options;
  if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength < 1)) {
    throw new RangeError('slugify: maxLength debe ser un entero >= 1');
  }

  let slug = input
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (maxLength !== undefined && slug.length > maxLength) {
    slug = slug.slice(0, maxLength).replace(/-+$/, '');
  }

  return slug;
}
