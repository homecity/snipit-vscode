const { describe, it } = require('node:test');
const assert = require('node:assert');
const { buildRawUrl } = require('../src/api/rawUrl.js');

describe('buildRawUrl', () => {
  it('builds a raw URL from the base and id', () => {
    assert.strictEqual(
      buildRawUrl('https://snipit.sh', 'abc123'),
      'https://snipit.sh/api/snippets/abc123/raw'
    );
  });

  it('removes trailing slashes from the base', () => {
    assert.strictEqual(
      buildRawUrl('https://snipit.sh/', 'abc123'),
      'https://snipit.sh/api/snippets/abc123/raw'
    );
  });

  it('encodes an id that contains a space', () => {
    assert.strictEqual(
      buildRawUrl('https://snipit.sh', 'abc 123'),
      'https://snipit.sh/api/snippets/abc%20123/raw'
    );
  });
});
