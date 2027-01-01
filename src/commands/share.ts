import * as vscode from 'vscode';
import { getSelectedText, copyToClipboard } from '../utils/clipboard';
import { createSnippet, SnippetOptions } from '../api/snipit';
import { normalizeExpiryChoice, validateCustomSlug } from '../api/createBody';
import { normalizeApiUrl } from '../api/snippetId';
import { buildRawUrl } from '../api/rawUrl';
import { HistoryProvider, HistoryItem } from '../providers/historyProvider';

interface VisibilityOption {
  label: string;
  description: string;
  value: 'public' | 'password' | 'burn';
  icon: string;
}

interface ExpiryOption {
  label: string;
  description: string;
  value: '1h' | '6h' | '1d' | '3d' | '1w' | '2w' | 'never';
}

const VISIBILITY_OPTIONS: VisibilityOption[] = [
  {
    label: '$(globe) Public',
    description: 'Anyone with the link can view',
    value: 'public',
    icon: 'globe'
  },
  {
    label: '$(lock) Password Protected',
    description: 'Requires password to view',
    value: 'password',
    icon: 'lock'
  },
  {
    label: '$(flame) Burn After Read',
    description: 'Deletes after first view',
    value: 'burn',
    icon: 'flame'
  }
];

const EXPIRY_OPTIONS: ExpiryOption[] = [
  { label: '1 hour', description: 'Expires in 1 hour', value: '1h' },
  { label: '6 hours', description: 'Expires in 6 hours', value: '6h' },
  { label: '1 day', description: 'Expires in 1 day', value: '1d' },
  { label: '3 days', description: 'Expires in 3 days', value: '3d' },
  { label: '1 week', description: 'Expires in 1 week', value: '1w' },
  { label: '2 weeks', description: 'Expires in 2 weeks', value: '2w' },
  { label: 'Never', description: 'Never expires', value: 'never' }
];

