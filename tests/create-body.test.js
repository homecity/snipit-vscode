const { describe, it } = require('node:test');
const assert = require('node:assert');
const { buildCreateBody, normalizeExpiryChoice } = require('../src/api/createBody.js');

describe('buildCreateBody', () => {
  it('sets expiresIn for 1h and burnAfterRead false', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'public',
      expiry: '1h'
    });
    assert.strictEqual(body.expiresIn, 3600000);
    assert.strictEqual(body.burnAfterRead, false);
  });

  it('omits expiresIn for never', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'public',
      expiry: 'never'
    });
    assert.strictEqual('expiresIn' in body, false);
  });

  it('sets burnAfterRead true and sends the password for burn', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'burn',
      expiry: '1d',
      password: 'secret'
    });
    assert.strictEqual(body.burnAfterRead, true);
    assert.strictEqual(body.password, 'secret');
  });

  it('sets burnAfterRead true without a password for burn', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'burn',
      expiry: '1d'
    });
    assert.strictEqual(body.burnAfterRead, true);
    assert.strictEqual('password' in body, false);
  });

  it('sets password and burnAfterRead true when password also burns', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'password',
      expiry: '1d',
      password: 'secret',
      burnAfterRead: true
    });
    assert.strictEqual(body.password, 'secret');
    assert.strictEqual(body.burnAfterRead, true);
  });

  it('includes a valid customSlug', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'public',
      expiry: '1d',
      customSlug: 'my-snippet_1'
    });
    assert.strictEqual(body.customSlug, 'my-snippet_1');
  });

  it('omits a blank customSlug', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'public',
      expiry: '1d',
      customSlug: '   '
    });
    assert.strictEqual('customSlug' in body, false);
  });

  it('throws the length message for a short customSlug', () => {
    assert.throws(
      () => buildCreateBody({
        content: 'hello',
        visibility: 'public',
        expiry: '1d',
        customSlug: 'ab'
      }),
      new Error('Slug must be 3-30 characters: letters, numbers, hyphens, underscores only.')
    );
  });

  it('throws the reserved message for a reserved customSlug regardless of case', () => {
    assert.throws(
      () => buildCreateBody({
        content: 'hello',
        visibility: 'public',
        expiry: '1d',
        customSlug: 'API'
      }),
      new Error('This URL is reserved and cannot be used.')
    );
  });

  it('sets password and burnAfterRead false for password visibility', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'password',
      expiry: '1d',
      password: 'secret'
    });
    assert.strictEqual(body.password, 'secret');
    assert.strictEqual(body.burnAfterRead, false);
  });

  it('maps legacy 30d to 2 weeks', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'public',
      expiry: '30d'
    });
    assert.strictEqual(body.expiresIn, 1209600000);
  });

  it('maps legacy 24h to 1 day', () => {
    const body = buildCreateBody({
      content: 'hello',
      visibility: 'public',
      expiry: '24h'
    });
    assert.strictEqual(body.expiresIn, 86400000);
  });

  it('truncates a long fileName to a 120-character title', () => {
    const body = buildCreateBody({
      content: 'hello',
      fileName: 'a'.repeat(200),
      visibility: 'public',
      expiry: '1d'
    });
    assert.strictEqual(body.title.length, 120);
  });

  it('does not include expiresAt, visibility, or fileName', () => {
    const body = buildCreateBody({
      content: 'hello',
      fileName: 'test.ts',
      visibility: 'public',
      expiry: '1d'
    });
    assert.strictEqual('expiresAt' in body, false);
    assert.strictEqual('visibility' in body, false);
    assert.strictEqual('fileName' in body, false);
  });

  it('normalizes legacy expiry choices for preselecting', () => {
    assert.strictEqual(normalizeExpiryChoice('24h'), '1d');
    assert.strictEqual(normalizeExpiryChoice('7d'), '1w');
    assert.strictEqual(normalizeExpiryChoice('30d'), '2w');
    assert.strictEqual(normalizeExpiryChoice('1d'), '1d');
  });

  it('throws for an unknown expiry', () => {
    assert.throws(
      () => buildCreateBody({
        content: 'hello',
        visibility: 'public',
        expiry: 'bogus'
      }),
      /Unknown expiry/
    );
  });
});
