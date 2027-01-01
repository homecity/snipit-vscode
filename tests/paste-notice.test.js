const test = require('node:test');
const assert = require('node:assert/strict');
const { pasteNotice } = require('../src/api/pasteNotice');

test('burn-after-read inserted warns', () => {
  assert.deepEqual(pasteNotice(true, false), {
    level: 'warning',
    message: 'Snippet inserted. This link was burn-after-read and will not open again.'
  });
});

test('burn-after-read opened in new tab warns', () => {
  assert.deepEqual(pasteNotice(true, true), {
    level: 'warning',
    message: 'Snippet opened. This link was burn-after-read and will not open again.'
  });
});

test('normal inserted is info', () => {
  assert.deepEqual(pasteNotice(false, false), {
    level: 'info',
    message: '✓ Snippet inserted'
  });
});

test('normal opened in new tab is info', () => {
  assert.deepEqual(pasteNotice(false, true), {
    level: 'info',
    message: '✓ Snippet opened in new tab'
  });
});
