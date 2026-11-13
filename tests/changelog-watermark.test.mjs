// Pi shows every CHANGELOG entry newer than the installed package version at startup,
// then stores the package version as the watermark. A heading above the package version
// therefore replays on every session. Keep the file monotonic with package.json.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('package.json', root), 'utf-8'));
const lines = fs.readFileSync(new URL('CHANGELOG.md', root), 'utf-8').split('\n');

// Copied shape from pi's parseChangelog: only "## " headings, version right after them.
const entries = [];
for (const line of lines) {
	const match = line.startsWith('## ') ? line.match(/##\s+\[?(\d+)\.(\d+)\.(\d+)\]?/) : null;
	if (match) entries.push(match.slice(1, 4).map(Number));
}

assert.ok(entries.length > 0, 'CHANGELOG.md must contain at least one "## <version>" heading');

const [major, minor, patch] = pkg.version.split('.').map(Number);
const newer = entries.filter(([a, b, c]) => a > major || (a === major && (b > minor || (b === minor && c > patch))));
assert.deepEqual(
	newer,
	[],
	`CHANGELOG.md headings above package.json ${pkg.version} replay on every Pi start: ${JSON.stringify(newer)}`,
);

console.log('changelog watermark stays at the package version');
