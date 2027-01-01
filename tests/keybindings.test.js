const { describe, it } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

const forbidden = new Set([
  'ctrl+shift+s',
  'cmd+shift+s',
  'ctrl+shift+v',
  'cmd+shift+v'
]);

describe('contributed keybindings', () => {
  it('does not override Save As or Markdown preview shortcuts', () => {
    const keybindings = packageJson.contributes?.keybindings ?? [];
    assert.ok(Array.isArray(keybindings));

    for (const binding of keybindings) {
      const keys = [binding.key, binding.mac].filter(
        (value) => typeof value === 'string'
      );
      for (const key of keys) {
        assert.strictEqual(
          forbidden.has(key.toLowerCase()),
          false,
          `keybinding ${key} for ${binding.command} conflicts with a built-in shortcut`
        );
      }
    }
  });
});
