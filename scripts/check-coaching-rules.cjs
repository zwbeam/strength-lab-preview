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
const reconciliations = JSON.parse(fs.readFileSync(path.join(root, 'research/wildman-coaching/review-theme-reconciliation.json'), 'utf8'));
const artifactNames = new Set();
for (const entry of reconciliations.entries) {
  requireEvidence(typeof entry.artifact === 'string' && !artifactNames.has(entry.artifact), 'Missing or duplicate reconciliation artifact');
  artifactNames.add(entry.artifact);
  requireEvidence(/^[a-f0-9]{64}$/.test(entry.sha256), `${entry.artifact}: missing fingerprint`);
  requireEvidence(typeof entry.reconciliationScope === 'string' && entry.reconciliationScope.trim(), `${entry.artifact}: missing reuse scope`);
  requireEvidence(Array.isArray(entry.themes) && entry.themes.length && Array.isArray(entry.destinations) && entry.destinations.length, `${entry.artifact}: missing theme/destination`);
  for (const destination of entry.destinations) {
    if (/^C\d+$/.test(destination)) requireEvidence(ids.has(destination), `${entry.artifact}: unknown rule ${destination}`);
    else requireEvidence(!destination.includes('..') && fs.existsSync(path.join(root, 'research/wildman-coaching', destination)), `${entry.artifact}: missing destination ${destination}`);
  }
}
console.log(`PASS ${artifactNames.size} scoped prior-artifact reconciliation records; original private-file hashes are checked separately when available`);
console.log(`PASS ${ids.size} coaching rules; ${anchors} exact source anchors; excluded source rejected by policy`);

const gapReview = JSON.parse(fs.readFileSync(path.join(root, 'research/wildman-coaching/targeted-gap-review.json'), 'utf8'));
const gapIds = new Set();
let gapAnchors = 0;
for (const finding of gapReview.findings) {
  requireEvidence(typeof finding.id === 'string' && !gapIds.has(finding.id), 'Missing or duplicate gap ID');
  gapIds.add(finding.id);
  for (const field of ['gap', 'resolution', 'classification', 'boundary']) requireEvidence(typeof finding[field] === 'string' && finding[field].trim(), `${finding.id}: missing ${field}`);
  requireEvidence(Array.isArray(finding.evidence) && finding.evidence.length, `${finding.id}: missing evidence`);
  for (const anchor of finding.evidence) {
    const source = sources.get(anchor.sourceId);
    requireEvidence(source && anchor.sourceId !== 441, `${finding.id}: unknown or excluded source`);
    requireEvidence(anchor.url === source.url && anchor.sha256 === crypto.createHash('sha256').update(source.text).digest('hex'), `${finding.id}: identity mismatch`);
    requireEvidence(typeof anchor.quote === 'string' && anchor.quote.trim() && Number.isInteger(anchor.offset) && anchor.offset >= 0 && source.text.slice(anchor.offset, anchor.offset + anchor.quote.length) === anchor.quote, `${finding.id}: quote/offset mismatch`);
    gapAnchors++;
  }
}
console.log(`PASS ${gapIds.size} scoped gap findings; ${gapAnchors} exact source anchors`);

// A source inventory is not an implementation audit. Require an explicit
// disposition for every reconciled rule, including deliberately excluded ones.
// Paths establish traceability only; their existence does not certify behavior.
const audit = JSON.parse(fs.readFileSync(path.join(root, 'research/deliberate-engine-audit-2026-12-07.json'), 'utf8'));
const expected = new Map([...registry.rules, ...gapReview.findings].map(r => [r.id, r]));
const accounted = new Set();
for (const row of audit.dispositions) {
  requireEvidence(expected.has(row.id) && !accounted.has(row.id), `Unknown or duplicate audit rule ${row.id}`);
  accounted.add(row.id);
  requireEvidence(['active', 'bounded', 'reference', 'excluded'].includes(row.disposition), `${row.id}: missing disposition`);
  requireEvidence(typeof row.decision === 'string' && row.decision.trim(), `${row.id}: missing decision/boundary`);
  const sourceIds = [...new Set(expected.get(row.id).evidence.map(e => e.sourceId))].sort((a, b) => a - b);
  requireEvidence(JSON.stringify(row.sourceIds) === JSON.stringify(sourceIds), `${row.id}: source traceability mismatch`);
  for (const field of ['implementation', 'checks']) {
    requireEvidence(Array.isArray(row[field]) && row[field].length, `${row.id}: missing ${field}`);
    for (const file of row[field]) requireEvidence(typeof file === 'string' && !path.isAbsolute(file) && !file.split('/').includes('..') && fs.existsSync(path.join(root, file)), `${row.id}: missing/unsafe ${field} path`);
  }
}
requireEvidence(accounted.size === expected.size, 'Not all reconciled rules have an implementation disposition');
console.log(`PASS ${accounted.size} explicit active-coach audit dispositions; path checks are not behavior certification`);

if (reconciliations.closure) {
  const noteEntries = reconciliations.entries.filter(e => e.artifact.startsWith('research_notes/'));
  requireEvidence(reconciliations.closure.notesAccounted === noteEntries.length, 'Handoff note accounting mismatch');
  for (const entry of reconciliations.entries) {
    for (const preferred of entry.preferredArtifacts || []) requireEvidence(preferred !== entry.artifact && artifactNames.has(preferred), `${entry.artifact}: invalid preferred final record`);
  }
  requireEvidence(typeof reconciliations.closure.master505Limitation === 'string' && reconciliations.closure.master505Limitation.trim(), 'Missing master-ledger limitation');
  console.log(`PASS handoff closure accounting: ${noteEntries.length} note dispositions; preferred records resolve; source-certification limit retained`);
}
