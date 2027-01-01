# snipit.sh

Share code from VS Code via snipit.sh — no login, expire, burn-after-read.

Share the current file or selection as a snipit.sh link. snipit.sh encrypts the snippet at rest, with optional password, burn-after-read, and expiry up to 2 weeks or never. No account.

## Commands

- **Share on Snipit.sh**: Editor context menu or Command Palette. Shares the selection, or the whole file when nothing is selected. Choose expiry, public or password or burn-after-read, and an optional custom URL. Password and burn-after-read can be used together.
- **Share Secret on Snipit.sh**: Editor context menu or Command Palette. Burn-after-read, expires in 1 hour, optional password. No shortcut.
- **Paste from Snipit.sh**: Command Palette. Accepts a page URL or an /api/snippets URL. Asks for a password when needed. Warns when the link was burn-after-read.
- **History**: Click an entry to copy the page URL. The entry menu can copy the raw URL, open it in the browser, or remove it.

CLI: `npm i -g snipit-sh`
Site: https://snipit.sh
Docs: https://snipit.sh/cli · https://snipit.sh/docs
Privacy: https://snipit.sh/privacy
