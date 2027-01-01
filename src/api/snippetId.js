const DEFAULT_API_URL = 'https://snipit.sh';

/**
 * Normalizes the configured API base URL.
 * @param {unknown} url
 * @returns {string}
 */
function normalizeApiUrl(url) {
  if (typeof url !== 'string' || !url.trim()) {
    return DEFAULT_API_URL;
  }

  const normalized = url.trim().replace(/\/+$/, '');
  return normalized || DEFAULT_API_URL;
}

/**
 * Extracts the snippet id and optional decryption key from user input.
 * @param {unknown} input
 * @param {unknown} [allowedBase]
 * @returns {{ id: string, key?: string } | null}
 */
function extractSnippetId(input, allowedBase) {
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

  let allowedHostname = null;
  try {
    allowedHostname = new URL(normalizeApiUrl(allowedBase)).hostname;
  } catch {
    allowedHostname = null;
  }

  if (!parsed.hostname.includes('snipit') && parsed.hostname !== allowedHostname) {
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

module.exports = { extractSnippetId, normalizeApiUrl };
