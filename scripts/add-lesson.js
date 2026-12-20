#!/usr/bin/env node
/* global __dirname */
// Appends a drafted lesson (content/fr/drafts/uNN-lK.json, one Lesson object) to its unit file, then deletes
// the draft. Usage: node scripts/add-lesson.js content/fr/drafts/u04-l5.json
const fs = require('fs');
const path = require('path');

const draft = process.argv[2];
if (!draft) throw new Error('Usage: node scripts/add-lesson.js <draft.json>');
const lesson = JSON.parse(fs.readFileSync(draft, 'utf8'));
const m = /^(u\d{2,3})-l(\d)$/.exec(lesson.id ?? '');
if (!m) throw new Error(`Lesson id "${lesson.id}" should look like u04-l5`);
const unitFile = path.join(__dirname, '..', 'content', 'fr', `${m[1]}.json`);
const unit = JSON.parse(fs.readFileSync(unitFile, 'utf8'));
if (unit.lessons.some((l) => l.id === lesson.id)) throw new Error(`${lesson.id} is already in ${m[1]}.json`);
if (Number(m[2]) !== unit.lessons.length + 1) throw new Error(`${lesson.id} should be lesson ${unit.lessons.length + 1}`);
unit.lessons.push(lesson);
fs.writeFileSync(unitFile, JSON.stringify(unit, null, 2) + '\n');
fs.unlinkSync(draft);
console.log(`Added ${lesson.id} (${lesson.words.length} words) to ${m[1]}.json`);
