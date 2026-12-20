#!/usr/bin/env node
/* global __dirname */
// Prints the French of a unit compactly, for review: words, note examples, sentences, gaps, readings, visuals.
// Usage: node scripts/show-unit.js 36 [lesson number]   or   node scripts/show-unit.js content/fr/drafts/u04-l5.json
const fs = require('fs');
const path = require('path');

const arg = String(process.argv[2] ?? '');
const only = process.argv[3];
const file = arg.endsWith('.json') ? arg : path.join(__dirname, '..', 'content', 'fr', `u${arg.padStart(2, '0')}.json`);
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
// A draft is a single lesson; wrap it so it prints like a unit.
const unit = data.lessons ? data : { id: data.id, title: '(draft lesson)', lessons: [data] };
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
