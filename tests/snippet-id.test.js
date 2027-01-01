const { describe, it } = require('node:test');
const assert = require('node:assert');
const { extractSnippetId, normalizeApiUrl } = require('../src/api/snippetId.js');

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

describe('normalizeApiUrl', () => {
  it('removes a trailing slash', () => {
    assert.strictEqual(normalizeApiUrl('https://snipit.sh/'), 'https://snipit.sh');
  });

  it('falls back to the default for blank input', () => {
    assert.strictEqual(normalizeApiUrl('  '), 'https://snipit.sh');
  });
});

describe('extractSnippetId with an allowed base', () => {
  it('accepts a page URL from the allowed host', () => {
    assert.deepStrictEqual(extractSnippetId('http://localhost:3000/abc', 'http://localhost:3000'), { id: 'abc' });
  });

  it('accepts an API raw URL from an allowed base with a trailing slash', () => {
    assert.deepStrictEqual(extractSnippetId('http://localhost:3000/api/snippets/abc/raw', 'http://localhost:3000/'), { id: 'abc' });
  });

  it('rejects another host when the allowed host is localhost', () => {
    assert.strictEqual(extractSnippetId('https://evil.example/abc', 'http://localhost:3000'), null);
  });
});
