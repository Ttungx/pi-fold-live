import assert from 'node:assert/strict';
import { loadSource } from './test-runtime.mjs';
const { compactToolRow, presentToolBlock, toolRowState, compactToolNames } = await loadSource('omp19-rows.ts');

const block = (overrides = {}) => ({ type: 'toolCall', id: 'a', toolName: 'read', args: { path: 'src/a.ts' }, isError: false, isPartial: false, ...overrides });

assert.equal(compactToolRow(block()), '… read · src/a.ts · preparing');
assert.deepEqual(presentToolBlock(block({ isPartial: true, result: { content: [{ type: 'text', text: 'first\nsecond\nthird' }] } })), {
  compact: { label: '▾ read · src/a.ts · running', rows: ['second', 'third'] },
});
assert.equal(compactToolRow(block({ result: { content: [{ type: 'text', text: 'ok' }] } })), '✓ read · src/a.ts');
assert.equal(compactToolRow(block({ isError: true, result: { content: [] } })), '✗ read · src/a.ts · failed');
assert.equal(compactToolRow(block({ toolName: 'bash', args: { command: 'npm test' }, result: { content: [], details: { exitCode: 2 } } })), '✗ bash · npm test · failed');
assert.equal(compactToolRow(block({ result: { content: [], details: { truncation: { truncated: true } } } })), '✓ read · src/a.ts · output truncated');
assert.equal(compactToolRow(block({ toolName: 'edit', args: {}, result: { content: [] } })), '✓ edit · Edit files', 'an argument-less tool falls back to its intent');
assert.deepEqual(toolRowState(block({ isError: true })), { failed: true, truncated: false }, 'errors are read from structured signals only');

// Interactive cards and non-tool blocks keep the host's own rendering.
assert.equal(presentToolBlock(block({ toolName: 'ask_user_question' })), undefined);
assert.equal(presentToolBlock({ type: 'message', id: 'm' }), undefined);
assert.ok(compactToolNames.includes('bash'));

// Rows carry no escape sequences: they are plain text for the host to style.
const escaped = presentToolBlock(block({ isPartial: true, result: { content: [{ type: 'text', text: '\u001b[31mred\u001b[0m\tcolumn' }] } }));
assert.deepEqual(escaped.compact.rows, ['red    column']);
assert.ok(!JSON.stringify(escaped).includes('\u001b'));

// A huge result is read from its tail only.
const huge = 'x'.repeat(20000);
const tail = presentToolBlock(block({ isPartial: true, result: { content: [{ type: 'text', text: huge + '\nEND' }] } }));
assert.equal(tail.compact.rows.at(-1), 'END', 'the newest line survives a huge result');
assert.equal(tail.compact.rows[0].length, 240, 'a long line is capped, not dropped');
console.log('OMP 19 presenters: compact rows, tails, sanitizing and host deferral passed');
