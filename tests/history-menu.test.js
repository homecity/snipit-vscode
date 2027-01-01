const { describe, it } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const packageJsonPath = path.join(__dirname, '..', 'package.json');
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

describe('history item context menu', () => {
  const commandIds = ['snipit.history.copyRawUrl', 'snipit.history.open', 'snipit.history.delete'];

  for (const commandId of commandIds) {
    it(`contributes ${commandId}`, () => {
      const commands = packageJson.contributes?.commands ?? [];
      assert.ok(
        commands.some((entry) => entry.command === commandId),
        `expected ${commandId} in contributes.commands`
      );
    });

    it(`shows ${commandId} in the history item menu`, () => {
      const entries = packageJson.contributes?.menus?.['view/item/context'] ?? [];
      const matching = entries.filter((entry) => entry.command === commandId);
      assert.ok(matching.length > 0, `expected ${commandId} in view/item/context`);

      for (const entry of matching) {
        assert.strictEqual(entry.when, 'view == snipitHistory');
      }
    });
  }
});
