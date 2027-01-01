const { describe, it } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

describe('editor context menu share entry', () => {
  it('shows snipit.share whenever the editor has focus, not only with a selection', () => {
    const entries = packageJson.contributes?.menus?.['editor/context'] ?? [];
    assert.ok(Array.isArray(entries));

    const shareEntries = entries.filter(
      (entry) => entry.command === 'snipit.share'
    );
    assert.ok(shareEntries.length > 0, 'expected a snipit.share entry');

    for (const entry of shareEntries) {
      assert.strictEqual(entry.when, 'editorTextFocus');
      assert.notStrictEqual(entry.when, 'editorHasSelection');
    }
  });
});
