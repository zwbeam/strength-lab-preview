'use strict';
/** Run the same registered test files as GitHub Actions without a second test list.
 * Usage: node scripts/test.cjs node|browser [--list]
 * Browser fixtures are generated before tests start, preventing first-use races.
 */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const mode = process.argv[2];
if (!['node', 'browser'].includes(mode)) {
  console.error('Usage: node scripts/test.cjs node|browser [--list]');
  process.exit(2);
}
const workflow = fs.readFileSync(path.join(root, '.github/workflows/research-coverage.yml'), 'utf8');
const [nodeSection, browserSection] = workflow.split('\n  browser-smoke:');
if (!browserSection) throw Error('Cannot find the registered browser job');
const section = mode === 'node' ? nodeSection : browserSection;
const commands = [...new Set(section.split('\n').flatMap(line => {
  const match = line.match(/^\s*(?:run:\s*)?(node\s+(?:--test\s+)?tests\/[\w.-]+\.(?:cjs|js)(?:\s+[^\n]*)?)$/);
  return match ? [match[1]] : [];
}))];
if (!commands.length) throw Error('No registered test commands found');
if (process.argv.includes('--list')) {
  console.log(commands.join('\n'));
  process.exit(0);
}
const env = { ...process.env };
function run(command) {
  // These are trusted repository commands with simple arguments, never shell input.
  const [binary, ...args] = command.split(/\s+/);
  const result = spawnSync(binary === 'node' ? process.execPath : binary, args, { cwd: root, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
if (mode === 'browser') {
  const fixture = env.STRENGTH_LAB_SAMPLE_FILE || path.join(os.tmpdir(), 'strength-lab-interface-sample.json');
  const result = spawnSync(process.execPath, ['scripts/generate-interface-sample.cjs', fixture], { cwd: root, env, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
  env.STRENGTH_LAB_SAMPLE_FILE = fixture;
}
for (const command of commands) {
  console.log('\n> ' + command);
  run(command);
}
console.log('\nPASS ' + commands.length + ' registered ' + mode + ' test commands');
