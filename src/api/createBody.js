const EXPIRY_MS = {
  '1h': 3600000,
  '6h': 21600000,
  '1d': 86400000,
  '24h': 86400000,
  '3d': 259200000,
  '1w': 604800000,
  '7d': 604800000,
  '2w': 1209600000,
  '30d': 1209600000
};

/**
 * Build the JSON body for POST /api/snippets.
 * @param {object} options
 * @param {string} options.content
 * @param {string} [options.language]
 * @param {string} [options.fileName]
 * @param {'public' | 'password' | 'burn'} [options.visibility]
 * @param {string} [options.expiry]
 * @param {string} [options.password]
 * @returns {Record<string, unknown>}
 */
function buildCreateBody({ content, language, fileName, visibility, expiry, password }) {
  const body = { content };

  if (typeof language === 'string' && language.length > 0) {
    body.language = language.slice(0, 64);
  }

  if (typeof fileName === 'string') {
    const title = fileName.trim();
    if (title.length > 0) {
      body.title = title.slice(0, 120);
    }
  }

  if (expiry !== 'never') {
    if (!Object.prototype.hasOwnProperty.call(EXPIRY_MS, expiry)) {
      throw new Error('Unknown expiry');
    }
    body.expiresIn = EXPIRY_MS[expiry];
  }

  body.burnAfterRead = visibility === 'burn';

  if (visibility === 'password' && typeof password === 'string' && password.length > 0) {
    body.password = password;
  }

  return body;
}

function normalizeExpiryChoice(expiry) {
  const replacements = {
    '24h': '1d',
    '7d': '1w',
    '30d': '2w'
  };
  return Object.prototype.hasOwnProperty.call(replacements, expiry)
    ? replacements[expiry]
    : expiry;
}

module.exports = { buildCreateBody, normalizeExpiryChoice };
