const { describe, it } = require('node:test');
const assert = require('node:assert');
const { extractSnippetId } = require('../src/api/snippetId.js');

describe('extractSnippetId', () => {
  it('extracts the id from a page URL', () => {
    assert.deepStrictEqual(extractSnippetId('https://snipit.sh/abc123'), { id: 'abc123' });
  });

  it('extracts the id from a page URL with a trailing slash', () => {
    assert.deepStrictEqual(extractSnippetId('https://snipit.sh/abc123/'), { id: 'abc123' });
  });

  it('extracts the id from an API URL', () => {
    assert.deepStrictEqual(extractSnippetId('https://snipit.sh/api/snippets/abc123'), { id: 'abc123' });
  });

  it('extracts the id from an API raw URL', () => {
    assert.deepStrictEqual(extractSnippetId('https://snipit.sh/api/snippets/abc123/raw'), { id: 'abc123' });
  });

  it('accepts a bare id', () => {
    assert.deepStrictEqual(extractSnippetId('abc123'), { id: 'abc123' });
  });

  it('returns null for a non-snipit host', () => {
    assert.strictEqual(extractSnippetId('https://example.com/abc123'), null);
  });

  it('returns null for an empty string', () => {
    assert.strictEqual(extractSnippetId(''), null);
  });
});
