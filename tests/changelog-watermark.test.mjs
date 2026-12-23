// Pi shows every CHANGELOG entry newer than the installed package version at startup,
// then stores the package version as the watermark. A heading above the package version
// therefore replays on every session. Keep the file monotonic with package.json.
import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const pkg = JSON.parse(fs.readFileSync(new URL('package.json', root), 'utf-8'));
const lines = fs.readFileSync(new URL('CHANGELOG.md', root), 'utf-8').split('\n');

// "## " version headings must stay monotonic with package.json, including the
// fourth plugin revision; Pi's own parser compares the leading major.minor.patch.
const entries = [];
for (const line of lines) {
	const match = line.startsWith('## ') ? line.match(/##\s+\[?(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?\]?/) : null;
	if (match) entries.push(match.slice(1, 5).map(Number).map(part => Number.isNaN(part) ? 0 : part));
}

assert.ok(entries.length > 0, 'CHANGELOG.md must contain at least one "## <version>" heading');

const current = pkg.version.split('.').map(Number);
assert.match(pkg.version, /^\d+\.\d+\.\d+\.[1-9]\d*$/, 'plugin version uses <Pi version>.<plugin revision>');
while (current.length < 4) current.push(0);
const compare = (a, b) => { for (let index = 0; index < 4; index++) if ((a[index] ?? 0) !== (b[index] ?? 0)) return (a[index] ?? 0) - (b[index] ?? 0); return 0; };
const newer = entries.filter(entry => compare(entry, current) > 0);
assert.deepEqual(
	newer,
	[],
	`CHANGELOG.md headings above package.json ${pkg.version} replay on every Pi start: ${JSON.stringify(newer)}`,
);
assert.deepEqual(entries[0], current, 'top CHANGELOG heading matches package.json');
assert.equal(pkg.piCompatibility?.piVersion, current.slice(0, 3).join('.'), 'piCompatibility follows the leading Pi version');
assert.ok(Array.isArray(pkg.piCompatibility?.tested) && pkg.piCompatibility.tested.includes(pkg.piCompatibility.piVersion), 'tested list names the matching Pi version');

console.log('changelog watermark, four-part version and piCompatibility metadata match');