export function registerShareCommand(
  context: vscode.ExtensionContext,
  historyProvider: HistoryProvider
): vscode.Disposable {
  return vscode.commands.registerCommand('snipit.share', async () => {
    try {
      // Get selected text or full file
      const selection = getSelectedText();
      
      if (!selection) {
        vscode.window.showWarningMessage('No active editor found. Open a file first.');
        return;
      }
      
      if (!selection.text.trim()) {
        vscode.window.showWarningMessage('No content to share. Select some text or open a file with content.');
        return;
      }
      
      // Get default settings
      const config = vscode.workspace.getConfiguration('snipit');
      const defaultVisibility = config.get<string>('defaultVisibility', 'public');
      const defaultExpiry = config.get<string>('defaultExpiry', '1d');
      
      // Show expiry picker
      const expiryChoice = await vscode.window.showQuickPick(
        EXPIRY_OPTIONS.map(opt => ({
          ...opt,
          picked: opt.value === normalizeExpiryChoice(defaultExpiry)
        })),
        {
          placeHolder: 'Select expiry time',
          title: 'Share on Snipit.sh'
        }
      );
      
      if (!expiryChoice) {
        return; // User cancelled
      }
      
      // Show visibility picker
      const visibilityChoice = await vscode.window.showQuickPick(
        VISIBILITY_OPTIONS.map(opt => ({
          ...opt,
          picked: opt.value === defaultVisibility
        })),
        {
          placeHolder: 'Select visibility',
          title: 'Share on Snipit.sh'
        }
      );
      
      if (!visibilityChoice) {
        return; // User cancelled
      }
      
      let password: string | undefined;
      let burnAfterRead = false;
      
      if (visibilityChoice.value === 'password') {
        password = await vscode.window.showInputBox({
          prompt: 'Enter a password for the snippet',
          password: true,
          validateInput: (value) => {
            if (!value || value.length < 4) {
              return 'Password must be at least 4 characters';
            }
            return null;
          }
        });
        
        if (!password) {
          return; // User cancelled
        }
        
        // Confirm password
        const confirmPassword = await vscode.window.showInputBox({
          prompt: 'Confirm password',
          password: true,
          validateInput: (value) => {
            if (value !== password) {
              return 'Passwords do not match';
            }
            return null;
          }
        });
        
        if (!confirmPassword) {
          return; // User cancelled
        }
        
        const burnChoice = await vscode.window.showQuickPick(
          [
            { label: 'No', description: 'Keep after the first view', value: false, picked: true },
            { label: 'Yes', description: 'Delete after the first view', value: true, picked: false }
          ],
          {
            placeHolder: 'Also delete after the first view?',
            title: 'Share on Snipit.sh'
          }
        );
        
        if (!burnChoice) {
          return; // User cancelled
        }
        burnAfterRead = burnChoice.value;
      } else if (visibilityChoice.value === 'burn') {
        const optionalPassword = await vscode.window.showInputBox({
          prompt: 'Enter an optional password for the snippet (leave blank for none)',
          password: true,
          validateInput: (value) => {
            if (value && value.length < 4) {
              return 'Password must be at least 4 characters';
            }
            return null;
          }
        });
        
        if (optionalPassword === undefined) {
          return; // User cancelled
        }
        
        if (optionalPassword.length > 0) {
          password = optionalPassword;
          const confirmPassword = await vscode.window.showInputBox({
            prompt: 'Confirm password',
            password: true,
            validateInput: (value) => {
              if (value !== password) {
                return 'Passwords do not match';
              }
              return null;
            }
          });
          
          if (!confirmPassword) {
            return; // User cancelled
          }
        }
        burnAfterRead = true;
      }
      
      const linkChoice = await vscode.window.showQuickPick(
        [
          { label: 'Random link', picked: true },
          { label: 'Custom URL', picked: false }
        ],
        {
          placeHolder: 'Choose a link type',
          title: 'Share on Snipit.sh'
        }
      );
      
      if (!linkChoice) {
        return; // User cancelled
      }
      
      let customSlug: string | undefined;
      if (linkChoice.label === 'Custom URL') {
        customSlug = await vscode.window.showInputBox({
          prompt: 'Enter a custom URL slug',
          validateInput: (value) => {
            const slug = (value ?? '').trim();
            return validateCustomSlug(slug);
          }
        });
        
        if (customSlug === undefined) {
          return; // User cancelled
        }
      }
      
      // Show progress
      await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: 'Sharing on Snipit.sh...',
          cancellable: false
        },
        async () => {
          const options: SnippetOptions = {
            content: selection.text,
            language: selection.languageId,
            fileName: selection.fileName,
            visibility: visibilityChoice.value,
            expiry: expiryChoice.value,
            password,
            burnAfterRead,
            customSlug
          };
          
          try {
            const result = await createSnippet(options);
            const apiUrl = normalizeApiUrl(config.get<string>('apiUrl', 'https://snipit.sh'));
            const rawUrl = buildRawUrl(apiUrl, result.id);
            
            // Copy URL to clipboard
            await copyToClipboard(result.url);
            
            // Calculate expiry time
            const expiryMap: Record<string, number | null> = {
              '1h': 60 * 60 * 1000,
              '6h': 6 * 60 * 60 * 1000,
              '1d': 24 * 60 * 60 * 1000,
              '3d': 3 * 24 * 60 * 60 * 1000,
              '1w': 7 * 24 * 60 * 60 * 1000,
              '2w': 14 * 24 * 60 * 60 * 1000,
              'never': null
            };
            
            const expiryMs = expiryMap[expiryChoice.value];
            const expiresAt = expiryMs 
              ? new Date(Date.now() + expiryMs).toISOString()
              : undefined;
            
            // Add to history
            const historyItem: HistoryItem = {
              id: result.id,
              url: result.url,
              fileName: selection.fileName,
              language: selection.languageId,
              visibility: burnAfterRead ? 'burn' : visibilityChoice.value,
              passwordProtected: typeof password === 'string' && password.length > 0,
              createdAt: new Date().toISOString(),
              expiresAt
            };
            
            await historyProvider.addToHistory(historyItem);
            
            // Show success message with action
            const action = await vscode.window.showInformationMessage(
              `✓ Snippet shared! URL copied to clipboard.`,
              'Open in Browser',
              'Copy Again',
              'Copy raw URL'
            );
            
            if (action === 'Open in Browser') {
              vscode.env.openExternal(vscode.Uri.parse(result.url));
            } else if (action === 'Copy Again') {
              await copyToClipboard(result.url);
            } else if (action === 'Copy raw URL') {
              await copyToClipboard(rawUrl);
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Failed to share: ${message}`);
          }
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      vscode.window.showErrorMessage(`Error: ${message}`);
    }
  });
}

export function registerShareSecretCommand(
  context: vscode.ExtensionContext,
  historyProvider: HistoryProvider
): vscode.Disposable {
  return vscode.commands.registerCommand('snipit.shareSecret', async () => {
    try {
      // Get selected text or full file
      const selection = getSelectedText();

      if (!selection) {
        vscode.window.showWarningMessage('No active editor found. Open a file first.');
        return;
      }

      if (!selection.text.trim()) {
        vscode.window.showWarningMessage('No content to share. Select some text or open a file with content.');
        return;
      }

      const optionalPassword = await vscode.window.showInputBox({
        prompt: 'Enter an optional password for the snippet (leave blank for none)',
        password: true,
        validateInput: (value) => {
          if (value && value.length < 4) {
            return 'Password must be at least 4 characters';
          }
          return null;
        }
      });

      if (optionalPassword === undefined) {
        return; // User cancelled
      }

      let password: string | undefined;
      if (optionalPassword.length > 0) {
        password = optionalPassword;
        const confirmPassword = await vscode.window.showInputBox({
          prompt: 'Confirm password',
          password: true,
          validateInput: (value) => {
            if (value !== password) {
              return 'Passwords do not match';
            }
            return null;
          }
        });

        if (confirmPassword === undefined) {
          return; // User cancelled
        }
      }

      const config = vscode.workspace.getConfiguration('snipit');

      // Show progress
      await vscode.window.withProgress(
        {
          location: vscode.ProgressLocation.Notification,
          title: 'Sharing on Snipit.sh...',
          cancellable: false
        },
        async () => {
          const options: SnippetOptions = {
            content: selection.text,
            language: selection.languageId,
            fileName: selection.fileName,
            visibility: 'burn',
            expiry: '1h',
            burnAfterRead: true
          };

          if (password !== undefined) {
            options.password = password;
          }

          try {
            const result = await createSnippet(options);
            const apiUrl = normalizeApiUrl(config.get<string>('apiUrl', 'https://snipit.sh'));
            const rawUrl = buildRawUrl(apiUrl, result.id);

            // Copy URL to clipboard
            await copyToClipboard(result.url);

            // Add to history
            const historyItem: HistoryItem = {
              id: result.id,
              url: result.url,
              fileName: selection.fileName,
              language: selection.languageId,
              visibility: 'burn',
              passwordProtected: password !== undefined,
              createdAt: new Date().toISOString(),
              expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
            };

            await historyProvider.addToHistory(historyItem);

            // Show success message with action
            const action = await vscode.window.showInformationMessage(
              `✓ Snippet shared! URL copied to clipboard.`,
              'Open in Browser',
              'Copy Again',
              'Copy raw URL'
            );

            if (action === 'Open in Browser') {
              vscode.env.openExternal(vscode.Uri.parse(result.url));
            } else if (action === 'Copy Again') {
              await copyToClipboard(result.url);
            } else if (action === 'Copy raw URL') {
              await copyToClipboard(rawUrl);
            }
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Unknown error';
            vscode.window.showErrorMessage(`Failed to share: ${message}`);
          }
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      vscode.window.showErrorMessage(`Error: ${message}`);
    }
  });
}
