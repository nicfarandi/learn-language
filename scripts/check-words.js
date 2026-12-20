#!/usr/bin/env node
/* global __dirname */
// Lists words in the given unit files or drafts that the course already teaches elsewhere, or that two of
// the given files both teach (same French, ignoring case). Usage: node scripts/check-words.js content/fr/drafts/u04-l5.json content/fr/u36.json
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'content', 'fr');
const key = (s) => s.trim().toLowerCase();
const targets = process.argv.slice(2).map((f) => path.resolve(f));
const known = new Map();
for (const f of fs.readdirSync(dir).filter((f) => /^u\d{2,3}\.json$/.test(f))) {
  const full = path.join(dir, f);
  if (targets.includes(full)) continue;
  for (const l of JSON.parse(fs.readFileSync(full, 'utf8')).lessons) {
    for (const w of l.words) if (!known.has(key(w.fr))) known.set(key(w.fr), w.id);
  }
}
let found = 0;
for (const t of targets) {
  const data = JSON.parse(fs.readFileSync(t, 'utf8'));
  for (const l of data.lessons ?? [data]) {
    for (const w of l.words) {
      if (known.has(key(w.fr))) { console.log(`${w.id} "${w.fr}" already taught as ${known.get(key(w.fr))}`); found++; }
      else known.set(key(w.fr), w.id); // so two of the given files can't teach the same word either
    }
  }
}
console.log(found ? `${found} repeated word(s)` : 'No repeated words');
