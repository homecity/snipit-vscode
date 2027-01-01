const { describe, it } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

describe('Share Secret command contribution', () => {
  it('contributes snipit.shareSecret', () => {
    const commands = packageJson.contributes?.commands ?? [];
    assert.ok(Array.isArray(commands));

    const command = commands.find((entry) => entry.command === 'snipit.shareSecret');
    assert.ok(command, 'expected snipit.shareSecret command');
    assert.strictEqual(command.title, 'Share Secret on Snipit.sh');
    assert.strictEqual(command.category, 'Snipit');
    assert.strictEqual(command.icon, '$(key)');
  });

  it('appears in editor/context when editorTextFocus', () => {
    const entries = packageJson.contributes?.menus?.['editor/context'] ?? [];
    assert.ok(Array.isArray(entries));

    const secretEntries = entries.filter(
      (entry) => entry.command === 'snipit.shareSecret'
    );
    assert.ok(secretEntries.length > 0, 'expected a snipit.shareSecret entry');

    for (const entry of secretEntries) {
      assert.strictEqual(entry.when, 'editorTextFocus');
      assert.strictEqual(entry.group, '9_snipit');
    }
  });

  it('has no keybinding', () => {
    const keybindings = packageJson.contributes?.keybindings ?? [];
    assert.ok(Array.isArray(keybindings));

    const secretBindings = keybindings.filter(
      (binding) => binding.command === 'snipit.shareSecret'
    );
    assert.strictEqual(secretBindings.length, 0);
  });
});
