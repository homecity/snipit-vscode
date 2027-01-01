# Changelog

All notable changes to the Snipit.sh extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.12] - 2027-01-01

### Added
- A history entry can copy its raw plain-text URL. Clicking the entry still copies the page URL.
- The readme lists Share, Share Secret, Paste, and the history actions.

## [0.1.11] - 2027-01-01

### Added
- Share Secret shares the file or selection as a burn-after-read snippet that expires in 1 hour, with an optional password. This matches the snipit.sh secret paste.

## [0.1.10] - 2027-01-01

### Added
- After sharing, Copy raw URL copies the plain-text link. The page link stays on the clipboard until that button is used.

## [0.1.9] - 2027-01-01

### Added
- Paste warns when the snippet was burn-after-read, because that link is deleted after this view.

## [0.1.8] - 2027-01-01

### Added
- Share can use a custom URL. It must be 3-30 characters: letters, numbers, hyphens, or underscores, and it cannot be a reserved name.
- A password-protected snippet can also burn after the first view, and a burn-after-read snippet can have a password. The website already allows both.

## [0.1.7] - 2027-01-01

### Fixed
- Paste accepts a link from the configured API server, not only hosts named snipit. A trailing slash on the API URL no longer breaks the request.

## [0.1.6] - 2027-01-01

### Fixed
- Paste accepts a snipit.sh page URL and an /api/snippets/<id> or /raw URL. Those API links previously used "api" as the snippet id.

## [0.1.5] - 2027-01-01

### Fixed
- A history entry can be opened in the browser or removed on its own. Those actions existed in code but were not in the history menu.

## [0.1.4] - 2027-01-01

### Fixed
- Share appears in the editor context menu even when no text is selected. The command already shares the whole file in that case, but the menu item was hidden.

## [0.1.3] - 2027-01-01

### Fixed
- Share and Paste no longer use Ctrl+Shift+S or Cmd+Shift+S, which is Save As, or Ctrl+Shift+V or Cmd+Shift+V, which opens Markdown preview. Share stays on the editor context menu and in the Command Palette. Paste stays in the Command Palette.

## [0.1.2] - 2027-01-01

### Fixed
- Share now sends expiry, burn-after-read, and the file name as the title, using the fields snipit.sh stores. Chosen expiry and burn-after-read were previously ignored.
- Paste unlocks password-protected snippets. Those links previously failed with no content.
- Failures show the server error text instead of only the HTTP status.

### Changed
- Expiry choices are 1 hour, 6 hours, 1 day, 3 days, 1 week, 2 weeks, or never. 30 days is no longer offered because snipit.sh rejects anything longer than 2 weeks. A saved 24-hour setting is preselected as 1 day, 7 days as 1 week, and 30 days as 2 weeks.

## [0.1.0] - 2024-01-XX

### Added
- Initial release
- Share command with Ctrl+Shift+S
- Context menu integration for sharing selected text
- Paste command with Ctrl+Shift+V
- AES-256-GCM client-side encryption
- Password protection option
- Burn after read option
- Expiry options (1h, 24h, 7d, 30d, never)
- History sidebar with share tracking
- Configurable default settings
- Welcome message on first install

### Security
- All content encrypted client-side before upload
- Encryption keys stored only in URL fragments
- Zero-knowledge architecture - server never sees plaintext
