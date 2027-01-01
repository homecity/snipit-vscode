/**
 * Extracts the snippet id and optional decryption key from user input.
 * @param {unknown} input
 * @returns {{ id: string, key?: string } | null}
 */
function extractSnippetId(input) {
  if (typeof input !== 'string') {
    return null;
  }

  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  if (!trimmed.includes('://') && !trimmed.includes('/')) {
    return { id: trimmed };
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (!parsed.hostname.includes('snipit')) {
    return null;
  }

  const segments = parsed.pathname.split('/').filter((segment) => segment.length > 0);
  let id;
  if (segments[0] === 'api' && segments[1] === 'snippets') {
    id = segments[2];
  } else {
    id = segments[0];
  }

  if (!id) {
    return null;
  }

  const key = parsed.hash.replace(/^#/, '');
  if (key) {
    return { id, key };
  }

  return { id };
}

module.exports = { extractSnippetId };
