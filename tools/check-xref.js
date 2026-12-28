#!/usr/bin/env node
/* Validate every registered cross-link against actual app IDs.
 * Run: node tools/check-xref.js
 * Static check only; does not establish browser rendering or clinical validity.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const xref = read('xref.js');
const files = {
  preop: read('preop/index.html'),
  proc: read('procedures/index.html'),
  peds: read('peds/index.html'),
  ob: read('ob/index.html'),
};
function literal(name){
  const m = xref.match(new RegExp('\\bvar\\s+' + name + '\\s*=\\s*(\\[[\\s\\S]*?\\n?\\s*\\]);'));
  if (!m) throw new Error('Missing or malformed registry: ' + name);
  const result = vm.runInNewContext('(' + m[1] + ')', Object.create(null), {timeout: 1000});
  if (!Array.isArray(result) || result.length === 0) throw new Error('Empty registry: ' + name);
  return result;
}
function matchedIds(text, re){
  return new Set(Array.from(text.matchAll(re), m => m[1]));
}
const ids = {
  preop: matchedIds(files.preop, /\bregisterStep\(\s*['"]([^'"]+)['"]/g),
  proc: matchedIds(files.proc, /(?:^|\n)\s*['"]?id['"]?:\s*['"]([^'"]+)['"]/g),
  peds: matchedIds(files.peds, /\bregisterStep\(\s*['"]([^'"]+)['"]/g),
};
const obSections = files.ob.match(/\bconst\s+sections\s*=\s*(\[[\s\S]*?\]);/);
if (!obSections) throw new Error('Missing OB section registry');
ids.ob = new Set(JSON.parse(obSections[1]).map(s => s.id));
for(const [app,set] of Object.entries(ids)) if (!set.size) throw new Error('No IDs found for ' + app);
const problems = [];
let checked = 0;
function check(app, anchor, topic){
  checked++;
  if (typeof anchor !== 'string' || !ids[app].has(anchor)) problems.push({app, anchor, topic});
}
const rows = literal('REG');
for(const r of rows){
  if (!r || typeof r.t !== 'string') throw new Error('Malformed REG row');
  const apps = Object.keys(r).filter(k=>k !== 't');
  if (apps.length < 2 || apps.some(a=>!Object.hasOwn(ids,a))) throw new Error('Malformed REG row: ' + r.t);
  for(const a of apps) check(a,r[a],r.t);
}
for(const id of literal('PEDS_CARDS')) check('proc',id,'PEDS_CARDS');
console.log('ORacle xref check — ' + checked + ' anchors in ' + rows.length + ' topic rows across preop / proc / peds / ob');
if (problems.length){
  for(const p of problems) console.error('[' + p.app + '] "' + p.anchor + '" — ' + p.topic);
  process.exitCode = 1;
} else console.log('✓ All registered cross-link targets exist. Browser checks still required.');
