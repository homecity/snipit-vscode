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

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{3,30}$/;
const RESERVED_SLUGS = new Set([
  'admin', 'api', 'docs', 'diff', 'history', 'analytics', 'cli', 'embed',
  'login', 'signup', 'settings', 'about', 'help', 'support', 'contact',
  'terms', 'privacy', 'sitemap', 'robots', 'favicon', 'health', 'status',
  'cdn', 'static', 'assets', 'public', 'new', 'create', 'edit', 'delete',
  'search', 'profile', 'account', 'dashboard', 'app', 'www', 'blog',
  'pricing', 'file', 'files', 'upload', 'download', 'raw', 'cleanup'
]);

/**
 * Validate a custom slug.
 * @param {string} slug
 * @returns {string | null}
 */
function validateCustomSlug(slug) {
  if (!SLUG_PATTERN.test(slug)) {
    return 'Slug must be 3-30 characters: letters, numbers, hyphens, underscores only.';
  }
  if (RESERVED_SLUGS.has(slug.toLowerCase())) {
    return 'This URL is reserved and cannot be used.';
  }
  return null;
}

/**
 * Build the JSON body for POST /api/snippets.
 * @param {object} options
 * @param {string} options.content
 * @param {string} [options.language]
 * @param {string} [options.fileName]
 * @param {'public' | 'password' | 'burn'} [options.visibility]
 * @param {string} [options.expiry]
 * @param {string} [options.password]
 * @param {boolean} [options.burnAfterRead]
 * @param {string} [options.customSlug]
 * @returns {Record<string, unknown>}
 */
function buildCreateBody({ content, language, fileName, visibility, expiry, password, burnAfterRead, customSlug }) {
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

  body.burnAfterRead = visibility === 'burn' || burnAfterRead === true;

  if (typeof password === 'string' && password.length > 0) {
    body.password = password;
  }

  if (typeof customSlug === 'string') {
    const slug = customSlug.trim();
    if (slug.length > 0) {
      const error = validateCustomSlug(slug);
      if (error) {
        throw new Error(error);
      }
      body.customSlug = slug;
    }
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

module.exports = { buildCreateBody, normalizeExpiryChoice, validateCustomSlug };
