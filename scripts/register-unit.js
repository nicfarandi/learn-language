#!/usr/bin/env node
/* global __dirname */
// Registers unit files in content/fr/index.ts (import + entry in UNITS), in course order. Units already
// registered are skipped; new ones go at the end, so register units in course order. Usage: node scripts/register-unit.js 36 37 38
const fs = require('fs');
const path = require('path');

const file = path.join(__dirname, '..', 'content', 'fr', 'index.ts');
let src = fs.readFileSync(file, 'utf8');
for (const arg of process.argv.slice(2).map(Number).sort((a, b) => a - b)) {
  const id = `u${String(arg).padStart(2, '0')}`;
  if (!fs.existsSync(path.join(__dirname, '..', 'content', 'fr', `${id}.json`))) throw new Error(`${id}.json not found`);
  if (new RegExp(`import ${id} from`).test(src)) { console.log(`${id} already registered`); continue; }
  const imports = [...src.matchAll(/^import u\d+ from '\.\/u\d+\.json';$/gm)];
  const last = imports[imports.length - 1];
  const at = last.index + last[0].length;
  src = `${src.slice(0, at)}\nimport ${id} from './${id}.json';${src.slice(at)}`;
  const before = src;
  src = src.replace(/(export const UNITS: readonly Unit\[\] = \[[^\]]*?)(\] as Unit\[\];)/, (_, list, end) => `${list}, ${id}${end}`);
  if (src === before) throw new Error('Could not find the UNITS list in index.ts; add the unit by hand');
  console.log(`Registered ${id}`);
}
fs.writeFileSync(file, src);
