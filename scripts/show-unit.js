#!/usr/bin/env node
/* global __dirname */
// Prints the French of a unit compactly, for review: words, note examples, sentences, gaps, readings, visuals.
// Usage: node scripts/show-unit.js 36 [lesson number]
const fs = require('fs');
const path = require('path');

const n = String(process.argv[2] ?? '').padStart(2, '0');
const only = process.argv[3];
const unit = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'content', 'fr', `u${n}.json`), 'utf8'));
console.log(`# ${unit.id} ${unit.title}`);
for (const l of unit.lessons) {
  if (only && !l.id.endsWith(`-l${only}`)) continue;
  console.log(`\n## ${l.id} ${l.title}`);
  console.log('W: ' + l.words.map((w) => `${w.fr}=${w.en}`).join(' | '));
  for (const note of l.notes) console.log(`N ${note.title}: ${note.examples.map((e) => e.fr).join(' / ')}`);
  for (const s of l.sentences) console.log(`S ${s.fr}`);
  for (const g of l.gaps) console.log(`G ${g.prompt.replace('___', `[${g.answer}]`)}  (${g.options.join(', ')})`);
  for (const v of l.visuals ?? []) {
    const body = v.kind === 'table' ? [v.head, ...v.rows].map((r) => r.join(' ; ')).join(' // ')
      : v.kind === 'timeline' ? v.points.map((p) => `${p.label}: ${p.fr}`).join(' → ')
      : v.kind === 'scale' ? `${v.from} … ${v.to}: ` + v.items.map((i) => i.fr).join(' < ')
      : v.items.map((i) => `${i.label} ${i.value}`).join(', ');
    console.log(`V[${v.kind}] ${v.title}: ${body}`);
  }
  for (const r of l.readings ?? []) {
    console.log(`R[${r.kind}] ${r.title} (${r.source})`);
    for (const line of r.lines) console.log(`  ${line.who ? line.who + ': ' : ''}${line.fr}`);
  }
}
