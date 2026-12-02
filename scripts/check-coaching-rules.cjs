'use strict';
// Read-only evidence check. Source accounting and engine release gates stay separate.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const registry = JSON.parse(fs.readFileSync(path.join(root, 'research/wildman-coaching/conditional-rules.json'), 'utf8'));
const sources = new Map();
for (const file of fs.readdirSync(root).filter(f => /^sources-\d+\.json$/.test(f))) {
  for (const source of JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))) sources.set(source.id, source);
}
const ids = new Set();
let anchors = 0;
function requireEvidence(ok, message) { if (!ok) throw new Error(message); }
for (const rule of registry.rules) {
  requireEvidence(typeof rule.id === 'string' && !ids.has(rule.id), 'Missing or duplicate rule ID');
  ids.add(rule.id);
  for (const field of ['classification', 'scope', 'decision', 'progressionTrigger', 'regressionTrigger', 'confidence']) {
    requireEvidence(typeof rule[field] === 'string' && rule[field].trim(), `${rule.id}: missing ${field}`);
  }
  for (const field of ['prerequisites', 'units', 'exceptions', 'evidence']) {
    requireEvidence(Array.isArray(rule[field]) && rule[field].length, `${rule.id}: missing ${field}`);
  }
  for (const anchor of rule.evidence) {
    const source = sources.get(anchor.sourceId);
    requireEvidence(source && anchor.sourceId !== 441, `${rule.id}: unknown or excluded source`);
    requireEvidence(anchor.url === source.url, `${rule.id}: source URL mismatch`);
    const hash = crypto.createHash('sha256').update(source.text).digest('hex');
    requireEvidence(anchor.sha256 === hash, `${rule.id}: transcript fingerprint mismatch`);
    requireEvidence(typeof anchor.quote === 'string' && anchor.quote.trim(), `${rule.id}: empty quote`);
    requireEvidence(Number.isInteger(anchor.offset) && anchor.offset >= 0, `${rule.id}: invalid offset`);
    requireEvidence(source.text.slice(anchor.offset, anchor.offset + anchor.quote.length) === anchor.quote, `${rule.id}: quote/offset mismatch`);
    anchors++;
  }
}
console.log(`PASS ${ids.size} coaching rules; ${anchors} exact source anchors; excluded source rejected by policy`);
